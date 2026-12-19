// node --test src/topics/parabola-practice/types/pp-kit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { fq, fv, pt, units, ltr, rng, shuffle, deckOf, elCount, signOpts } from './pp-kit.js';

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
