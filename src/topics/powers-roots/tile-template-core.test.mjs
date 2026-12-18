import { test } from 'node:test';
import assert from 'node:assert/strict';
import { T, slotCount, emptyAt, moveTile, values, isFull, fillings, solutions, placeValues } from './tile-template-core.js';

test('slotCount walks into roots', () => {
  assert.equal(slotCount([T.tx('('), T.slot(0), T.v('x'), T.slot(1, true), T.tx(')'), T.slot(2, true)]), 3);
  assert.equal(slotCount([T.root([T.v('x'), T.slot(0, true)]), T.tx('·'), T.v('x'), T.slot(1, true)]), 2);
});

test('moveTile: place, swap, back to the tray', () => {
  let at = emptyAt([2, 4, 6]);
  at = moveTile(at, 0, 1); assert.deepEqual(at, [1, null, null]);
  at = moveTile(at, 1, 1); assert.deepEqual(at, [null, 1, null], 'a tray tile onto a full slot: the old one goes to the tray');
  at = moveTile(at, 0, 0); at = moveTile(at, 0, 1); assert.deepEqual(at, [1, 0, null], 'slot to slot swaps');
  at = moveTile(at, 1, null); assert.deepEqual(at, [1, null, null]);
  assert.deepEqual(values(at, [2, 4, 6], 2), [null, 2]);
  assert.equal(isFull(values([0, 1, null], [2, 4, 6], 2)), true);
});

test('fillings: every tile at most once, repeated values allowed as separate tiles', () => {
  assert.equal(fillings([2, 4, 6, 8, 10], 2).length, 20);
  const f = fillings([1, 2, 2, 4], 3).map((x) => x.join());
  assert.ok(f.includes('2,2,4') && f.includes('2,1,4'));
  assert.ok(!f.includes('4,4,2'), 'one 4 only');
  assert.equal(new Set(f).size, f.length);
  assert.deepEqual(solutions([2, 4, 6], 2, ([a, b]) => a + b === 10), [[4, 6], [6, 4]]);
});

test('placeValues builds a filling from the tray, or says it cannot', () => {
  assert.deepEqual(values(placeValues([1, 2, 2, 4], [2, 2, 4]), [1, 2, 2, 4], 3), [2, 2, 4]);
  assert.equal(placeValues([1, 2, 4], [2, 2, 4]), null);
});
