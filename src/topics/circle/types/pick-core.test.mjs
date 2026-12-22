// node --test src/topics/circle/types/pick-core.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { distSeg, distArc, pickAt, toggle, gradePick, lineD, on, PICK_TEXT, GAP, REACH } from './pick-core.js';
import { lint } from './circ-testkit.mjs';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ≠ ${b}`);
test('distances to a segment and to an arc', () => {
  const s = { a: [0, 0], b: [10, 0] };
  near(distSeg([5, 3], s), 3); near(distSeg([13, 4], s), 5); near(distSeg([-3, 0], s), 3);
  const q = { c: [0, 0], r: 10, from: 0, to: 90 };                       // y down: the arc is on the upper right
  near(distArc([10 / Math.SQRT2 + 3 / Math.SQRT2, -13 / Math.SQRT2], q), 3); near(distArc([0, 0], q), 10); near(distArc([10, 4], q), 4);
  const t = { c: [0, 0], r: 10, from: -90, to: 90 }; near(distArc([12, 0], t), 2); near(distArc([-10, 0], t), Math.hypot(10, 10));
  const w = { c: [0, 0], r: 10, from: 270, to: 540 }; near(distArc([0, 12], w), 2); near(distArc(on([0, 0], 8, 180), w), 2);
});
test('a tap: the nearest line, nothing when two are nearly as near, nothing far away', () => {
  const ls = [{ id: 1, parts: [{ a: [0, 0], b: [100, 0] }], tag: [120, 0] }, { id: 2, parts: [{ a: [0, 0], b: [0, 100] }], tag: [0, 120] }];
  assert.deepEqual(pickAt(ls, [50, 5]), { id: 1 }); assert.deepEqual(pickAt(ls, [5, 50]), { id: 2 }); assert.deepEqual(pickAt(ls, [122, 6]), { id: 1 });
  assert.deepEqual(pickAt(ls, [3, 5]), { near: [1, 2] }); assert.deepEqual(pickAt(ls, [0, 0]), { near: [1, 2] }); assert.deepEqual(pickAt(ls, [60, 60]), {});
  assert.deepEqual(pickAt(ls, [50, REACH]), { id: 1 }); assert.deepEqual(pickAt(ls, [50, REACH + 1]), {});
  assert.deepEqual(pickAt(ls, [GAP + 2, 2]), { id: 1 }); assert.deepEqual(pickAt(ls, [GAP + 1, 2]), { near: [1, 2] });
});
test('marks and the check: wrong before missing, the first wrong one, a missing line has no number', () => {
  assert.deepEqual(toggle([1, 4], 3), [1, 3, 4]); assert.deepEqual(toggle([1, 3, 4], 3), [1, 4]);
  const g = (set) => gradePick(set, { right: [1, 3], wrong: (id) => `w${id}`, missing: 'm' });
  assert.deepEqual(g([]), { empty: true, note: PICK_TEXT.none }); assert.deepEqual(g([1, 3]), { ok: true }); assert.deepEqual(g([1]), { msg: 'm', mark: null });
  assert.deepEqual(g([1, 2, 4]), { msg: 'w2', mark: 2 }); assert.deepEqual(g([1, 2, 3]), { msg: 'w2', mark: 2 });
  Object.values(PICK_TEXT).forEach((s) => lint(s)); assert.match(lineD({ parts: [{ c: [0, 0], r: 5, from: 0, to: 270 }] }), /A5 5 0 1 0/);
});
