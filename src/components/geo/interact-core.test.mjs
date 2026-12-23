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
  binsMove, binsCheck, binsTap, binsTrail, binsBack, poseApply, fitSlot, dropPiece, foldAmount, HIT_R, HANDLE_KEYS,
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

test('placer over slider positions: the isosceles apex, every 1° from 30 to 128 (a narrow angle has no room inside for a value like 25.5°: the K0a placer limit), honest at each', () => {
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

test('bins auto: a full hand puts its card into the box of the tapped card, an empty hand takes the card', () => {
  const p = { a: 'x', b: 'y', c: null, d: null };
  assert.deepEqual(binsTap(p, 'a', 'c', false), { put: 'x' }, 'the next card waits in the hand: the placed card is its box');
  assert.deepEqual(binsTap(p, 'a', 'd', true), { put: 'x' }, 'the same for a card taken by hand');
  assert.deepEqual(binsTap(p, 'd', 'c', false), { take: 'd' }, 'another card in the tray');
  assert.deepEqual(binsTap(p, 'c', 'c', false), { take: 'c' });
  assert.deepEqual(binsTap(p, 'c', 'c', true), { down: true });
  assert.deepEqual(binsTap(p, 'a', null), { take: 'a' }, 'Esc: nothing in the hand');
  const full = { a: 'x', b: 'y', c: 'x' };                             // the tray is empty
  assert.deepEqual(binsTap(full, 'a', null), { take: 'a' });
  assert.deepEqual(binsTap(full, 'b', 'a', true), { put: 'y' });
  assert.deepEqual(binsTap(full, 'c', 'a', true), { put: 'x' }, 'a card of its own box: back in there');
  assert.deepEqual(binsMove(full, 'a', 'x'), full);
  assert.deepEqual(binsTap(full, 'a', 'a', true), { down: true });
});

test('bins auto, places for one card: a tap on the card in a full place swaps, "back" restores both', () => {
  const bins = [{ id: '1', cap: 1 }, { id: '2', cap: 1 }, { id: '3', cap: 1 }], p0 = { a: null, b: null, c: null };
  const p1 = binsMove(p0, 'a', '1', bins); let t = binsTrail([], p0, p1, 'a');
  const { put } = binsTap(p1, 'a', 'b', false), p2 = binsMove(p1, 'b', put, bins);
  assert.deepEqual(p2, { a: null, b: '1', c: null }); t = binsTrail(t, p1, p2, 'b');
  assert.equal(binsBack(t, p2).before, p1); assert.equal(binsBack(t.slice(0, -1), p1).before, p0);
  const all = { a: '2', b: '1', c: '3' }, sw = binsMove(all, 'a', binsTap(all, 'b', 'a', true).put, bins);
  assert.deepEqual(sw, { a: '1', b: '2', c: '3' }, 'tray empty: the two cards change places');
});

test('bins auto, the way back: only while cards wait, never past a change from outside', () => {
  const p0 = { a: null, b: null, c: null }, p1 = binsMove(p0, 'a', 'x'), p2 = binsMove(p1, 'b', 'x'), p3 = binsMove(p2, 'c', 'y');
  let t = binsTrail([], p0, p1, 'a'); t = binsTrail(t, p1, p2, 'b');
  assert.equal(t.length, 2); assert.equal(binsBack(t, p2).card, 'b');
  assert.equal(binsBack(t, { ...p2 }), null, 'the places came from elsewhere (a new question, the answer)');
  assert.equal(binsTrail(t, p2, binsMove(p2, 'b', 'x'), 'b'), t, 'dropped where it was: not a move');
  assert.deepEqual(binsTrail(t, p2, p3, 'c'), [], 'the tray is empty');
  assert.deepEqual(binsTrail(t, p2, binsMove(p2, 'a', null), 'a'), [], 'a card went back by itself');
  assert.equal(binsTrail(t, { ...p2 }, binsMove(p2, 'b', 'y'), 'b').length, 1, 'an old trail does not go on');
  assert.equal(binsBack([], p0), null);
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

/* ── K0b review fixes (Fable, 2026-12-18) ─────────────────────────────────── */
import * as IC from './interact-core.js';

const isMult = (v, st) => Math.abs(v / st - Math.round(v / st)) === 0;   // EXACTLY a whole number of steps
const STEPPED = [
  ['D along BC', ISO_D.line],
  ['the fold', { kind: 'line', a: FOLD.from, b: FOLD.to, step: 0.25 }],
  ['a slanted line', { kind: 'line', a: [1, 1], b: [7, 9], step: 0.5 }],
  ['a path', { kind: 'path', pts: [[0, 0], [4, 0], [4, 3]], step: 0.5 }],
];
const along = (c, s) => (c.kind === 'line' ? IC.constrain(add2(c.a, scale2(sub2(c.b, c.a), s / Math.hypot(c.b[0] - c.a[0], c.b[1] - c.a[1]))), { ...c, step: 0 }).p : pathPt(c.pts, s));
function add2(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
function sub2(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
function scale2(a, k) { return [a[0] * k, a[1] * k]; }
function pathPt(P, s) { for (let i = 0; i < P.length - 1; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (s <= l || i === P.length - 2) return add2(P[i], scale2(sub2(P[i + 1], P[i]), s / l)); s -= l; } return P[0]; }
const total = (c) => (c.kind === 'line' ? Math.hypot(c.b[0] - c.a[0], c.b[1] - c.a[1]) : c.pts.slice(1).reduce((t, q, i) => t + Math.hypot(q[0] - c.pts[i][0], q[1] - c.pts[i][1]), 0));

test('F1 exact steps: every stepped position is EXACTLY a whole number of steps (finger and keys); BD = 8 is the number 8', () => {
  // the reported case
  assert.equal(IC.constrain([8.02, 0.3], ISO_D.line).p[0], 8);
  assert.equal(isoDRead(IC.constrain([8.02, 0.3], ISO_D.line).p[0]).BD, '8');
  for (const [name, c] of STEPPED) {
    const T = total(c), n = Math.round(T / c.step);
    const seen = new Set();
    // finger: raw spots all along (and a little off) the constraint
    for (let i = 0; i <= 4000; i++) {
      const s = -0.5 + (T + 1) * i / 4000, raw = add2(along(c, Math.max(0, Math.min(T, s))), [0.07 * Math.sin(i), 0.05 * Math.cos(i)]);
      const r = IC.constrain(raw, c);
      assert.ok(isMult(r.s, c.step), `${name}: s ${r.s}`);
      for (const v of r.p) assert.equal(v, Math.round(v * 1e9) / 1e9, `${name}: ${v} is not clean`);
      seen.add(r.s);
    }
    assert.equal(seen.size, n + 1, `${name}: every step reached by finger`);
    // keys: Home, then ArrowRight / PageUp until End; every position a whole number of steps
    let p = IC.keyStep(along(c, T / 2), c, 'Home'), k = 0;
    const keySeen = new Set([IC.constrain(p, c).s]);
    for (let i = 0; i < n + 3; i++) {
      const nx = IC.keyStep(p, c, c.kind === 'path' ? 'PageUp' : 'ArrowRight', { step: c.step });
      if (!nx) break;
      p = nx; k++;
      const r = IC.constrain(p, c);
      assert.ok(isMult(r.s, c.step), `${name} key: s ${r.s}`);
      for (const v of p) assert.equal(v, Math.round(v * 1e9) / 1e9);
      keySeen.add(r.s);
    }
    if (c.kind !== 'path') assert.equal(keySeen.size, n + 1, `${name}: every step reached by keys`);
  }
  // the D read-out never prints "8.0" or "6.0"
  for (let k = 1; k <= 27; k++) assert.match(isoDRead(k / 2).BD, /^\d+(\.5)?$/);
});

test('F2 magnets never swallow a step: every step of D, the fold and the number line is reachable by finger (all stage heights)', () => {
  for (const H of STAGE_H) {
    const s = layout(isoDFig(5).fig ? isoDFig(5).fig : isoDFig(5), { H, pad: PAD }).fit.s;
    for (let k = 1; k <= 26; k++) {
      const v = 0.5 + k * 0.5 - 0.5;
      if (v < 0.5) continue;
      const r = IC.dragTo([v, 0], ISO_D.line, { magnets: ISO_D.magnets, snapR: IC.SNAP_PX / s });
      assert.equal(r.p[0], v, `H ${H}: BD = ${v} reachable`);
      if (ISO_D.magnets.some((m) => m.p[0] === v)) assert.ok(r.snapped, `H ${H}: ${v} shows the snap look`);
    }
    const fc = { kind: 'line', a: FOLD.from, b: FOLD.to, step: 0.25 };
    const fs = layout(foldFig(0).fig ? foldFig(0).fig : foldFig(0), { H, pad: PAD }).fit.s;
    for (let k = 0; k <= 40; k++) {
      const v = -5 + k * 0.25;
      assert.equal(IC.dragTo([v, 0], fc, { magnets: [{ id: 'C', p: FOLD.to }], snapR: IC.SNAP_PX / fs }).p[0], v, `fold ${v}`);
    }
  }
  // the radius is capped below half a step for every stepped kind
  for (const c of [ISO_D.line, { kind: 'lattice', step: 1 }, { kind: 'circle', c: [0, 0], r: 4, stepDeg: 5 }, { kind: 'path', pts: [[0, 0], [3, 0]], step: 0.5 }]) {
    assert.ok(IC.magnetR(100, c) < IC.stepLen(c) / 2, c.kind);
  }
  // number line (the sheet's B = 2, C = 12, step 0.5, magnet 7) and a dense one: every value reachable by finger
  for (const o of [{ min: 0, max: 14, step: 0.5, label: 2, magnets: [7] }, { min: 0, max: 30, step: 0.5, label: 5, magnets: [7, 15.5] }]) {
    const nl = IC.numLine(o);
    for (let v = o.min; v <= o.max; v += o.step) {
      const raw = nl.fromX(nl.toX(v));
      assert.equal(IC.nlValue(raw, nl, { ...o, drag: true }).v, v, `number line ${o.max}: ${v}`);
    }
    for (const m of o.magnets) assert.ok(IC.nlValue(m, nl, { ...o, drag: true }).snapped);
  }
});

test('circle keys follow the screen: at the top ArrowRight moves right, at the bottom too; left side ArrowUp moves up', () => {
  const c = { kind: 'circle', c: [0, 0], r: 5, stepDeg: 5 };
  const at = (deg) => [5 * Math.cos(deg * Math.PI / 180), 5 * Math.sin(deg * Math.PI / 180)];
  assert.ok(IC.keyStep(at(90), c, 'ArrowRight')[0] > at(90)[0] + 0.1);
  assert.ok(IC.keyStep(at(-90), c, 'ArrowRight')[0] > at(-90)[0] + 0.1);
  assert.ok(IC.keyStep(at(180), c, 'ArrowUp')[1] > at(180)[1] + 0.1);
  assert.ok(IC.keyStep(at(0), c, 'ArrowUp')[1] > at(0)[1] + 0.1);
  assert.ok(IC.keyStep(at(90), c, 'ArrowLeft')[0] < at(90)[0] - 0.1);
});

test('pieces stay on the stage: a pose dragged far away keeps its centre inside the frame (turned and flipped too)', () => {
  const pts = [[0, 0], [2, 0], [0, 3]], frame = [[0, 0], [10, 6]];
  for (const pose of [{ d: [40, 0] }, { d: [-40, -40], turn: 90 }, { d: [3, 99], flip: true }, { d: [2, 1] }]) {
    const q = IC.clampPose(pts, pose, frame), c = IC.centroid(IC.poseApply(pts, q));
    assert.ok(c[0] >= -1e-9 && c[0] <= 10 + 1e-9 && c[1] >= -1e-9 && c[1] <= 6 + 1e-9, JSON.stringify(pose));
  }
  assert.deepEqual(IC.clampPose(pts, { d: [2, 1] }, frame), { d: [2, 1] });   // inside: untouched
});

test('the apex slider reaches 91° (smallest whole obtuse apex) with exact .5 base angles', () => {
  assert.equal(APEX.step, 1);
  assert.ok(91 >= APEX.min && 91 <= APEX.max && (91 - APEX.min) % APEX.step === 0);
  const f = apexFig(91);
  assert.equal(f.angles[1].value, '44.5°');
});
