// Close Call API. Static files in /public are served by Workers Assets;
// only /api/* reaches this code (run_worker_first in wrangler.toml).
//
//   GET  /api/puzzle?date=YYYY-MM-DD[&player=ID]
//        -> { n, date, questions (no answers), results (this player's, if any) }
//   POST /api/guess { date, q, guess, player }
//        -> { guess, answer, score, fact, players, beat, edges, counts }
//
// A guess is stored once per player and question; resubmitting returns the
// stored guess, so clearing local storage doesn't buy a second try.

import { isDate, puzzleNumber, puzzleFor, publicQuestions, EPOCH } from './puzzles.js';
import { score, histogram } from '../public/scoring.js';

const MAX_CROWD = 20000; // guesses read for one chart

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

const fail = (status, error) => json({ error }, status);

// Players play by their own local date. Allow one day either side of UTC so
// every time zone works, but nobody can open tomorrow+1 or before launch.
function allowed(date) {
  if (!isDate(date)) return false;
  const off = Math.abs(Date.parse(date + 'T00:00:00Z') - Date.parse(new Date().toISOString().slice(0, 10) + 'T00:00:00Z'));
  return off <= 86400000 && date >= EPOCH;
}

const validPlayer = (p) => typeof p === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(p);

async function result(env, n, qi, q, row) {
  const { results } = await env.DB.prepare(
    'SELECT value FROM guesses WHERE day = ?1 AND q = ?2 LIMIT ?3'
  ).bind(n, qi, MAX_CROWD).all();
  const stats = await env.DB.prepare(
    'SELECT COUNT(*) AS players, SUM(score < ?3) AS beat FROM guesses WHERE day = ?1 AND q = ?2'
  ).bind(n, qi, row.score).first();
  const { edges, counts } = histogram(q, results.map((r) => r.value));
  return {
    q: qi,
    guess: row.value,
    answer: q.answer,
    score: row.score,
    fact: q.fact,
    players: stats.players,
    beat: stats.players > 1 ? Math.round((100 * (stats.beat || 0)) / (stats.players - 1)) : null,
    edges,
    counts,
  };
}

async function getPuzzle(env, url) {
  const date = url.searchParams.get('date');
  if (!allowed(date)) return fail(400, 'That puzzle is not open.');
  const n = puzzleNumber(date);
  const qs = puzzleFor(n);
  const player = url.searchParams.get('player');
  const results = [];
  if (validPlayer(player)) {
    const { results: rows } = await env.DB.prepare(
      'SELECT q, value, score FROM guesses WHERE day = ?1 AND player = ?2 ORDER BY q'
    ).bind(n, player).all();
    for (const row of rows) results.push(await result(env, n, row.q, qs[row.q], row));
  }
  return json({ n, date, questions: publicQuestions(qs), results });
}

async function postGuess(env, req) {
  let body;
  try { body = await req.json(); } catch { return fail(400, 'Bad JSON.'); }
  const { date, q: qi, guess, player } = body || {};
  if (!allowed(date)) return fail(400, 'That puzzle is not open.');
  if (!validPlayer(player)) return fail(400, 'Bad player id.');
  const n = puzzleNumber(date);
  const qs = puzzleFor(n);
  if (!Number.isInteger(qi) || qi < 0 || qi >= qs.length) return fail(400, 'Bad question.');
  const q = qs[qi];
  if (typeof guess !== 'number' || !Number.isFinite(guess) || guess < q.min || guess > q.max)
    return fail(400, `Enter a number from ${q.min} to ${q.max}.`);

  await env.DB.prepare(
    'INSERT OR IGNORE INTO guesses (day, q, player, value, score, created) VALUES (?1, ?2, ?3, ?4, ?5, ?6)'
  ).bind(n, qi, player, guess, score(q, guess), Date.now()).run();

  const row = await env.DB.prepare(
    'SELECT value, score FROM guesses WHERE day = ?1 AND q = ?2 AND player = ?3'
  ).bind(n, qi, player).first();
  return json(await result(env, n, qi, q, row));
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    try {
      if (url.pathname === '/api/puzzle' && req.method === 'GET') return await getPuzzle(env, url);
      if (url.pathname === '/api/guess' && req.method === 'POST') return await postGuess(env, req);
      return fail(404, 'Not found.');
    } catch (e) {
      console.error(e);
      return fail(500, 'Something went wrong.');
    }
  },
};
