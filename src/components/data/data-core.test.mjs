// the shared data step: node --test src/components/data/data-core.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { startOf, setAt, tapAt, missing, topFor, TOPS, tapCube, moveCube, isLevel, cubesOver, givers, setDot, nearestDot, rangeOf, sumOf, firstFree } from './data-core.js';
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
test('cubes: every move helps, levelling always ends, the total stays, equal columns shake', () => {
  const r = seeded(5); let most = 0;
  for (let t = 0; t < 3000; t++) {
    let l = Array.from({ length: 4 }, () => 1 + Math.floor(r() * 9)); while (sumOf(l) % 4) l = l.map((v, i) => (i === 0 ? (v % 9) + 1 : v));
    const total = sumOf(l), need = cubesOver(l); let from = -1, moves = 0, taps = 0;
    while (!isLevel(l)) {
      const i = Math.floor(r() * 4), was = l, x = tapCube(l, from, i); taps += 1; assert.ok(taps < 4000);
      if (x.moved) { moves += 1; assert.ok(was[from] - was[i] >= 2); assert.equal(sumOf(x.list.map((v) => v * v)) < sumOf(was.map((v) => v * v)), true); }
      if (x.shake) { assert.equal(x.list, was); if (from >= 0) { assert.deepEqual(x.shake, [from, i]); assert.ok(was[from] - was[i] <= 1 && was[from] >= was[i]); } else assert.ok(!givers(was)[i]); }
      if (x.from >= 0) assert.ok(givers(x.list)[x.from], 'the chosen column can give');
      l = x.list; from = x.from; assert.equal(sumOf(l), total);
    }
    assert.ok(moves >= need); most = Math.max(most, moves - need); assert.equal(from, -1);
  }
  assert.ok(most > 0); assert.equal(moveCube([3, 2], 0, 1).join(), '3,2');
});
test('dots keep their order, one step apart at least', () => {
  const s = [4, 6, 8]; assert.deepEqual(setDot(s, 0, 9, 0, 20), [5, 6, 8]); assert.deepEqual(setDot(s, 2, 99, 0, 20), [4, 6, 20]); assert.deepEqual(setDot(s, 0, -3, 0, 20), [0, 6, 8]); assert.equal(setDot(s, 1, 6.3, 0, 20), s);
  assert.equal(nearestDot(s, 6.9), 1); assert.equal(rangeOf(s), 4);
});
