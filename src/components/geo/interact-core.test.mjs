// node --test src/components/geo/*.test.mjs
// The geometry kit's interaction logic (K0b): constraints and snapping, keys, live values that never lie (whole
// angles summing to 180 that say 90 only for a true right angle), the ONE text placer over random drag paths of every
// live figure (0 collisions, honesty kept at every step), hit testing (every target reachable alone, a 44px band,
// the "איזה?" chooser near a corner), number-line labels, bins, pieces (turn / flip / snap), the fold, the fork rule.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { layout, textErrors, honestyIssues, rng, STAGE_H, toScreen, toMath, interiorAngles, sqLen, shoelace2, transformPt } from './geo-core.js';
import {
  constrain, dragTo, keyStep, keyMove, liveAngles, liveTicks, latLen, hitParts, tapMeaning, clearSpot, quantize, nudge, numLine, nlRows,
  binsMove, binsCheck, poseApply, fitSlot, dropPiece, foldAmount, HIT_R, HANDLE_KEYS,
} from './interact-core.js';
import { LAT, latOk, latFig, ISO_D, isoDFig, isoDRead, FOLD, foldFig, APEX, apexFig, APEX_SHOWN } from './live-samples.js';

const close = (p, q, e = 1e-9) => Math.abs(p[0] - q[0]) < e && Math.abs(p[1] - q[1]) < e;
const PAD = 30;

test('constraints: lattice rounds into its box, line steps in length units, circle, path', () => {
  const lat = { kind: 'lattice', box: [[0, 0], [9, 6]] };
  assert.deepEqual(constrain([3.4, 5.6], lat).p, [3, 6]);
  assert.deepEqual(constrain([-2, 9], lat).p, [0, 6]);
  const ln = { kind: 'line', a: [0, 0], b: [14, 0], step: 0.5 };
  assert.deepEqual(constrain([6.7, 3], ln).p, [6.5, 0]);
  assert.deepEqual(constrain([20, 0], ln).p, [14, 0]);
  const c = constrain([3, 3], { kind: 'circle', c: [0, 0], r: 2, stepDeg: 15 });
  assert.ok(close(c.p, [Math.SQRT2, Math.SQRT2], 1e-9));
  const pa = constrain([2.2, 1], { kind: 'path', pts: [[0, 0], [2, 0], [2, 2]], step: 0.5 });
  assert.ok(close(pa.p, [2, 1]));
});

test('magnets snap neutrally within the radius; a refused spot keeps the last good one', () => {
  const c = { kind: 'line', a: [0, 0], b: [10, 0] };
  const r = dragTo([5.3, 1], c, { magnets: [{ id: 'm', p: [5, 0] }], snapR: 0.5 });
  assert.deepEqual(r.p, [5, 0]); assert.equal(r.snapped, 'm');
  const far = dragTo([6, 1], c, { magnets: [{ id: 'm', p: [5, 0] }], snapR: 0.5 });
  assert.equal(far.snapped, null);
  const no = dragTo([6, 1], c, { accept: () => false, last: [1, 0] });
  assert.deepEqual(no.p, [1, 0]); assert.equal(no.refused, true);
});

test('keys: arrows one step along the constraint, PageUp 5, Home / End the ends; a refused spot is skipped', () => {
  const ln = ISO_D.line;
  assert.deepEqual(keyStep([5, 0], ln, 'ArrowRight'), [5.5, 0]);
  assert.deepEqual(keyStep([5, 0], ln, 'ArrowLeft'), [4.5, 0]);
  assert.deepEqual(keyStep([5, 0], ln, 'PageUp'), [7.5, 0]);
  assert.deepEqual(keyStep([5, 0], ln, 'Home'), [0.5, 0]);
  assert.deepEqual(keyStep([5, 0], ln, 'End'), [13.5, 0]);
  const lat = { kind: 'lattice', box: LAT.box };
  assert.deepEqual(keyStep([3, 5], lat, 'ArrowUp'), [3, 6]);
  assert.deepEqual(keyStep([3, 6], lat, 'ArrowUp'), [3, 6]);
  assert.deepEqual(keyMove([3, 4], lat, 'ArrowRight', { accept: (p) => p[0] !== 4 }), [5, 4]);
  assert.equal(keyMove([9, 4], lat, 'ArrowRight'), null);
  for (const k of HANDLE_KEYS) assert.notEqual(keyStep([4, 3], lat, k), undefined);
});

