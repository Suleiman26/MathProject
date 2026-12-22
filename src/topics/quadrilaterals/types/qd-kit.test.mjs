// node --test src/topics/quadrilaterals/types/qd-kit.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded, ri, pick } from '../../equations-advanced/more-kit.js';
import { layout } from '../../../components/geo/geo-core.js';
import { fitH, quad, quadDiag, para, rhomb, trap, kite, extended, height, withAngles, withSides, issues, settle, veil, checkNums, deck, sumLine, noAngle, sideId, QUAD, KITE } from './qd-kit.js';
import { measure, long, shows, anglesTrue, sidesTrue, figOk } from './qd-testkit.mjs';

const near = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-6, `${m || ''} ${a} / ${b}`);
const FREE = [50, 55, 60, 65, 70, 75, 80, 100, 105, 110, 115, 120, 125, 130];
/** his places: A top right, B bottom right, C bottom left, D top left */
const places = (f) => { const { A, B, C, D } = f.points, cx = (A[0] + B[0] + C[0] + D[0]) / 4; assert.ok(A[1] > B[1] && D[1] > C[1], 'A, D above B, C'); assert.ok(A[0] > D[0] && B[0] > C[0], 'A, B right of D, C'); assert.ok(Number.isFinite(cx)); };

test('quad: the four angles are drawn, his order of the letters', () => {
  const r = seeded(1); let n = 0;
  for (let i = 0; i < 3000; i++) {
    const a = [pick(r, FREE), pick(r, FREE), pick(r, FREE)], d = 360 - a[0] - a[1] - a[2];
    if (d < 50 || d > 130) continue;
    const f = quad({ A: a[0], B: a[1], C: a[2], D: d }, { ab: 0.8 + r() * 0.5, bc: 0.8 + r() * 0.5, tilt: ri(r, -10, 10) });
    if (!f) continue;
    n++; [...a, d].forEach((x, k) => near(measure(f, QUAD[k]), x)); places(f);
  }
  assert.ok(n > 800, String(n));
  assert.equal(quad({ A: 90, B: 90, C: 90, D: 100 }), null);
});
test('quadDiag: the diagonal and the four given angles', () => {
  const f = quadDiag({ BAC: 40, B: 100, DAC: 30, DCA: 40 });
  for (const [k, v] of Object.entries({ BAC: 40, B: 100, DAC: 30, DCA: 40, BCA: 40, D: 110, A: 70, C: 80 })) near(measure(f, k), v, k);
  places(f); assert.deepEqual(f.segs, [{ a: 'A', b: 'C', kind: 'helper' }]);
});
test('para: from an angle, from a height; rectangle; chevrons and ticks are true', () => {
  for (const A of FREE) { const f = para({ A }); [A, 180 - A, A, 180 - A].forEach((x, k) => near(measure(f, QUAD[k]), x)); places(f); assert.deepEqual(issues(withAngles(f, { A }), 200), [], String(A)); }
  for (const lean of [1, -1]) { const f = para({ ab: 10, bc: 12, h: 5, lean }); near(long(f, 'AB'), 10); near(long(f, 'CD'), 10); near(long(f, 'BC'), 12); near(f.points.A[1] - f.points.B[1], 5); assert.equal(measure(f, 'A') < 90, lean > 0); assert.deepEqual(issues(f, 200), []); }
  const q = para({ A: 90, ab: 5, bc: 8 }, { marks: 'none' }); near(measure(q, 'C'), 90); near(long(q, 'AC'), Math.hypot(5, 8));
  assert.deepEqual(issues(withAngles(q, { A: 90, B: 90, C: 90, D: 90 }), 200), []);
  assert.deepEqual(issues(para({ A: 60 }, { marks: 'both' }), 200), []);
});
test('rhomb: both poses, from an angle and from half diagonals', () => {
  for (const pose of ['corner', 'flat']) for (const A of [40, 50, 60, 70, 80, 100, 120]) {
    const f = rhomb({ A, pose }, { diag: ['BD'] });
    near(measure(f, 'A'), A); near(measure(f, 'D'), 180 - A); near(long(f, 'AB'), long(f, 'BC')); near(long(f, 'AB'), long(f, 'DA')); assert.deepEqual(issues(f, 240), []);
  }
  const f = rhomb({ p: 4, q: 3 }); near(long(f, 'AB'), 5); near(long(f, 'AC'), 8); near(long(f, 'BD'), 6); assert.ok(f.points.A[1] > 0 && f.points.B[0] > 0);
});
test('trap: from two angles, from lengths; AD on top and parallel to BC', () => {
  for (const A of FREE) for (const C of FREE) {
    const f = trap({ A, C }); near(measure(f, 'A'), A); near(measure(f, 'C'), C); near(measure(f, 'B'), 180 - A); near(measure(f, 'D'), 180 - C); places(f); near(f.points.A[1], f.points.D[1]);
  }
  const g = trap({ top: 6, bottom: 12, leg: 5 }, { marks: 'both' }); near(long(g, 'AB'), 5); near(long(g, 'CD'), 5); near(long(g, 'AD'), 6); near(long(g, 'BC'), 12); assert.deepEqual(issues(g, 200), []);
  const k = trap({ top: 5, bottom: 9, h: 3, left: 0 }); near(measure(k, 'C'), 90); near(measure(k, 'D'), 90); near(long(k, 'AB'), 5);
  assert.equal(trap({ top: 2, bottom: 20, leg: 3 }), null);
});
test('kite: from two angles, from the parts of the diagonals', () => {
  for (const T of [40, 70, 100, 130]) for (const B of [30, 50, 90, 110]) { const f = kite({ T, B }); near(measure(f, 'T'), T); near(measure(f, 'B'), B); near(measure(f, 'R'), (360 - T - B) / 2); near(measure(f, 'L'), measure(f, 'R')); assert.ok(f.points.R[0] > 0); }
  const f = kite({ up: 4, down: 6, half: 3 }, { diag: ['TB', 'RL'] }); near(long(f, 'TB'), 10); near(long(f, 'RL'), 6); assert.deepEqual(f.polys[0].pts, KITE); assert.deepEqual(issues(f, 240), []);
});
test('extended: the side goes on straight; the outside angle is 180 minus the inner one, on all eight continuations', () => {
  for (const s of ['AB', 'BA', 'BC', 'CB', 'CD', 'DC', 'DA', 'AD']) {
    const f = extended(para({ A: 65 }), s, { out: 180 - (('AC'.includes(s[1])) ? 65 : 115) });
    anglesTrue(f); assert.deepEqual(issues(f, 240), [], s); assert.equal(f.angles[0].id, `a:out:${s}`);
    assert.equal(layout(f, { H: 240 }).texts.filter((t) => t.kind === 'letter').length, 4, 'the end has no letter');
  }
});
test('height: inside, outside, with a value', () => {
  const f = height(para({ ab: 10, bc: 12, h: 5 }), 'A', 'BC', { value: 5 }), P = f.points;
  near(P._H[1], P.B[1]); near(P._H[0], P.A[0]); near(long(f, 'A_H'), 5); assert.deepEqual(issues(f, 240), []); assert.equal(shows(f)['s:A_H'], '5');
  const g = height(para({ A: 60 }), 'A', 'BC', {}); assert.equal(g.segs.filter((s) => s.kind === 'ext').length, 1, 'foot past B'); assert.deepEqual(issues(g, 240), []);
  for (const [lean, from] of [[1, 'D'], [-1, 'A']]) { const k = height(para({ ab: 6, bc: 12, h: 5, lean }), from, 'BC', {}); assert.equal(k.segs.length, 1, 'inside'); assert.deepEqual(issues(k, 240), []); }
});
test('withAngles, withSides, veil, sideId, settle', () => {
  const f = withSides(withAngles(quadDiag({ BAC: 40, B: 100, DAC: 30, DCA: 40 }), { B: 100, BAC: 40, D: 110, A: { wide: true } }), { AB: 7, AC: 'x' });
  anglesTrue(f); assert.deepEqual(shows(f, veil({ ask: ['D'], hide: ['BAC'], wait: ['|AC'] })), { 'a:B': '100°', 'a:D': '?', 's:AB': '7', 's:AC': '?' });
  assert.equal(sideId('CA'), 's:AC'); assert.equal(sideId('A_H'), 's:A_H'); assert.equal(withAngles(para({ A: 90 }), { A: 90 }).angles[0].right, true);
  assert.equal(settle([() => null, () => trap({ A: 90, C: 70 })], 200), null);
  assert.ok(settle([() => trap({ A: 90, C: 70 }), () => trap({ A: 105, C: 50 })], 200));
  assert.deepEqual(issues(null), ['no figure']);
});
test('testkit: a wrong printed length is caught; figOk without h = the height of the screen', () => {
  const f = trap({ top: 6, bottom: 12, leg: 5 }, { marks: 'both' }); sidesTrue(withSides(f, { AD: 6, BC: 12, AB: 5 })); figOk(withSides(f, { BC: 12 }));
  assert.throws(() => sidesTrue(withSides(f, { AD: 6, BC: 11 })), /printed length/);
});
test('issues: a number that slid past another line is found', () => {
  const f = (a, b) => withAngles(kite({ T: 180 - 2 * a, B: 180 - 2 * b }, { diag: ['RL'] }), { T: 180 - 2 * a, B: 180 - 2 * b, TRL: a, TLR: a, BRL: b, BLR: b });
  assert.ok(issues(f(50, 70), 240).some((t) => /past another line/.test(t))); assert.deepEqual(issues(f(50, 60), 288), []);
});
test('fitH: a low figure gets a low frame, never higher than asked, always clean', () => {
  assert.equal(fitH(trap({ A: 75, C: 120 }), 200), 168); assert.equal(fitH(kite({ T: 70, B: 50 }), 288), 288);
  for (const A of FREE) { const f = withAngles(para({ A }), { A }), H = fitH(f, 200); assert.ok(H <= 200); assert.deepEqual(issues(f, H), []); }
});
test('checkNums: °, the same wrong again, equal messages once, two boxes named; deck; sumLine', () => {
  const it = {}, c = checkNums(it, 's', { answers: [40, 110], names: ['זווית [[BCA]]', 'זווית [[D]]'], msg: (i, v) => (v > 100 ? 'גדול מדי' : `לא [[${v}]]`) });
  assert.deepEqual(c(['40°', '110']).ok, [true, true]); assert.equal(c(['', '']).empty, true);
  assert.equal(c(['40', '']).note, 'השלימו גם את הזווית [[D]]');
  assert.deepEqual(c(['1', '1']).msgs, ['לא [[1]]']);
  assert.match(c(['1', '1']).note, /כבר בדקתם/);
  assert.deepEqual(c(['1', '200']).msgs, ['הזווית [[BCA]] לא נכונה: לא [[1]]', 'הזווית [[D]] לא נכונה: גדול מדי']);
  const c3 = checkNums({}, 's', { answers: [1, 2, 3], names: ['זווית [[A]]', 'זווית [[C]]', { t: 'שטח', m: true }], msg: (i) => (i < 2 ? 'אותו דבר' : 'אחר') });
  assert.deepEqual(c3(['9', '9', '9']).msgs, ['הזווית [[A]] והזווית [[C]] לא נכונות: אותו דבר', 'השטח לא נכון: אחר']);
  assert.equal(noAngle(40), null); assert.ok(noAngle(180)); assert.equal(noAngle(200, 360), null);
  assert.equal(sumLine([70, 100, 80, 110]), '70 + 100 + 80 + 110 = 360');
  const d = deck(seeded(3), { first: 'his', kinds: ['a', 'b'], prefix: 'x', make: (r, kind, key) => ({ kind, key, sig: kind + ri(r, 1, 9) }) });
  const ks = Array.from({ length: 21 }, () => d().kind); assert.equal(ks[0], 'his'); assert.equal(ks.filter((k) => k === 'a').length, 10);
});
