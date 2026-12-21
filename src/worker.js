// Close Call API. Static files in /public are served by Workers Assets;
// only /api/* reaches this code (run_worker_first in wrangler.toml).
//
//   GET  /api/puzzle?date=YYYY-MM-DD
//        -> { n, date, questions (no answers), results: [] }
//   POST /api/guess { date, q, guess, player }
//        -> { guess, answer, score, fact, players, beat, edges, counts }
//        guess: null means the 15-second clock ran out: it scores 0, reveals
//        the answer and the crowd, and is not stored.
//
// Players may retake a puzzle as often as they like. Only each player's
// first guess per question is stored, so the crowd chart shows first tries;
// a retake is scored against that crowd but not added to it.

import { isDate, puzzleNumber, puzzleFor, publicQuestions, EPOCH } from './puzzles.js';
import { score, histogram } from '../public/scoring.js';
import { sampleGuesses, sampleBeaten } from './sample.js';

const MAX_CROWD = 20000; // guesses read for one chart

// Create the table on first use, so a fresh database needs no setup step.
// Same statements as migrations/0001_init.sql.
let ready;
function ensureSchema(env) {
  ready ??= env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS guesses (
      day INTEGER NOT NULL, q INTEGER NOT NULL, player TEXT NOT NULL,
      value REAL NOT NULL, score INTEGER NOT NULL, created INTEGER NOT NULL,
      PRIMARY KEY (day, q, player))`),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS guesses_by_player ON guesses (day, player)'),
  ]).catch((e) => { ready = undefined; throw e; });
  return ready;
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

const fail = (status, error) => json({ error }, status);

// Players play by their own local date. Allow one day either side of UTC so
// every time zone works, but nobody can open tomorrow+1 or before launch.
function allowed(date, env) {
  if (!isDate(date)) return false;
  // Testing: TEST_DAYS = "on" opens every puzzle, so ?day=N works for any N.
  if (env.TEST_DAYS === 'on') return date >= EPOCH;
  const off = Math.abs(Date.parse(date + 'T00:00:00Z') - Date.parse(new Date().toISOString().slice(0, 10) + 'T00:00:00Z'));
  return off <= 86400000 && date >= EPOCH;
}

const validPlayer = (p) => typeof p === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(p);

async function result(env, n, qi, q, guess, player) {
  const s = score(q, guess);
  const { results } = await env.DB.prepare(
    'SELECT value FROM guesses WHERE day = ?1 AND q = ?2 LIMIT ?3'
  ).bind(n, qi, MAX_CROWD).all();
  const stats = await env.DB.prepare(
    'SELECT COUNT(*) AS total, SUM(player != ?4) AS others, SUM(score < ?3 AND player != ?4) AS beat FROM guesses WHERE day = ?1 AND q = ?2'
  ).bind(n, qi, s, player).first();
  // While testing, mix in labelled sample guesses (see src/sample.js).
  const sample = env.SAMPLE_CROWD === 'off' ? [] : sampleGuesses(n, qi, q);
  const { edges, counts } = histogram(q, results.map((r) => r.value).concat(sample));
  const others = (stats.others || 0) + sample.length;
  const beaten = (stats.beat || 0) + sampleBeaten(q, sample, s);
  return {
    q: qi,
    guess,
    answer: q.answer,
    score: s,
    fact: q.fact,
    players: stats.total + sample.length,
    sample: sample.length,
    beat: guess === null ? null : others ? Math.round((100 * beaten) / others) : null,
    edges,
    counts,
  };
}

async function getPuzzle(env, url) {
  const date = url.searchParams.get('date');
  if (!allowed(date, env)) return fail(400, 'That puzzle is not open.');
  const n = puzzleNumber(date);
  return json({ n, date, questions: publicQuestions(puzzleFor(n)), results: [] });
}

async function postGuess(env, req) {
  let body;
  try { body = await req.json(); } catch { return fail(400, 'Bad JSON.'); }
  const { date, q: qi, guess, player } = body || {};
  if (!allowed(date, env)) return fail(400, 'That puzzle is not open.');
  if (!validPlayer(player)) return fail(400, 'Bad player id.');
  const n = puzzleNumber(date);
  const qs = puzzleFor(n);
  if (!Number.isInteger(qi) || qi < 0 || qi >= qs.length) return fail(400, 'Bad question.');
  const q = qs[qi];
  if (guess === null) return json(await result(env, n, qi, q, null, player));
  if (typeof guess !== 'number' || !Number.isFinite(guess) || guess < q.min || guess > q.max)
    return fail(400, `Enter a number from ${q.min} to ${q.max}.`);

  await env.DB.prepare(
    'INSERT OR IGNORE INTO guesses (day, q, player, value, score, created) VALUES (?1, ?2, ?3, ?4, ?5, ?6)'
  ).bind(n, qi, player, guess, score(q, guess), Date.now()).run();
  return json(await result(env, n, qi, q, guess, player));
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    try {
      await ensureSchema(env);
      if (url.pathname === '/api/puzzle' && req.method === 'GET') return await getPuzzle(env, url);
      if (url.pathname === '/api/guess' && req.method === 'POST') return await postGuess(env, req);
      return fail(404, 'Not found.');
    } catch (e) {
      console.error(e);
      return fail(500, 'Something went wrong.');
    }
  },
};
