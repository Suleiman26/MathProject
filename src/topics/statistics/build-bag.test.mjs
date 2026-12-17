/* qtypes st-3-1-b "בנו את השקית": node --test src/topics/statistics/build-bag.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, msgFor, balls, solvedLines, SIZES, probsFor } from './build-bag.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

test('data: counts recomputed from the probabilities, the bag matches them', () => {
  const r = seeded(31), Ns = new Set();
  for (let t = 0; t < 4000; t++) {
    const it = make(r);
    Ns.add(it.N);
    const [[a1, b1], [a2, b2]] = it.probs;
    for (const [a, b] of it.probs) { assert.equal(gcd(a, b), 1); assert.ok(a < b && it.N % b === 0 && b <= it.N / 2); }
    // count × b = a × N: exact, in whole numbers
    assert.equal(it.counts[0] * b1, a1 * it.N);
    assert.equal(it.counts[1] * b2, a2 * it.N);
    assert.equal(it.counts[0] + it.counts[1] + it.counts[2], it.N);
    assert.ok(it.counts.every((c) => c >= 2));
    assert.equal(new Set(it.counts).size, 3);
    assert.ok(![a1, b1].includes(it.counts[0]) && ![a2, b2].includes(it.counts[1]));
    assert.equal(new Set(it.cols).size, 3);
    const bag = balls(it);
    assert.equal(bag.length, it.N);
    it.cols.forEach((c, i) => assert.equal(bag.filter((x) => x === c).length, it.counts[i]));
    assert.deepEqual(balls(it), bag, 'same order every time');
  }
  assert.deepEqual([...Ns].sort((a, b) => a - b), [...SIZES].sort((a, b) => a - b));
  assert.ok(probsFor(12).some(([a, b]) => a === 1 && b === 3));
});

test('checking: right counts pass; denominator / numerator / rest traps have their own message', () => {
  const r = seeded(32);
  for (let t = 0; t < 1500; t++) {
    const it = make(r);
    assert.deepEqual(check(it, it.counts.map(String)).ok, [true, true, true]);
    assert.ok(check(it, ['', '', '']).empty);
    assert.match(check(it, [String(it.counts[0]), '', '']).note, /השלימו/);
    assert.match(msgFor(it, 0, it.probs[0][1]), /המכנה/);
    assert.match(msgFor(it, 1, it.probs[1][0]), /המונה/);
    const x = it.counts[0] + 1;
    assert.match(msgFor(it, 2, it.N - x - it.counts[1], [x, it.counts[1]]), /לפי המספרים שכתבתם/);
    assert.match(msgFor(it, 2, it.N - it.counts[0], [it.counts[0], it.counts[1]]), /כל השאר/);
    const res = check(it, [String(it.probs[0][1]), String(it.counts[1]), String(it.counts[2])]);
    assert.deepEqual(res.ok, [false, true, true]); assert.equal(res.msgs.length, 1);
  }
});

test('solved lines: every product and difference is right', () => {
  const r = seeded(33);
  for (let t = 0; t < 1500; t++) {
    const it = make(r);
    const ls = solvedLines(it);
    for (const l of ls.slice(0, 2)) { const [a, b, N, c] = /\{(\d+)\|(\d+)\} \* (\d+) = (\d+)/.exec(l).slice(1).map(Number); assert.equal(a * N, b * c); assert.equal(N, it.N); }
    const [N, c1, c2, c3] = /(\d+) - (\d+) - (\d+) = (\d+)/.exec(ls[2]).slice(1).map(Number);
    assert.equal(N - c1 - c2, c3); assert.equal(c3, it.counts[2]);
  }
  const d = makeDeck(seeded(34)); let p = d();
  for (let t = 0; t < 100; t++) { const it = d(); assert.notEqual(it.N, p.N); p = it; }
});
