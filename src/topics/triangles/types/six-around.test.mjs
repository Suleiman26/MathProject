// node --test src/topics/triangles/types/six-around.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { deckRules, figOk, lint, angle, passes, refused, sample } from './tri-testkit.mjs';
import { layout } from '../../../components/geo/geo-core.js';
import { APEX, BESIDE, FULL, PILE_AT, POINT, SIDE, STAGE, START, TEXT, THIN, TURN, apexFig, checkAround, cornersOf, filled, freeOf, ghost, hold, knobAt, knobOf, lineOf, makeDeck, placeAt, poseOf, same, settle, toPoint, turned, twist, undo } from './six-around.js';

const cards = sample(makeDeck, seeded(9), 900);
test('deck', () => { console.log('cards', deckRules(cards, 73, (c) => c.kind)); assert.ok(cards.every((c, i) => c.first === !i)); assert.equal(new Set(cards.slice(1, 72).map((c) => c.sig)).size, 71);
  cards.forEach((c, i) => { assert.ok(c.back !== c.apex && c.back !== 60 && c.m * c.back === 360 && Number.isInteger(c.m)); if (i) assert.notEqual(c.apex, cards[i - 1].apex); });
  const top = (f) => Math.max(...[...new Set(cards.map(f))].map((x) => cards.filter((c) => f(c) === x).length)) / cards.length; console.log('blind: always the same number, count', top((c) => c.n).toFixed(2), 'angle', top((c) => c.back).toFixed(2)); assert.ok(top((c) => c.n) < 0.13 && top((c) => c.back) < 0.14);
  Object.values(TEXT).forEach((t) => lint(t)); for (const c of cards) [c.ask3, c.ask4, c.solved2, c.solved3, c.solved4].forEach((t) => lint(t)); });
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const area = (P) => Math.abs(P.reduce((t, p, i) => t + p[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * p[1], 0)) / 2;
/** the common part of two triangles (Sutherland–Hodgman), so "no overlap" is measured and not assumed */
function common(A, B) {
  const turn = (P) => (P.reduce((t, p, i) => t + p[0] * P[(i + 1) % 3][1] - P[(i + 1) % 3][0] * p[1], 0) > 0 ? P : [...P].reverse()); let out = turn(A); const C = turn(B);
  for (let i = 0; i < 3 && out.length; i++) {
    const a = C[i], b = C[(i + 1) % 3], side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), src = out; out = [];
    src.forEach((p, k) => { const q = src[(k + 1) % src.length], x = side(p), y = side(q); if (x >= 0) out.push(p); if ((x >= 0) !== (y >= 0)) out.push([p[0] + ((q[0] - p[0]) * x) / (x - y), p[1] + ((q[1] - p[1]) * x) / (x - y)]); });
  }
  return out.length < 3 ? 0 : area(out);
}
const shapes = (v) => v.on.map((x) => cornersOf(poseOf(v.base, x)));
/** what is true of every value: each placed triangle has a corner on the point, none covers another, none is bent */
function sound(v, at = '') {
  const S = shapes(v); assert.equal(new Set(v.on.map((x) => x.k)).size, v.on.length, at); assert.equal(v.base === null, !v.on.length, at);
  S.forEach((T, i) => {
    assert.ok(T.some((c) => d(c, POINT) < 1e-6), `${at}: no corner on the point`); assert.ok(Math.abs(d(T[0], T[1]) - SIDE) < 1e-6 && Math.abs(d(T[1], T[2]) - SIDE) < 1e-6);
    for (const c of T) assert.ok(c[0] >= 4 && c[1] >= 4 && c[1] <= STAGE.H - 4 && c[0] <= 178, `${at}: ${c}`);
    for (const Q of S.slice(0, i)) assert.ok(common(T, Q) < 1e-3, `${at}: two triangles cover each other`);
  });
}
test('six fit around the point and no more, for every turn of the first one: measured', () => {
  const full = 6 * (Math.sqrt(3) / 4) * SIDE ** 2;
  for (let base = 0; base < 360; base += 7) {
    const v = filled(base); sound(v); assert.equal(checkAround(v).ok, true); const S = shapes(v); assert.ok(Math.abs(S.reduce((t, x) => t + area(x), 0) - full) < 1e-6);
    // side by side: every triangle shares a whole side with the next, also the last one with the first
    S.forEach((T, i) => { const N = S[(i + 1) % 6]; assert.equal(T.filter((p) => N.some((q) => d(p, q) < 1e-6)).length, 2); });
    // a seventh one with a corner on the point covers the others, whichever way it is turned
    for (let t = 0; t < 120; t += 5) { const T = cornersOf(poseOf(base + t, { k: 0, rot: placeAt(base + t, 0).rot })); assert.ok(S.reduce((x, Q) => x + common(T, Q), 0) > 0.8 * area(T)); }
  }
});
const put = (v, at, rot) => settle(v, { at, rot });
test('near a fitting place the triangle goes there, as the student turned it; elsewhere it does not', () => {
  const rnd = seeded(5);
  for (let t = 0; t < 4000; t++) {
    // the first one, held anywhere and turned anyhow: when it stays, it moved a short way and was not turned
    const at = [POINT[0] + (rnd() - 0.5) * 190, POINT[1] + (rnd() - 0.5) * 190], rot = rnd() * 720 - 360, v = put(START, at, rot), near = Math.min(...cornersOf({ at, rot }).map((c) => d(c, POINT)));
    if (d(at, POINT) > SIDE + 8) assert.ok(v.cur.home && !v.on.length); else if (near > 44) assert.ok(!v.on.length && !v.cur.home);
    else { assert.equal(v.on.length, 1); sound(v); assert.ok(d(poseOf(v.base, v.on[0]).at, at) <= 45); assert.ok(Math.abs(v.on[0].rot - rot) <= 0.51); }
    if (!v.on.length) continue;
    // the second one, near a free place
    const k = 1 + Math.floor(rnd() * 5), p = placeAt(v.base, k), off = [(rnd() - 0.5) * 80, (rnd() - 0.5) * 80], turn = rnd() * 120 - 60, q = { at: [p.at[0] + off[0], p.at[1] + off[1]], rot: p.rot + turn + 120 * Math.floor(rnd() * 3) }, w = settle(v, q), g = ghost(v, q);
    sound(w); assert.equal(!!g, w.on.length === 2);
    if (Math.hypot(...off) <= 31.9 && Math.abs(turn) <= 19.9) { assert.equal(w.on.length, 2); assert.equal(w.on[1].k, k); assert.ok(Math.abs(w.on[1].rot - q.rot) <= 20.1); g.forEach((c) => assert.ok(cornersOf(poseOf(w.base, w.on[1])).some((e) => d(c, e) < 1e-6))); }
    if (Math.abs(turn) > 20.1 && Math.abs(turn) < 39.9) assert.equal(w.on.length, 1);                       // it does not fit so: it has to be turned first
  }
});
test('any way of filling ends at six: with the buttons alone, and with a drag to a random free place; undo goes all the way back', () => {
  for (let run = 0; run < 300; run++) {
    const rnd = seeded(run + 1); let v = START, clicks = 0;
    for (let i = 0; i < Math.floor(rnd() * 12); i++) v = turned(v);
    while (v.on.length < 6) { v = toPoint(v); while (!v.cur.home && clicks < 90) { assert.equal(checkAround(v).empty, true); assert.equal(lineOf(v), TEXT.spin); v = turned(v); clicks++; } sound(v, `run ${run}`); assert.ok(clicks < 90); if (v.on.length < 6) { assert.equal(checkAround(v).ok, false); assert.equal(checkAround(v).msg, TEXT.gap); } }
    assert.equal(checkAround(v).ok, true); assert.ok(clicks <= 12, `${clicks} turns`);
    const over = toPoint(v); assert.equal(over.on.length, 6); assert.equal(checkAround(over).msg, TEXT.over); assert.equal(lineOf(over), TEXT.cover);
    assert.ok(shapes(v).reduce((x, Q) => x + common(cornersOf(over.cur), Q), 0) > 1000);                    // it really covers others
    let u = undo(over); assert.deepEqual(u.on, v.on); for (let i = 6; i > 0; i--) { u = undo(u); assert.equal(u.on.length, i - 1); assert.ok(u.cur.home); sound(u); } assert.equal(u.base, null); assert.equal(undo(u), u);
  }
  for (let run = 0; run < 300; run++) {
    const rnd = seeded(run + 900); let v = toPoint(turned(START, 360 * rnd())); assert.equal(v.on.length, 1);
    while (freeOf(v).length) { const f = freeOf(v), k = f[Math.floor(rnd() * f.length)], p = placeAt(v.base, k); v = put(v, [p.at[0] + 20 * (rnd() - 0.5), p.at[1] + 20 * (rnd() - 0.5)], p.rot + 30 * (rnd() - 0.5)); sound(v); }
    assert.equal(checkAround(v).ok, true);
  }
});
test('the check, the lines, the knob', () => {
  assert.deepEqual(checkAround(START), { empty: true, note: TEXT.none }); assert.notEqual(same(START), same(toPoint(START))); assert.equal(lineOf(START), TEXT.start); assert.equal(FULL, 6); assert.equal(TURN * 4, 120);
  for (let i = -300; i < 300; i += 7) for (let j = -200; j < 200; j += 13) { const t = twist(i, j); assert.ok(Math.abs(t) <= 60 && Math.abs((((i + t - j) % 120) + 180) % 120 - 60) < 1e-9); }
  // the knob is on the drawing wherever the triangle can be held, at every turn
  let out = 0, n = 0; for (let x = 0; x <= STAGE.W; x += 12) for (let y = 0; y <= STAGE.H; y += 12) for (let rot = 0; rot < 120; rot += 10) { const c = { at: hold([x, y]), rot }, [a, b] = knobAt(c, knobOf(c)); n++; if (a < 13.9 || b < 13.9 || a > STAGE.W - 13.9 || b > STAGE.H - 13.9) out++; } assert.equal(out, 0, `${out} of ${n}`);
  assert.ok(PILE_AT[0] + SIDE / 2 < STAGE.W - 4 && PILE_AT[0] - SIDE / 2 > POINT[0] + SIDE + 4);
});
test('steps 2 and 3', () => {
  assert.deepEqual([...APEX].sort((a, b) => a - b), [20, 24, 30, 36, 40, 45, 72, 90, 120]);
  for (const c of cards.slice(0, 60)) {
    assert.ok(passes(c.check2(['60']))); for (const v of [0, 30, 360, 6, 120, 90]) refused(c.check2([String(v)]));
    assert.ok(passes(c.check4([String(c.back)]))); for (const v of [0, c.m, 180 / c.m, 60, 360, c.apex, c.back + 1]) if (Math.abs(v - c.back) > 1e-9) { const [m] = refused(c.check4([String(v)])); lint(m); assert.ok(!(m.match(/\d+/g) || []).map(Number).includes(c.back), m); }
    assert.ok(Number.isInteger(c.n) && c.n * c.apex === 360); assert.ok(passes(c.check3([String(c.n)])));
    for (const v of [0, 180 / c.apex, c.apex, 6, c.n - 1, c.n + 1, 1]) if (Math.abs(v - c.n) > 1e-9) { const [m] = refused(c.check3([String(v)])); if (/נשאר רווח/.test(m)) assert.ok(v * c.apex < 360); if (/אין מקום/.test(m)) assert.ok(v * c.apex > 360); }
  }
});
test('the drawing of step 3', () => {
  for (const a of APEX) { const f = apexFig(a); assert.ok(Math.abs(angle(f, '_o', '_p', '_q') - a) < 1e-9); const L = layout(f, { H: 200, pad: 14 }); assert.deepEqual(L.errors, [], `${a}`); figOk(f, { H: 200, at: `${a}` }); if (a === 90) assert.equal(L.marks.squares.length, 1); else if (a >= THIN) assert.equal(L.texts[0].text, `${a}°`); else assert.ok(BESIDE[0] - 13 > Math.tan(a / 2 * Math.PI / 180) * (9 - BESIDE[1]) + 2, `${a}`); }
});
