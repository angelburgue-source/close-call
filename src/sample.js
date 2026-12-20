// Sample guesses so the crowd chart isn't empty while testing. They are
// generated on the fly (the same ones every time for a given question),
// never stored, and labelled on the page. Turn them off for launch by
// setting SAMPLE_CROWD = "off" in wrangler.toml.

import { score } from '../public/scoring.js';

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

// People round: keep two significant figures for counts and distances.
const round2 = (v) => {
  if (v < 100) return Math.max(1, Math.round(v));
  const p = 10 ** (Math.floor(Math.log10(v)) - 1);
  return Math.round(v / p) * p;
};

export function sampleGuesses(n, qi, q) {
  const r = rng(n * 1009 + qi * 101 + 7);
  const bias = normal(r) * 0.15;   // the crowd leans one way, as real crowds do
  const count = 35 + Math.floor(r() * 26);
  const out = [];
  for (let i = 0; i < count; i++) {
    let v = q.kind === 'log'
      ? round2(q.answer * q.tol ** (bias + normal(r) * 0.3))
      : Math.round(q.answer + q.tol * (bias + normal(r) * 0.3));
    out.push(Math.min(q.max, Math.max(q.min, v)));
  }
  return out;
}

export const sampleBeaten = (q, values, s) => values.filter((v) => score(q, v) < s).length;
