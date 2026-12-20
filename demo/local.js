// Demo backend for the single-file preview: same shapes as public/api.js,
// but the answers ship in the page and the crowd is simulated (and labelled
// so on the chart). Never deploy this.

import { puzzleNumber, puzzleFor, publicQuestions } from '../src/puzzles.js';
import { score, histogram } from '../public/scoring.js';

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

function crowd(n, qi, q) {
  const r = rng(n * 31 + qi * 7 + 1);
  const bias = normal(r) * 0.25;
  return Array.from({ length: 180 + Math.floor(r() * 120) }, () => {
    if (q.kind === 'log') return Math.max(q.min, Math.round(q.answer * q.tol ** (bias + normal(r) * 0.35)));
    return Math.round(q.answer + q.tol * (bias + normal(r) * 0.3));
  });
}

export const backend = {
  live: false,
  async puzzle(date) {
    const n = puzzleNumber(date);
    return { n, date, questions: publicQuestions(puzzleFor(n)), results: [] };
  },
  async guess(date, qi, guess) {
    const n = puzzleNumber(date);
    const q = puzzleFor(n)[qi];
    if (!(guess >= q.min && guess <= q.max)) throw new Error(`Enter a number from ${q.min} to ${q.max}.`);
    const s = score(q, guess);
    const others = crowd(n, qi, q);
    const { edges, counts } = histogram(q, [...others, guess]);
    const beat = Math.round((100 * others.filter((v) => score(q, v) < s).length) / others.length);
    return { q: qi, guess, answer: q.answer, score: s, fact: q.fact, players: others.length + 1, beat, edges, counts, simulated: true };
  },
};