test('live angles: whole, sum to 180 / 360, within 1° of the truth, say 90 only for a true right angle (5000 shapes)', () => {
  const R = rng(42);
  for (let i = 0; i < 5000; i++) {
    const n = i % 2 ? 3 : 4;
    const P = Array.from({ length: n }, () => [R.int(0, 12), R.int(0, 9)]);
    if (Math.abs(shoelace2(P)) < 2) continue;
    const sum = interiorAngles(P).reduce((t, d) => t + d, 0);
    if (Math.abs(sum - 180 * (n - 2)) > 1e-6 || interiorAngles(P).some((d) => d < 1 || d > 359)) continue;   // a crossed quadrilateral is not a polygon
    const { deg, right, raw } = liveAngles(P);
    assert.equal(deg.reduce((s, v) => s + v, 0), 180 * (n - 2));
    deg.forEach((d, k) => {
      assert.ok(Number.isInteger(d));
      assert.ok(Math.abs(d - raw[k]) < 1 + 1e-9, `${d} vs ${raw[k]}`);
      assert.equal(d === 90, right[k], `shown ${d}, right ${right[k]} (${raw[k]})`);
    });
  }
});

test('live ticks: only exactly equal sides (squared whole lengths); lattice lengths print 2 decimals', () => {
  const t = liveTicks(['A', 'B', 'C'], { A: [0, 0], B: [4, 0], C: [2, 3] });
  assert.deepEqual(t.map((x) => x.a + x.b + x.ticks).sort(), ['BC1', 'CA1']);
  assert.deepEqual(liveTicks(['A', 'B', 'C'], { A: [0, 0], B: [5, 0], C: [1, 5] }), []);   // √26 vs 5: not equal
  assert.equal(latLen(25), '5'); assert.equal(latLen(26), '5.10');
});

function walk(R, steps, start, c, accept) {
  const out = [start];
  let p = start;
  for (let i = 0; i < steps; i++) {
    const raw = [p[0] + (R() - 0.5) * 4, p[1] + (R() - 0.5) * 4];
    const r = dragTo(raw, c, { accept, last: p });
    p = r.p;
    out.push(p);
  }
  return out;
}

test('placer over drag paths: the lattice triangle, every vertex, 90 random paths × 30 steps × 3 heights', () => {
  const R = rng(7);
  const lat = { kind: 'lattice', box: LAT.box };
  const origin = Object.fromEntries(STAGE_H.map((H) => [H, toScreen(layout(latFig(LAT.start).fig, { H, pad: PAD }), [0, 0])]));
  for (let k = 0; k < 90; k++) {
    const v = 'ABC'[k % 3];
    const P = { ...LAT.start };
    const path = walk(R, 30, P[v], lat, (q) => latOk({ ...P, [v]: q }));
    for (const q of path) {
      P[v] = q;
      assert.ok(latOk(P), 'the walk only visits allowed spots');
      const { fig, angles, sides } = latFig(P);
      assert.equal(angles.deg.reduce((s, d) => s + d, 0), 180);
      const shown = [...sides.map((s) => s.a + s.b), 'A', 'B', 'C'];
      assert.deepEqual(honestyIssues(fig, { shown }), [], `${JSON.stringify(P)}`);
      for (const H of STAGE_H) {
        const L = layout(fig, { H, pad: PAD });
        assert.deepEqual(L.errors, [], `${JSON.stringify(P)} H ${H}`);
        // the fixed frame: the drawing never rescales while a vertex moves
        assert.ok(close(toScreen(L, [0, 0]), origin[H], 1e-9));
        assert.ok(close(toMath(L, toScreen(L, q)), q, 1e-9));
      }
    }
  }
});

