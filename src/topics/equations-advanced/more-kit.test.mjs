// node --test src/topics/equations-advanced/more-kit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded, bag, deckOf, mulPoly, valAt, eqPoly, addPoly } from './more-kit.js';
import { toJs, ev } from './more-testkit.mjs';

test('bag: every round holds each kind exactly its weight', () => {
  const r = seeded(3); const next = bag(r, ['a', 'b', 'c'], [3, 1, 2]);
  for (let round = 0; round < 200; round++) {
    const got = Array.from({ length: 6 }, next); const c = (k) => got.filter((x) => x === k).length;
    assert.deepEqual([c('a'), c('b'), c('c')], [3, 1, 2]);
  }
});
test('deckOf: never the same card twice in a row', () => {
  const r = seeded(4); let last = '';
  const d = deckOf(r, () => 0, (rr, k, key) => ({ key, sig: String(Math.floor(rr() * 3)) }), 'z');
  for (let i = 0; i < 2000; i++) { const it = d(); assert.notEqual(it.sig, last); last = it.sig; }
});
test('polynomials and the test parser agree', () => {
  assert.deepEqual(mulPoly([1, 3], [1, -5]), [1, -2, -15]);
  assert.equal(valAt([1, -2, -15], 2), -15);
  assert.ok(eqPoly([0, 1, 2], [1, 2])); assert.deepEqual(addPoly([1, 2, 3], [1, 1], -1), [1, 1, 2]);
  assert.equal(ev('[[(x + 3)(x - 5)]]', 2), -15); assert.equal(ev('-x^2 - 10x', 1), -11); assert.equal(ev('(-x - 3)^2', 1), 16);
  assert.equal(ev('50^2 + 2 * 50 * 1 + 1^2'), 2601); assert.equal(ev('2,500 - 9'), 2491); assert.equal(ev('-2x(2x + 5)', 1), -14);
  assert.equal(toJs('3x(2x - 1)'), '3*x*(2*x - 1)');
});
