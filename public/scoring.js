// Shared by the Worker, the page and the tests.

// Puzzle #1's date. Each calendar day after it is the next puzzle.
export const EPOCH = '2026-12-20';

export function dateForDay(n) {
  const d = new Date(Date.parse(EPOCH + 'T00:00:00Z') + (n - 1) * 86400000);
  return d.toISOString().slice(0, 10);
}
// A question is scored 0-100. 100 only for an exact answer; otherwise
// the score falls off linearly to 0 at the question's tolerance:
//   kind "linear": tol is the absolute distance that scores 0 (years, temperatures)
//   kind "log":    tol is the factor (too high or too low) that scores 0 (counts, distances)

export function score(q, guess) {
  if (!Number.isFinite(guess)) return 0;
  if (guess === q.answer) return 100;
  let err;
  if (q.kind === 'log') {
    if (guess <= 0) return 0;
    err = Math.abs(Math.log(guess / q.answer)) / Math.log(q.tol);
  } else {
    err = Math.abs(guess - q.answer) / q.tol;
  }
  return Math.min(99, Math.max(0, Math.round(100 * (1 - err))));
}

export const BIN_COUNT = 21;

// Bin edges for the crowd chart: centred on the answer and spanning the
// zero-score range, so the chart reads the same way for every question.
// Guesses outside the range fall into the first or last bin.
export function binEdges(q) {
  const edges = [];
  for (let i = 0; i <= BIN_COUNT; i++) {
    const t = (i / BIN_COUNT) * 2 - 1; // -1 .. 1
    edges.push(q.kind === 'log' ? q.answer * q.tol ** t : q.answer + q.tol * t);
  }
  return edges;
}

export function binIndex(edges, value) {
  const n = edges.length - 1;
  if (!(value > edges[0])) return 0;
  if (value >= edges[n]) return n - 1;
  let i = 0;
  while (value >= edges[i + 1]) i++;
  return i;
}

export function histogram(q, values) {
  const edges = binEdges(q);
  const counts = new Array(edges.length - 1).fill(0);
  for (const v of values) counts[binIndex(edges, v)]++;
  return { edges, counts };
}

// Accepts "384,400", "384 400", "1.2k", "3m", "2bn".
export function parseGuess(text) {
  const s = String(text).trim().toLowerCase().replace(/[,\s_]/g, '');
  const m = s.match(/^(-?\d*\.?\d+)(k|m|mn|b|bn)?$/);
  if (!m) return NaN;
  const mult = { k: 1e3, m: 1e6, mn: 1e6, b: 1e9, bn: 1e9 }[m[2]] || 1;
  return Number(m[1]) * mult;
}

export const BARS = 5;

// One line of accuracy bar per question, for the share text.
export function bar(s) {
  const filled = s === 0 ? 0 : Math.max(1, Math.round((s / 100) * BARS));
  const block = s >= 80 ? '🟩' : s >= 50 ? '🟨' : '🟧';
  return block.repeat(filled) + '⬜'.repeat(BARS - filled);
}
