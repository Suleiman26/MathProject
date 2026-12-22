// node --test src/components/geo/geodrag.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dragCheck, keyOfDrag, placesOf, samePlace, shiftL, stepTo, moveOf, upright, wayOf } from './geodrag-core.js';
import { dragOk, places, blindDrag } from './geodrag-testkit.mjs';
import { SAMPLES } from './geodrag-samples.js';
import { layout, toMath, toScreen } from './geo-core.js';
import { constrain, keyMove } from './interact-core.js';

const line = { kind: 'path', pts: [[0, 0], [12, 0]], step: 0.5 };
test('"בדיקה": nothing moved = a yellow note, also when the point came back; none; own notes; a text per place', () => {
  const o = { start: { D: [9, 0] }, still: 'קודם', check: ({ D }) => D[0] === 6, msg: ({ D }) => `at ${D[0]}` };
  assert.deepEqual(dragCheck({ at: { D: [9, 0] } }, o), { empty: true, note: 'קודם' });
  assert.deepEqual(dragCheck({ at: { D: [6, 0] } }, o), { ok: true });
  assert.deepEqual(dragCheck({ at: { D: [5, 0] } }, o), { ok: false, msg: 'at 5' });
  assert.deepEqual(dragCheck({ at: { D: [9, 0] }, none: true }, { ...o, noneMsg: 'יש' }), { ok: false, msg: 'יש' });
  assert.deepEqual(dragCheck({ at: { D: [9, 0] }, none: true }, { ...o, noneRight: true }), { ok: true });
  assert.deepEqual(dragCheck({ at: { D: [5, 0] } }, { ...o, check: () => ({ empty: true, note: 'אין משולש' }) }), { empty: true, note: 'אין משולש' });
});
test('the same place is the same try, whatever the floats say', () => {
  assert.equal(keyOfDrag({ at: { D: [0.1 + 0.2, -0] } }), keyOfDrag({ at: { D: [0.3, 0] } }));
  assert.notEqual(keyOfDrag({ at: { D: [1, 0] } }), keyOfDrag({ at: { D: [1, 0] }, none: true }));
  assert.ok(samePlace({ C: [1, 2], D: [3, 4] }, { D: [3, 4], C: [1, 2] }));
});
test('places: every step of a path, a line, a lattice and a circle, each one where the point can really stand', () => {
  assert.equal(placesOf(line).length, 25);
  assert.equal(placesOf({ kind: 'line', a: [1, 0], b: [11, 0], step: 1 }).length, 11);
  assert.equal(placesOf({ kind: 'lattice', box: [[0, 0], [9, 6]] }).length, 70);
  assert.equal(placesOf({ kind: 'circle', c: [0, 0], r: 5, stepDeg: 10 }).length, 36);
  const bent = { kind: 'path', pts: [[0, 0], [3, 4], [9, 4]], step: 1 };
  assert.equal(placesOf(bent).length, 12);
  for (const c of [line, bent, { kind: 'lattice', box: [[0, 0], [9, 6]] }, { kind: 'circle', c: [0, 0], r: 5, stepDeg: 10 }]) for (const q of placesOf(c)) assert.ok(samePlace({ q }, { q: constrain(q, c).p }), `${q}`);
  assert.throws(() => placesOf({ kind: 'free', box: [[0, 0], [1, 1]] }));
});
test('‹ › and the arrows walk over every place and stop at the ends; a refused place is jumped over', () => {
  let p = [0, 0], n = 1; for (let q = stepTo(p, line, 1); q; q = stepTo(p, line, 1)) { p = q; n++; }
  assert.equal(n, 25); assert.deepEqual(p, [12, 0]);
  assert.equal(stepTo([0, 0], line, -1), null);
  assert.deepEqual(stepTo([4, 0], line, 1, (q) => q[0] !== 4.5), [5, 0]);
  assert.deepEqual(keyMove([2, 0], line, 'ArrowLeft'), [1.5, 0]);
});
test('an upright way: up and down, whichever end it starts from; a slanted one that is more flat than steep keeps right and left', () => {
  for (const pts of [[[0, 1], [0, 8]], [[0, 8], [0, 1]], [[0, 0], [2, 7]], [[2, 7], [0, 0]]]) for (const c of [{ kind: 'path', pts, step: 1 }, { kind: 'line', a: pts[0], b: pts[1], step: 1 }]) {
    const p = constrain([1, 4], c).p; assert.ok(upright(c)); assert.ok(stepTo(p, c, 1)[1] > p[1]); assert.ok(stepTo(p, c, -1)[1] < p[1]);
  }
  for (const pts of [[[0, 0], [7, 4]], [[7, 4], [0, 0]]]) { const c = { kind: 'path', pts, step: 1 }, p = constrain([3, 2], c).p; assert.ok(!upright(c)); assert.ok(stepTo(p, c, 1)[0] > p[0]); assert.ok(stepTo(p, c, -1)[0] < p[0]); }
  assert.deepEqual(wayOf({ kind: 'circle', c: [0, 0], r: 5 }), [1, 0]);
});
test('a handle that hangs from its point: a finger on the handle means the point, wherever in the handle it was taken', () => {
  const [, s] = SAMPLES.path, L = layout(s.fig, { H: s.h, pad: s.pad }), P = toScreen(L, [7, 0]);
  for (const off of [[0, 0], [14, -9], [-20, 5]]) {
    const M = shiftL(L, [0 + off[0], 30 + off[1]]), m = toMath(M, [P[0] + off[0], P[1] + 30 + off[1]]);
    assert.ok(Math.hypot(m[0] - 7, m[1]) < 1e-9);
  }
  assert.equal(L.fit.oy, layout(s.fig, { H: s.h, pad: s.pad }).fit.oy);
  assert.deepEqual(moveOf({ C: line }, 'C'), line); assert.deepEqual(moveOf(line, 'D'), line);
});
test('the samples keep every rule, in every place', () => { for (const [k, [, s]] of Object.entries(SAMPLES)) assert.deepEqual(dragOk(s), [], k); });
test('dragOk finds what is wrong', () => {
  const [, p] = SAMPLES.path, has = (over, re) => assert.ok(dragOk({ ...p, ...over }).some((x) => re.test(x)), `${re}: ${dragOk({ ...p, ...over })}`);
  has({ start: { D: [6, 0] } }, /already right/); has({ answer: { D: [7, 0] } }, /not right/); has({ answer: { D: [6.2, 0] }, check: ({ D }) => D[0] === 6.2 }, /cannot reach/);
  has({ answer: undefined }, /no answer/); has({ msg: () => '' }, /no text/); has({ move: { ...p.move, step: 0.25 } }, /apart/); has({ grip: { D: [0, 90] } }, /leaves/);
  has({ fig: ({ D }) => ({ ...p.fig, points: { ...p.fig.points, E: [D[0], -8] } }) }, /rescales|moves/);
  has({ none: { text: 'אין', right: true } }, /but a place passes/);
  // what draw paints: a line from the point to a corner is clear, one that runs up to a letter is found
  const to = (q) => (L, { D }) => [[toScreen(L, D), toScreen(L, q)]];
  assert.deepEqual(dragOk({ ...p, lines: to([5, 9]) }), []); has({ lines: to([5, 9.8]) }, /letter "A" on a drawn line/);
  const [, r] = SAMPLES.rounds; assert.ok(dragOk({ ...r, lines: (L, at, { ends }) => ends.map((e) => [toScreen(L, e.at.D), toScreen(L, [5, 9.8])]) }).every((x) => x.startsWith('2. ') && /drawn line/.test(x)));
});
test('blind rates count the place, not the look', () => {
  const [, p] = SAMPLES.path; assert.equal(places(p).right.length, 1);
  assert.deepEqual({ ...blindDrag([1, 2], () => p), any: 0 }, { still: 0, first: 0, middle: 1, last: 0, any: 0 });
  assert.equal(places(SAMPLES.none[1]).right.length, 0); assert.ok(places(SAMPLES.lattice[1]).right.length >= 3);
});