test('placer over drag paths: D along BC (every 0.5 step, both ways), honest at every step, readout halves sum to 14', () => {
  for (let dx = 0.5; dx <= 13.5; dx += 0.5) {
    const fig = isoDFig(dx);
    assert.deepEqual(honestyIssues(fig, { shown: ['AB', 'AC', 'BC'] }), [], `dx ${dx}`);
    for (const H of STAGE_H) assert.deepEqual(layout(fig, { H, pad: PAD }).errors, [], `dx ${dx} H ${H}`);
    const r = isoDRead(dx);
    assert.equal(Number(r.BD) + Number(r.DC), 14);
    assert.equal(r.same, Math.abs(Number(r.BAD) - Number(r.DAC)) < 0.05);
  }
  assert.equal(isoDFig(5).angles.length, 1, 'the right-angle mark exactly at the foot');
  assert.equal(isoDFig(5.5).angles.length, 0);
  // the magnets catch the three special points from 12px away (at the sheet's scale)
  const L = layout(isoDFig(7), { H: 240, pad: PAD });
  for (const m of ISO_D.magnets) {
    const near = toMath(L, [toScreen(L, m.p)[0] + 3, toScreen(L, m.p)[1] + 9]);   // magnets 7.5px apart: the nearest wins
    assert.equal(dragTo(near, ISO_D.line, { magnets: ISO_D.magnets, snapR: 12 / L.fit.s }).snapped, m.id);
  }
});

test('the fold follows the finger: the moving corner is the true image of B, labels clear at every step', () => {
  assert.equal(foldAmount(0), 0); assert.equal(foldAmount(1), 1); assert.ok(Math.abs(foldAmount(0.5) - 0.5) < 1e-12);
  const T = { kind: 'reflect', a: FOLD.P.A, b: FOLD.P.M };
  for (let u = 0; u <= 1 + 1e-9; u += 0.025) {
    const bx = FOLD.from[0] + u * (FOLD.to[0] - FOLD.from[0]);
    assert.ok(close(transformPt(FOLD.from, T, foldAmount(u)), [bx, 0], 1e-9), `u ${u}`);
    const fig = foldFig(Math.round(bx * 1000) / 1000);
    assert.deepEqual(honestyIssues(fig), [], `u ${u}`);
    for (const H of STAGE_H) assert.deepEqual(layout(fig, { H, pad: PAD }).errors, [], `u ${u} H ${H}`);
  }
});

test('placer over slider positions: the isosceles apex, every 2° from 30 to 140 (an angle under ~20° has no room inside for its value: the K0a placer limit), honest at each', () => {
  for (let a = APEX.min; a <= APEX.max; a += APEX.step) {
    const fig = apexFig(a);
    assert.deepEqual(honestyIssues(fig, { shown: APEX_SHOWN }), [], `apex ${a}`);
    for (const H of STAGE_H) assert.deepEqual(layout(fig, { H, pad: PAD }).errors, [], `apex ${a} H ${H}`);
  }
});

