// Backend for the claude.ai-hosted page (dist/claude.html). Same shapes as
// public/api.js, but there is no server: questions and answers ship in the
// page, scoring runs in the browser, and everyone's first guesses are kept
// in the page's shared database (the claude.ai `db` capability).
//
// Data: one document per player, plays/<user id> = { u: id, g: { "<n>-<q>": firstGuess } }.
// Rules (see README): everyone who can open the page reads plays; each
// player may write only their own document.

import { puzzleNumber, puzzleFor, publicQuestions } from '../src/puzzles.js';
import { score, histogram } from '../public/scoring.js';

const within = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(null), ms))]);

let ctx;
function connect() {
  ctx ??= (async () => {
    const use = window.claude?.use;
    if (!use) return null;
    const pair = await within(Promise.all([use('db'), use('user')]), 10000);
    const [db, user] = pair || [];
    if (!db || !user) return null;
    const me = await user.id();
    return me ? { db, me } : null;
  })().catch(() => null);
  return ctx.then((c) => { if (!c) ctx = undefined; return c; });
}

export const backend = {
  live: false,
  async puzzle(date) {
    connect(); // start early; guesses wait for it
    const n = puzzleNumber(date);
    return { n, date, questions: publicQuestions(puzzleFor(n)), results: [] };
  },
  async guess(date, qi, guess) {
    const n = puzzleNumber(date);
    const q = puzzleFor(n)[qi];
    if (guess !== null && !(guess >= q.min && guess <= q.max)) throw new Error(`Enter a number from ${q.min} to ${q.max}.`);
    const s = score(q, guess);
    const base = { q: qi, guess, answer: q.answer, score: s, fact: q.fact, players: null, beat: null, edges: null, counts: null };
    const c = await connect();
    if (!c) return base;
    const k = `${n}-${qi}`;
    try {
      const mine = c.db.doc(`plays/${c.me}`);
      const snap = await within(mine.get(), 10000);
      if (!snap) return base;
      const g = { ...((snap.exists && snap.data().g) || {}) };
      let first = g[k];
      if (guess === null) {
        // Out of time: nothing to add to the chart.
      } else if (!Number.isFinite(first)) {
        first = guess;
        // An empty answer from the cache may not mean nothing is stored.
        if (snap.exists || !snap.metadata?.fromCache) {
          g[k] = guess;
          try { await mine.set({ u: c.me, g }); } catch { base.notSaved = true; }
        } else base.notSaved = true;
      }
      const all = await within(c.db.collection('plays').get(), 10000);
      if (!all) return base;
      const others = all.docs
        .map((d) => d.data())
        .filter((d) => d && d.u !== c.me)
        .map((d) => Number(d.g?.[k]))
        .filter(Number.isFinite);
      const own = base.notSaved ? guess : first;
      const firsts = Number.isFinite(own) ? others.concat(own) : others;
      const { edges, counts } = histogram(q, firsts);
      const beat = others.length ? Math.round((100 * others.filter((v) => score(q, v) < s).length) / others.length) : null;
      return { ...base, players: firsts.length, beat, edges, counts };
    } catch {
      return base;
    }
  },
};
