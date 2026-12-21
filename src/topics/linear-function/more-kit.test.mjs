/* qtypes batch lf-1 kit: node --test src/topics/linear-function/more-kit.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { pt, minus, plus, fracStr, wholeRatio, readNumOrFrac, shuffle, makeDeck, lineStr, slopeTrap, short, sumStr, lineFrac, drawable } from './more-kit.js';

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

test('lineStr: m = ±1 as x / -x, b = 0 left out, a negative b as " - 4", the flipped form', () => {
  assert.equal(lineStr(3, -2), 'y = 3x - 2');
  assert.equal(lineStr(-1, 1), 'y = -x + 1');
  assert.equal(lineStr(1, -5), 'y = x - 5');
  assert.equal(lineStr(2, 0), 'y = 2x');
  assert.equal(lineStr(-4, 1, true), 'y = 1 - 4x');
  assert.equal(lineStr(3, -2, true), 'y = -2 + 3x');
  assert.equal(lineStr(-1, 7, true), 'y = 7 - x');
  assert.equal(lineStr(2, 0, true), 'y = 2x');
});

test('slopeTrap: flip / sign / nodiv, never on the right value', () => {
  assert.equal(slopeTrap(6, 2, 3), null);
  assert.equal(slopeTrap(6, 2, 1 / 3), 'flip');
  assert.equal(slopeTrap(6, 2, -3), 'sign');
  assert.equal(slopeTrap(6, 2, 6), 'nodiv');
  assert.equal(slopeTrap(6, 2, 5), null);
  assert.equal(slopeTrap(4, 4, 1), null);        // slope 1: flip = right, so no key
  assert.equal(slopeTrap(3, 1, 3), null);        // Δx = 1: "nodiv" = right, so no key
  assert.equal(slopeTrap(0, 3, 0), null);
  assert.equal(slopeTrap(2, 0, 2), null);        // no slope at all
  assert.equal(slopeTrap(2, 4, 2), null);        // ±2 over Δx = 4: both "flipped" and "not divided" → neutral
  assert.equal(slopeTrap(-2, 4, -2), null);
  assert.equal(slopeTrap(2, 4, -0.5), 'sign');   // still one slip
});

test('batch lf-3: short, sumStr, lineFrac, drawable', () => {
  assert.deepEqual([short(2), short(-0.5), short(1 / 3), short(-0), short(null)], ['2', '-0.5', null, '0', null]);
  assert.equal(sumStr([[4, 'x'], [-1, 'y'], [0, '']]), '4x - y');
  assert.equal(sumStr([[-1, 'x'], [2, 'y'], [-3, '']]), '-x + 2y - 3');
  assert.equal(sumStr([[0, 'x']]), '0');
  assert.equal(lineFrac(-2, 3, 2), 'y = -{2|3}x + 2');
  assert.equal(lineFrac(-2, 3, 2, true), 'y = -{2x|3} + 2');
  assert.equal(lineFrac(1, 4, -1, true), 'y = {x|4} - 1');
  assert.equal(lineFrac(4, 2, -1), 'y = 2x - 1');
  assert.ok(drawable(2, 5) && drawable(1, 0) && drawable(0.5, -3) && drawable(9, 4));
  assert.ok(!drawable(2, 8) && !drawable(-2, 8) && !drawable(1, 30));
});