test('taps: every target has a spot where a tap means it alone; a side answers 21px off its middle (44px band)', () => {
  for (const s of [1, 2, 3, 4, 5]) {
    const P = { A: [1 + (s % 3), 1], B: [8, 1 + (s % 2)], C: [3 + (s % 4), 5] };
    if (!latOk(P)) continue;
    const L = layout(latFig(P).fig, { H: 240, pad: PAD });
    const targets = ['s:AB', 's:BC', 's:AC', 'a:A', 'a:B', 'a:C', 'p:A', 'p:B', 'p:C'].filter((id) => !id.startsWith('a:') || L.angles.find((a) => a.id === id));
    const all = [...targets, 't'];
    for (const id of targets) assert.ok(clearSpot(L, id, all), `${id} reachable alone (seed ${s})`);
    for (const ln of L.lines) {
      const m = [(ln.a[0] + ln.b[0]) / 2, (ln.a[1] + ln.b[1]) / 2], d = [ln.b[0] - ln.a[0], ln.b[1] - ln.a[1]], n = Math.hypot(...d);
      const off = [-d[1] / n * (HIT_R - 1), d[0] / n * (HIT_R - 1)];
      for (const q of [[m[0] + off[0], m[1] + off[1]], [m[0] - off[0], m[1] - off[1]]]) assert.ok(hitParts(L, q, [ln.id]).some((x) => x.id === ln.id));
    }
    // at a corner a tap could mean the point or its two sides: the chooser, never a guess
    const m = tapMeaning(L, L.pts.A, ['p:A', 's:AB', 's:AC']);
    assert.ok(m.pick === 'p:A' || (m.choose && m.choose.includes('p:A')));
    const mm = tapMeaning(L, [L.pts.A[0] + 0.5, L.pts.A[1] + 0.5], ['s:AB', 's:AC']);
    assert.ok(mm.choose && mm.choose.length === 2, 'two sides meeting at a corner → "איזה?"');
    // inside the polygon, far from everything: the region
    const c = [(L.pts.A[0] + L.pts.B[0] + L.pts.C[0]) / 3, (L.pts.A[1] + L.pts.B[1] + L.pts.C[1]) / 3];
    assert.equal(tapMeaning(L, c, ['t']).pick, 't');
  }
  const L = layout(isoDFig(5), { H: 240, pad: PAD });
  const tt = ['t:s:AB', 't:s:AC'];
  for (const id of tt) assert.ok(clearSpot(L, id, tt), `number ${id} tappable`);
  const R = rng(3);
  for (let i = 0; i < 2000; i++) { const m = tapMeaning(L, [R() * 288, R() * 240], ['s:AB', 's:BC', 's:AC', 's:AD', 'p:A', 'p:D', 'aD', 't']); if (m.choose) assert.ok(m.choose.length >= 2 && m.choose.length <= 4); }
});

test('slider: quantize to the step inside the range (decimals stay clean)', () => {
  assert.equal(quantize(3.26, { min: 0, max: 10, step: 0.5 }), 3.5);
  assert.equal(quantize(-4, { min: 0, max: 10, step: 1 }), 0);
  assert.equal(quantize(0.1 + 0.2, { min: 0, max: 1, step: 0.1 }), 0.3);
  assert.equal(nudge(9.5, 1, { min: 0, max: 10, step: 0.5 }), 10);
  assert.equal(nudge(10, 1, { min: 0, max: 10, step: 0.5 }), 10);
});

test('number line: numbers never touch (6px air) and stay on the 288 stage; letters of near points take two rows', () => {
  const cases = [[0, 10, 1, 1], [0, 20, 1, 1], [0, 100, 1, 10], [0, 30, 0.5, 1], [-10, 10, 1, 1], [0, 1000, 10, 50], [0, 24, 1, 1], [0, 16, 0.5, 2]];
  for (const [min, max, step, label] of cases) {
    const nl = numLine({ min, max, step, label });
    const lab = nl.ticks.filter((t) => t.text);
    assert.ok(lab.length >= 2, `${min}..${max}`);
    assert.equal(lab[0].v, min);
    for (const t of lab) assert.ok(t.x - (String(t.v).length * 8.4 + 2) / 2 >= 0 && t.x + (String(t.v).length * 8.4 + 2) / 2 <= 288);
    for (let i = 1; i < lab.length; i++) assert.ok(lab[i].x - lab[i - 1].x >= (String(lab[i].v).length + String(lab[i - 1].v).length) * 4.2 + 2 + 6 - 1e-9, `${min}..${max} labels touch`);
  }
  const nl = numLine({ min: 0, max: 16, step: 0.5, label: 2 });
  for (let v = 0; v <= 16; v += 0.5) {
    const items = [{ x: nl.toX(3), w: 12 }, { x: nl.toX(13), w: 12 }, { x: nl.toX(v), w: 14 }];
    const rows = nlRows(items);
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (rows[i] === rows[j]) assert.ok(Math.abs(items[i].x - items[j].x) >= (items[i].w + items[j].w) / 2 + 4 - 1e-9, `v ${v}`);
  }
});

