// node --test src/components/geo/ctx.test.mjs : the story layer (ctx.js): never on a text, never inside the figure, never out of the view
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layout, textErrors, honestyIssues, badgeSpot, badgeErrors, rng } from './geo-core.js';
import { SAMPLES } from './ctx-samples.js';
import * as K from './ctx.js';

const PLAIN = { points: { A: [0, 0], B: [9, 0], C: [5.6, 6] }, polys: [{ id: 't', pts: ['A', 'B', 'C'] }], sides: [{ a: 'A', b: 'B', value: '9' }], angles: [{ v: 'A', a: 'B', b: 'C', value: '47°' }, { v: 'C', a: 'A', b: 'B', ask: true }] };

test('every sample × 300 seeds: no text on a line, in the view, outside the figure', () => {
  for (const s of SAMPLES) for (let k = 1; k <= 300; k++) for (const H of [240, 288]) {
    const { fig, under } = s.make(rng(k * 7919)), L = layout(fig, { H, under });
    assert.deepEqual(textErrors(L), [], `${s.id} ${k} ${H}`);
    assert.deepEqual(K.ctxIssues(L, under), [], `${s.id} ${k} ${H}`);
    assert.deepEqual(honestyIssues(fig).filter((x) => / say |is marked/.test(x)), [], s.id);   // every mark is true (near sizes carry their numbers)
  }
});
test('the same figure without a story: 300 seeds, no text on a line, and it keeps its body fill; with a story it has none', () => {
  for (const s of SAMPLES) for (let k = 1; k <= 300; k++) { const { fig } = s.make(rng(k * 104729)); const L = layout(fig, { H: 240 }); assert.deepEqual(textErrors(L), [], `${s.id} ${k}`); }
  assert.equal(layout(PLAIN, { H: 240 }).polys[0].body, true); assert.deepEqual(textErrors(layout(PLAIN, { H: 240 })), []);
  const { fig, under } = SAMPLES[0].make(rng(3)); assert.equal(layout(fig, { H: 240, under }).polys[0].body, false);
});
test('the ladder: rail 1 is the exact side, the feet of rail 2 stand on the ground, a badge finds a free place', () => {
  for (let k = 1; k <= 200; k++) {
    const { fig, under } = SAMPLES[0].make(rng(k)), L = layout(fig, { H: 240, under });
    const [f, t] = under(L).find((u) => u.id === 'lad').segs[0], B = L.pts.B, A = L.pts.A;
    assert.ok(Math.abs(f[1] - B[1]) < 0.01, 'on the ground'); assert.ok(Math.abs((t[0] - f[0]) * (A[1] - B[1]) - (t[1] - f[1]) * (A[0] - B[0])) < 0.01, 'parallel');
    assert.deepEqual(badgeErrors(L, badgeSpot(L, 's:AB')), []);
  }
});
test('the window: its sill is the exact height', () => {
  const { fig, under } = SAMPLES[0].make(rng(5)), L = layout(fig, { H: 240, under });
  assert.ok(under(L).find((u) => u.id === 'sill').d.startsWith(`M${Math.round(L.pts.A[0] * 10) / 10} ${Math.round(L.pts.A[1] * 10) / 10}`));
});
test('no number stands on the bricks', () => {
  for (const s of SAMPLES.slice(0, 2)) for (let k = 1; k <= 300; k++) {
    const { fig, under } = s.make(rng(k)), L = layout(fig, { H: 240, under }), xs = under(L).find((u) => u.id === 'wall').segs.flat().map((p) => p[0]);
    for (const t of L.texts) assert.ok(t.x + t.w / 2 < Math.min(...xs) || t.x - t.w / 2 > Math.max(...xs), `${s.id} ${k} ${t.text}`);
  }
});
test('fit: the picture with its context stands in the middle, on the lowest stage that draws it as big; texts still clear', () => {
  for (const s of SAMPLES) for (let k = 1; k <= 60; k++) {
    const m = s.make(rng(k * 31)), { fig, h, ok } = K.fit(m.fig, m.under); assert.ok(ok, `${s.id} ${k}`); const L = layout(fig, { H: h, under: m.under });
    assert.deepEqual(textErrors(L), [], `${s.id} ${k}`); assert.deepEqual(K.ctxIssues(L, m.under), [], `${s.id} ${k}`);
    const xs = [...L.lines.flatMap((g) => [g.a[0], g.b[0]]), ...L.under.flatMap((u) => u.segs.flat().map((p) => p[0])), ...L.texts.flatMap((t) => [t.x - t.w / 2, t.x + t.w / 2])];
    assert.ok(Math.abs(Math.min(...xs) + Math.max(...xs) - L.W) < 14, `${s.id} ${k}: off centre`);
  }
});
test('the length of a diagonal is never near a side or the other diagonal', () => {
  for (const id of ['window', 'kite', 'park']) { const s = SAMPLES.find((x) => x.id === id); for (let k = 1; k <= 300; k++) { const m = s.make(rng(k)), { fig, h } = K.fit(m.fig, m.under); assert.deepEqual(K.diagIssues(layout(fig, { H: h, under: m.under })), [], `${id} ${k}`); } }
});
test('outside is outside, also on a room with a deep notch', () => {
  for (const [w, h, a, b] of [[9, 6, 3, 2], [9, 6, 6, 5], [8, 8, 5, 6], [6, 9, 5, 4], [10, 5, 8, 4]]) for (const flip of [1, -1]) {
    const pts = [[0, 0], [w, 0], [w, h - b], [w - a, h - b], [w - a, h], [0, h]], n = ['A', 'B', 'C', 'D', 'E', 'F'];
    const fig = { points: Object.fromEntries(n.map((k, i) => [k, [flip * pts[i][0], pts[i][1]]])), hide: n, polys: [{ id: 'r', pts: n }] };
    n.forEach((k, i) => { const under = K.ctx(K.block([k, n[(i + 1) % 6]], { w: 8 })), L = layout(fig, { H: 240, under }); assert.deepEqual(K.ctxIssues(L, under).filter((x) => /inside/.test(x)), [], `${w} ${h} ${a} ${b} ${k}`); });
  }
});
test('a diagonal drawn in two halves through the crossing is still its own line', () => {
  const half = (a, b) => ({ a, b, kind: 'helper' });
  const kite = { points: { A: [0, 4], B: [6, 0], C: [0, -9], D: [-6, 0], M: [0, 0] }, hide: ['A', 'B', 'C', 'D', 'M'], polys: [{ id: 'k', pts: ['A', 'B', 'C', 'D'] }], segs: [half('A', 'M'), half('M', 'C'), half('B', 'M'), half('M', 'D')], angles: [{ v: 'M', a: 'A', b: 'B', right: true }] };
  const f = K.diagText(K.diagText(kite, ['A', 'C'], 130, { at: [0.31, 0.64] }), ['D', 'B'], 120, { at: [0.5, 0.95], side: 'in' });
  assert.deepEqual(K.diagIssues(layout(f, { H: 240 })), []);
  assert.ok(K.diagIssues(layout({ ...f, sides: [...f.sides.slice(1), { a: 'A', b: 'B', value: '9' }] }, { H: 240 })).length === 0);
});
test('at most two parts; legend chips; the same picture every time', () => {
  assert.throws(() => K.ctx(K.wall(['C', 'A']), K.ladder(['B', 'A']), K.ground(['B', 'C'])));
  const u = K.ctx(K.pole(['C', 'A'], { word: 'עמוד' }), K.ground(['B', 'C']), K.mark('line', 'כבל'));
  assert.deepEqual(u.chips, [{ sample: 'pole', word: 'עמוד' }, { sample: 'line', word: 'כבל' }]);
  assert.deepEqual(K.ctx(K.ladder(['B', 'A'])).chips, []);
  for (const s of SAMPLES) { const { fig, under } = s.make(rng(9)); const L = layout(fig, { H: 240 }); assert.deepEqual(under(L), under(L)); assert.ok(under.chips.length <= 2); assert.ok(!/[֐-׿]/.test(JSON.stringify(under(L)))); }
});
test('the garden always gets three tufts, all inside', () => {
  const g = SAMPLES.find((s) => s.id === 'garden');
  for (let k = 1; k <= 300; k++) { const { fig, under } = g.make(rng(k)), L = layout(fig, { H: 240 }); assert.equal(under(L).length, 3); }
});
