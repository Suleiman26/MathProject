// node --test src/components/slide/slide-graph.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { standing, numbers, trace, frame } from './slide-graph.js';

const w = { x: [-8, 8], y: [-8, 8] }, ids = (o) => standing({ ...w, ...o }).map((n) => n.axis + n.v);
test('an empty picture keeps all 16 numbers; a line takes away only what it touches', () => {
  assert.equal(numbers(w.x, w.y).length, 16); assert.equal(ids({}).length, 16);
  const flat = ids({ curves: [{ f: () => 4 }] }); assert.ok(!flat.includes('y4')); assert.equal(flat.length, 15);
  const p = ids({ curves: [{ f: (t) => t * t - 4 }] }); for (const gone of ['x2', 'x-2', 'y-4']) assert.ok(!p.includes(gone), gone);
  assert.ok(!ids({ points: [{ x: -1, y: 2 }] }).includes('y2')); assert.ok(ids({ points: [{ x: 3, y: 5 }] }).length === 16);
});
test('a curve is cut exactly at the window', () => {
  const { Y } = frame(w.x, w.y); const t = trace((x) => x * x, w.x, w.y).filter(Boolean);
  assert.ok(t.length > 300 && t.every((q) => q[1] >= Y(8) && q[1] <= Y(-8)));
});