test('bins: a full bin gives its card back; the check names every card', () => {
  const bins = [{ id: 'x', cap: 1 }, { id: 'y' }];
  let p = { a: null, b: null, c: null };
  p = binsMove(p, 'a', 'x', bins);
  p = binsMove(p, 'b', 'x', bins);
  assert.deepEqual(p, { a: null, b: 'x', c: null });
  p = binsMove(p, 'c', 'y', bins);
  const r = binsCheck(p, { a: 'y', b: 'x', c: 'x' });
  assert.deepEqual(r.per, { a: 'empty', b: 'ok', c: 'bad' });
  assert.equal(r.ok, false); assert.equal(r.done, false);
  assert.equal(binsCheck({ a: 'y', b: 'x' }, { a: 'y', b: 'x' }).ok, true);
});

test('pieces: turn 360 and flip twice change nothing; a piece snaps only when its corners ARE the slot (≤ tol)', () => {
  const tri = [[0, 0], [2, 0], [0, 3]];
  assert.ok(poseApply(tri, { turn: 360 }).every((p, i) => close(p, tri[i], 1e-9)));
  assert.ok(poseApply(poseApply(tri, { flip: true }), { flip: true }).every((p, i) => close(p, tri[i], 1e-9)));
  // qd-4-2-d: the triangle cut at the height moves along the base to close the rectangle
  const slot = { id: 'r', pts: [[6, 0], [8, 0], [8, 3]] };
  const cut = [[0, 0], [2, 0], [2, 3]];
  assert.equal(fitSlot(poseApply(cut, { d: [6, 0] }), [slot], 0.1).slot, 'r');
  assert.equal(fitSlot(poseApply(cut, { d: [5.6, 0.2] }), [slot], 0.5).slot, 'r');
  assert.equal(fitSlot(poseApply(cut, { d: [5, 0] }), [slot], 0.5), null, 'too far: no magnet');
  assert.equal(fitSlot(poseApply(cut, { d: [6, 0], turn: 90 }), [slot], 0.5), null, 'turned: does not fit');
  assert.equal(fitSlot(poseApply(cut, { d: [6, 0], flip: true }), [slot], 0.5), null, 'flipped: does not fit');
  const sq = [[0, 0], [2, 0], [2, 2], [0, 2]];
  assert.equal(fitSlot(poseApply(sq, { d: [3, 0], turn: 90 }), [{ id: 's', pts: [[3, 0], [5, 0], [5, 2], [3, 2]] }], 0.1).slot, 's', 'a square fits turned');
  const dr = dropPiece({ pts: cut }, { d: [5.8, 0.1], turn: 0 }, [slot], 0.5);
  assert.equal(dr.slot, 'r'); assert.ok(close(dr.pose.d, [6, 0], 1e-9));
});

test('fork rule: no K0b file imports the hidden proofs section; the live figures use the kit only', () => {
  for (const f of readdirSync(new URL('.', import.meta.url))) {
    if (!/\.(m?js|jsx)$/.test(f)) continue;
    assert.ok(!/(from|import\()\s*['"][^'"]*topics\/proofs\//.test(readFileSync(new URL(f, import.meta.url), 'utf8')), f);
  }
});
