/* qtypes batch lf-1 kit: node --test src/topics/linear-function/more-kit.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { pt, minus, plus, fracStr, wholeRatio, readNumOrFrac, shuffle, makeDeck } from './more-kit.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

test('points, minus and plus put brackets around a negative', () => {
  assert.equal(pt('A', -3, 2), 'A(-3, 2)');
  assert.equal(minus(7, -2), '7 - (-2)');
  assert.equal(minus(-2, 5), '-2 - 5');
  assert.equal(minus('k', 2), 'k - 2');
  assert.equal(minus(7, 'k'), '7 - k');
  assert.equal(plus(7, 'k'), '7 + k');
  assert.equal(plus('k', -3), 'k + (-3)');
});

test('fracStr reduces and puts the sign in front', () => {
  assert.equal(fracStr(3, 12), '{1|4}');
  assert.equal(fracStr(-6, 8), '-{3|4}');
  assert.equal(fracStr(6, -8), '-{3|4}');
  assert.equal(fracStr(-6, -8), '{3|4}');
  assert.equal(fracStr(8, 4), '2');
  assert.equal(fracStr(0, 5), '0');
  assert.equal(fracStr(3, 0), null);
  assert.deepEqual(wholeRatio(2.5, 3), [25, 30]);
  assert.deepEqual(wholeRatio(-1.25, 2), [-125, 200]);
  assert.deepEqual(wholeRatio(4, 3), [4, 3]);
});

test('readNumOrFrac reads decimals and plain fractions by value', () => {
  assert.equal(readNumOrFrac('0.25'), 0.25);
  assert.equal(readNumOrFrac('0,25'), 0.25);
  assert.equal(readNumOrFrac('3/12'), 0.25);
  assert.equal(readNumOrFrac(' 1 / 4 '), 0.25);
  assert.equal(readNumOrFrac('−1/4'), -0.25);
  assert.equal(readNumOrFrac('.5'), 0.5);
  assert.equal(readNumOrFrac('3/0'), null);
  assert.equal(readNumOrFrac('abc'), null);
  assert.equal(readNumOrFrac('1/2/3'), null);
  assert.equal(readNumOrFrac(''), null);
});

test('shuffle keeps the items; the deck never repeats a card signature twice in a row', () => {
  const r = seeded(3);
  for (let t = 0; t < 200; t++) assert.deepEqual(shuffle(r, [1, 2, 3, 4]).sort(), [1, 2, 3, 4]);
  const deck = makeDeck((rr) => ({ sig: Math.floor(rr() * 3) }), seeded(4));
  let last = null;
  const keys = new Set();
  for (let t = 0; t < 500; t++) { const it = deck(); assert.notEqual(it.sig, last); last = it.sig; keys.add(it.key); }
  assert.equal(keys.size, 500);
});
