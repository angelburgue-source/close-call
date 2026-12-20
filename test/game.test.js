import test from 'node:test';
import assert from 'node:assert/strict';
import { score, histogram, binEdges, parseGuess, bar, BIN_COUNT } from '../public/scoring.js';
import { PUZZLES, puzzleNumber, puzzleFor, publicQuestions, EPOCH } from '../src/puzzles.js';

const year = { kind: 'linear', tol: 50, answer: 1912 };
const count = { kind: 'log', tol: 4, answer: 200 };

test('exact answers score 100, near misses never do', () => {
  assert.equal(score(year, 1912), 100);
  assert.equal(score(year, 1912.2), 99);
  assert.equal(score(count, 200), 100);
});

test('linear scoring falls to 0 at tolerance', () => {
  assert.equal(score(year, 1937), 50);
  assert.equal(score(year, 1887), 50);
  assert.equal(score(year, 1962), 0);
  assert.equal(score(year, 1500), 0);
});

test('log scoring treats double and half alike', () => {
  assert.equal(score(count, 400), score(count, 100));
  assert.equal(score(count, 400), 50);
  assert.equal(score(count, 800), 0);
  assert.equal(score(count, 0), 0);
  assert.equal(score(count, -5), 0);
  assert.equal(score(count, NaN), 0);
});

test('histogram puts the answer in the middle bin and clamps outliers', () => {
  const { edges, counts } = histogram(count, [200, 1, 1e9, 199, 201]);
  assert.equal(edges.length, BIN_COUNT + 1);
  assert.equal(counts[0], 1);
  assert.equal(counts[BIN_COUNT - 1], 1);
  assert.equal(counts[Math.floor(BIN_COUNT / 2)], 3);
  assert.equal(counts.reduce((a, b) => a + b), 5);
  const e = binEdges(year);
  assert.equal(e[0], 1862);
  assert.equal(e[BIN_COUNT], 1962);
});

test('parseGuess understands commas and suffixes', () => {
  assert.equal(parseGuess('384,400'), 384400);
  assert.equal(parseGuess(' 1.2k '), 1200);
  assert.equal(parseGuess('3m'), 3e6);
  assert.equal(parseGuess('2bn'), 2e9);
  assert.equal(parseGuess('-40'), -40);
  assert.ok(Number.isNaN(parseGuess('abc')));
  assert.ok(Number.isNaN(parseGuess('')));
});

test('accuracy bars', () => {
  assert.equal(bar(100), '🟩🟩🟩🟩🟩');
  assert.equal(bar(81), '🟩🟩🟩🟩⬜');
  assert.equal(bar(55), '🟨🟨🟨⬜⬜');
  assert.equal(bar(3), '🟧⬜⬜⬜⬜');
  assert.equal(bar(0), '⬜⬜⬜⬜⬜');
});

test('every puzzle is well formed', () => {
  for (const day of PUZZLES) {
    assert.equal(day.length, 5);
    for (const q of day) {
      assert.ok(q.prompt && q.unit && q.fact, q.prompt);
      assert.ok(['linear', 'log'].includes(q.kind), q.prompt);
      assert.ok(q.kind === 'log' ? q.tol > 1 : q.tol > 0, q.prompt);
      assert.ok(q.answer >= q.min && q.answer <= q.max, q.prompt);
      if (q.kind === 'log') assert.ok(q.min > 0, q.prompt);
    }
  }
});

test('puzzle numbering and hidden answers', () => {
  assert.equal(puzzleNumber(EPOCH), 1);
  assert.equal(puzzleNumber('2026-12-21'), 2);
  assert.equal(puzzleNumber('2027-01-01'), 13);
  assert.equal(puzzleFor(PUZZLES.length + 1), PUZZLES[0]);
  const pub = publicQuestions(PUZZLES[0]);
  for (const q of pub) assert.ok(!('answer' in q) && !('fact' in q) && !('tol' in q));
});

import { sampleGuesses } from '../src/sample.js';

test('sample guesses are stable, in range, and centred near the answer', () => {
  for (const [d, day] of PUZZLES.entries()) {
    day.forEach((q, qi) => {
      const a = sampleGuesses(d + 1, qi, q);
      assert.deepEqual(a, sampleGuesses(d + 1, qi, q));
      assert.ok(a.length >= 35 && a.length <= 60);
      for (const v of a) assert.ok(v >= q.min && v <= q.max && Number.isFinite(v), q.prompt);
      const scores = a.map((v) => score(q, v)).sort((x, y) => x - y);
      const median = scores[Math.floor(scores.length / 2)];
      assert.ok(median >= 40 && median <= 95, `${q.prompt}: median sample score ${median}`);
    });
  }
});
