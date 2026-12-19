// node --test src/topics/parabola-practice/types/pp-kit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { fq, fv, pt, units, ltr, rng, shuffle, deckOf, elCount, signOpts, dist, andDist, axisCurve, yAt, readRows } from './pp-kit.js';

test('fq: ½ stacked, ±1 hidden, zero terms dropped, no "+ -"', () => {
  assert.equal(fq(1, 0, -4), 'x^2 - 4');
  assert.equal(fq(-0.5, 0, 2), '-{1|2}x^2 + 2');
  assert.equal(fq(2, -4, 1), '2x^2 - 4x + 1');
  assert.equal(fq(-1, 4, -1), '-x^2 + 4x - 1');
  assert.equal(fq(0.5, -1, 0), '{1|2}x^2 - x');
  assert.equal(fq(3, 0, 0), '3x^2');
  for (let i = 0; i < 500; i++) assert.ok(!fq(...[i % 7 - 3, i % 5 - 2, i % 3 - 1]).includes('+ -'));
});

test('fv matches chapter 2 (a(x - p)^2 + k)', () => {
  assert.equal(fv(1, 3, 0), '(x - 3)^2');
  assert.equal(fv(-1, -2, 0), '-(x + 2)^2');
  assert.equal(fv(2, 0, -4), '2x^2 - 4');
  assert.equal(fv(0.5, 1, 2), '{1|2}(x - 1)^2 + 2');
});

test('small helpers', () => {
  assert.equal(pt(-2, 0), '(-2, 0)');
  assert.equal(units(1), 'יחידה אחת');
  assert.equal(units(3), '[[3]] יחידות');
  assert.equal(ltr('x'), '⁦x⁩');
  assert.deepEqual(signOpts('a').map((o) => o.text), ['[[0 < a]]', '[[a < 0]]']);
  const r = rng(1);
  assert.deepEqual(shuffle(r, [1, 2, 3, 4]).sort(), [1, 2, 3, 4]);
  assert.equal(elCount('[[y = {1|2}x^2 + 1]]'), 2 + 2 + 1 + 3);
  const d = deckOf((rr, key) => ({ key, sig: rr() < 0.5 ? 'a' : 'b' }), rng(2));
  let last = null;
  for (let i = 0; i < 200; i++) { const it = d(); assert.notEqual(it.sig, last); last = it.sig; }
});

test('batch 2 helpers: dist, axisCurve (whole y at whole x, axis h), readRows', () => {
  assert.equal(dist(0.5), 'חצי יחידה'); assert.equal(dist(1), 'יחידה אחת'); assert.equal(dist(1.5), '[[1.5]] יחידות');
  assert.equal(units(4.1 - 1), '[[3.1]] יחידות'); assert.equal(dist(4.1 - 1), '[[3.1]] יחידות');
  assert.equal(andDist(1), 'ויחידה אחת'); assert.equal(andDist(0.5), 'וחצי יחידה'); assert.equal(andDist(4), 'ו-[[4]] יחידות');
  const r = rng(4);
  for (let i = 0; i < 2000; i++) {
    const h = (Math.floor(r() * 20) - 10) / 2;
    const c = axisCurve(r, h);
    for (let x = -10; x <= 10; x++) {
      assert.ok(Number.isInteger(yAt(c, x)));
      assert.equal(yAt(c, x), yAt(c, 2 * h - x));
    }
  }
  assert.ok(readRows(['', ' '], ['א', 'ב']).empty);
  assert.match(readRows(['3', ''], ['א', 'ב']).note, /השלימו גם את ב/);
  assert.match(readRows(['x', '2'], ['א', 'ב']).note, /בתיבה של א כתבו מספר בלבד/);
  assert.deepEqual(readRows(['−3', '1,5'], ['א', 'ב']).nums, [-3, 1.5]);
});

test('placeOf (batch 3): left / at / between / right', async () => {
  const { placeOf } = await import('./pp-kit.js');
  assert.equal(placeOf(0, [3]), 'left');
  assert.equal(placeOf(3, [3]), 'at');
  assert.equal(placeOf(5, [3]), 'right');
  assert.equal(placeOf(-4, [-1, 3]), 'left');
  assert.equal(placeOf(0, [-1, 3]), 'between');
  assert.equal(placeOf(-1, [-1, 3]), 'at');
  assert.equal(placeOf(3, [-1, 3]), 'at');
  assert.equal(placeOf(5, [-1, 3]), 'right');
});
