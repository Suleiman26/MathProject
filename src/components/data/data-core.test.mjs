// the shared data step: node --test src/components/data/data-core.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { startOf, setAt, tapAt, missing, topFor, TOPS, tapCube, moveCube, isLevel, cubesOver, setDot, nearestDot, rangeOf, sumOf, firstFree } from './data-core.js';
import { seeded } from '../../topics/equations-advanced/more-kit.js';

const cols = [{ name: 'a', v: 5 }, { name: 'b', free: true }, { name: 'c', v: 3, free: true, lo: 3 }];
test('columns: whole numbers inside the axis, a given one never moves, the same list when nothing changed', () => {
  const s = startOf(cols); assert.deepEqual(s, [5, 0, 3]); assert.equal(firstFree(cols), 1);
  assert.equal(setAt(cols, s, 0, 9, 12), s); assert.equal(setAt(cols, s, 1, 0.4, 12), s); assert.equal(setAt(cols, s, 1, NaN, 12), s);
  assert.deepEqual(setAt(cols, s, 1, 6.6, 12), [5, 7, 3]); assert.deepEqual(setAt(cols, s, 1, 40, 12), [5, 12, 3]); assert.equal(setAt(cols, s, 2, 1, 12), s);
  assert.equal(missing(cols, s), 'start'); assert.equal(missing(cols, [5, 0, 4]), 1); assert.equal(missing(cols, [5, 2, 3]), null);
});
test('a tap: on the track it sets, on a built column that is not chosen or on a name it only chooses', () => {
  const s = [5, 6, 3];
  assert.equal(tapAt(cols, s, 1, 4, 12, 2), s); assert.equal(tapAt(cols, s, 1, null, 12, 1), s);
  assert.deepEqual(tapAt(cols, s, 1, 4, 12, 1), [5, 4, 3]); assert.deepEqual(tapAt(cols, s, 1, 9, 12, 2), [5, 9, 3]); assert.equal(tapAt(cols, s, 0, 9, 12, 1), s);
});
test('the top of the axis is never the answer', () => { for (let v = 1; v <= 22; v++) { assert.ok(topFor(v) >= v + 2); assert.ok(TOPS.includes(topFor(v))); } });
test('cubes: any column gives and takes, the total and the number of columns stay, an empty column shakes', () => {
  const r = seeded(5); let empty = 0, up = 0;
  for (let t = 0; t < 2000; t++) {
    const n = 4 + (t % 2); let l = Array.from({ length: n }, () => Math.floor(r() * 10)); const total = sumOf(l); let from = -1;
    for (let k = 0; k < 60; k++) {
      const i = Math.floor(r() * n), was = l, had = from, x = tapCube(l, from, i); l = x.list; from = x.from;
      assert.equal(sumOf(l), total); assert.equal(l.length, n); assert.ok(l.every((v) => Number.isInteger(v) && v >= 0));
      if (had < 0) { assert.equal(l, was); assert.equal(from, was[i] ? i : -1); assert.deepEqual(x.shake, was[i] ? undefined : [i]); empty += was[i] ? 0 : 1; }
      else if (i === had) { assert.equal(l, was); assert.equal(from, -1); assert.ok(!x.moved); }
      else { assert.ok(x.moved); assert.equal(from, -1); assert.deepEqual(l.map((v, k2) => v - was[k2]), was.map((_, k2) => (k2 === i ? 1 : k2 === had ? -1 : 0))); up += was[i] >= was[had] ? 1 : 0; }
    }
  }
  assert.ok(empty > 0 && up > 0);
  const flat = [2, 2, 7, 9]; let l = flat; for (const [a, b] of [[3, 0], [3, 0], [3, 0], [3, 1], [2, 1], [2, 1]]) { assert.ok(!isLevel(l)); l = moveCube(l, a, b); }
  assert.deepEqual(l, [5, 5, 5, 5]); assert.ok(isLevel(l)); assert.equal(cubesOver(flat), 6); assert.equal(moveCube([3, 2], 1, 1).join(), '3,2'); assert.equal(moveCube([0, 2], 0, 1).join(), '0,2');
});
test('dots keep their order, one step apart at least', () => {
  const s = [4, 6, 8]; assert.deepEqual(setDot(s, 0, 9, 0, 20), [5, 6, 8]); assert.deepEqual(setDot(s, 2, 99, 0, 20), [4, 6, 20]); assert.deepEqual(setDot(s, 0, -3, 0, 20), [0, 6, 8]); assert.equal(setDot(s, 1, 6.3, 0, 20), s);
  assert.equal(nearestDot(s, 6.9), 1); assert.equal(rangeOf(s), 4);
});
