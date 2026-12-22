// node --test src/components/geo/height.test.mjs : a height that reads at a glance, a height that comes later
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { layout } from './geo-core.js';
import { heightClear, offHeight } from './height.js';

/** a parallelogram ABCD, BC lying, D over BC: the height from D. shift = how far the top is moved to the right */
const para = (b, h, shift, value = String(h)) => ({
  points: { C: [0, 0], B: [b, 0], A: [b + shift, h], D: [shift, h], _H: [shift, 0] }, hide: ['_H'],
  polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }], segs: [{ a: 'D', b: '_H', kind: 'helper' }],
  sides: [{ a: 'D', b: '_H', value }], angles: [{ v: '_H', a: 'D', b: 'B', right: true, id: 'a:h:_H' }],
});
const ok = (f, o) => heightClear(f, 200, 'D', '_H', 'BC', o);
const num = (f) => { const L = layout(f, { H: 200 }); return { L, t: L.texts.find((x) => x.for === 's:D_H') }; };

test('a roomy height is clear', () => { assert.equal(ok(para(14, 8, 7)), true); });
test('a foot a hair from a corner, inside or outside, is not', () => {
  for (const s of [0.2, 13.8, 14.2, -0.2]) assert.equal(ok(para(14, 8, s)), false, `shift ${s}`);
});
test('a number too near another line is not: the box counts, not its middle', () => {
  let inside = 0;
  for (let s = 0.8; s <= 7; s += 0.1) {
    const f = para(14, 8, s), { L, t } = num(f), [c, d] = [L.pts.C, L.pts.D];
    // the smallest distance from the four corners of the number to the line CD
    const near = Math.min(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => Math.abs((d[0] - c[0]) * (t.y + (y * t.h) / 2 - c[1]) - (d[1] - c[1]) * (t.x + (x * t.w) / 2 - c[0])) / Math.hypot(d[0] - c[0], d[1] - c[1])));
    if (ok(f)) { inside++; assert.ok(near >= 4 - 1e-9, `shift ${s}: ${near}`); }
  }
  assert.ok(inside > 10);
  assert.equal(ok(para(14, 8, 7), { gap: 60 }), false); assert.equal(ok(para(14, 8, 7), { px: 500 }), false);
});
test('a height without a number, and one that falls outside the shape, are not', () => {
  const f = para(14, 8, 7); assert.equal(ok({ ...f, sides: [] }), false); assert.equal(ok(para(6, 5, 12)), false);
});
test('a height that comes later: its line, both parts of the side and its mark; the page has the style; the layout is the same', () => {
  assert.deepEqual(offHeight('D', '_H', 'BC'), { 's:D_H': 'later', 's:B_H': 'later', 's:C_H': 'later', 'a:h:_H': 'later' });
  assert.equal(offHeight('A', '_K', 'CD', 'a:x')['a:x'], 'later');
  const css = readFileSync(new URL('../../styles/qt-geo-kit.css', import.meta.url), 'utf8'); assert.match(css, /:is\(\.gk-ln, \.gk-square\)\.is-later \{ display: none; \}/);
  const { L } = num(para(14, 8, 7)); assert.ok(L.lines.some((l) => l.id === 's:D_H') && L.marks.squares.some((q) => q.id === 'a:h:_H'), 'the ids are the ids of the drawing');
});
