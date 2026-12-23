// node --test src/topics/quadrilaterals/types/top-base.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { checkSlide, lint } from '../../../components/slide/slide-testkit.mjs';
import { checkMove, sceneErrors } from '../../../components/slide/live-pic-testkit.mjs';
import { blindSlide, blindTyped } from '../../../components/slide/slide-blind.mjs';
import { angleDeg } from '../../../components/geo/geo-core.js';
import { makeDeck, TEXT, TABLE, rangesOf, rightFig, H3 } from './top-base.js';
import { issues } from './qd-kit.js';
import { textOk, wrongTexts, different, figOk, shows } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(11)); for (let i = 0; i < 2500; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [`${c.sig},${c.hi}`, c])).values()];
const nums = (s) => [...s.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
const drawn = (s) => { const [A, B, C, D] = s.fills[0].pts; return { A: angleDeg(D, A, B), B: angleDeg(A, B, C), C: angleDeg(B, C, D), D: angleDeg(C, D, A), ab: Math.hypot(A[0] - B[0], A[1] - B[1]), cd: Math.hypot(C[0] - D[0], C[1] - D[1]), u: (B[0] - C[0]), top: A[0] - D[0] }; };
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

/** how the table TABLE was made */
function buildShapes() {
  const out = [];
  for (let big = 8; big <= 14; big++) for (const d of [4, 6, 8]) {
    const as = [];
    for (let a = 35; a <= 70; a += 5) {
      const h = d * Math.tan((a * Math.PI) / 180), x = { big, small: big - d, a, h };
      if (big - d < 3 || h < 4.5 || h > 9.8 || !rangesOf(big, d).length) continue;
      if ([true, false].every((l) => !issues(rightFig(x, l), H3).length)) as.push(a);
    }
    if (as.length) out.push([big, d, as]);
  }
  return out;
}
test('the table is exactly what the rule gives', () => { assert.deepEqual(buildShapes(), TABLE); });
test('step 1: only the isosceles place is right; the two angles of a message are the drawn ones', () => {
  const spec = (c) => ({ ...c.slide1, pic: (n) => c.draw({ ...n, goal: 1 }), other: c, says: 'שוקיים',
    truth: (v, msg) => { const d = drawn(c.draw({ v })), [p, x, y] = nums(msg); return p === v && near(d.C, x, 0.501) && near(d.B, y, 0.501) && x !== y && !near(d.ab, d.cd, 0.5); } });
  const o = checkSlide({ makeDeck: () => makeDeck(seeded(12)), spec, n: 800 }); assert.ok(o.places >= 11);
  for (const c of uniq) { const d = drawn(c.draw({ v: c.iso })); assert.ok(near(d.ab, d.cd) && near(d.B, d.C)); }
});
test('step 2: two right places, one on each side; every other place tells the two angles nearest to 90, none of them 90', () => {
  for (const c of uniq) {
    const s = c.slide2(true), good = c.vals.filter((v) => s.check(v).ok); assert.deepEqual(good, [c.L, c.Rt]);
    assert.ok(near(drawn(c.draw({ v: c.L })).C, 90) && near(drawn(c.draw({ v: c.L })).D, 90) && near(drawn(c.draw({ v: c.Rt })).B, 90) && near(drawn(c.draw({ v: c.Rt })).A, 90));
    for (const v of c.vals.filter((x) => !good.includes(x))) {
      const { msg } = s.check(v), d = drawn(c.draw({ v })), all = [d.A, d.B, d.C, d.D], [p, a, a2] = nums(msg), gap = Math.min(...all.map((x) => Math.abs(x - 90)));
      lint(msg, { fb: true }); assert.equal(p, v); assert.ok(a < 90 && a + a2 === 180); assert.ok(near(90 - a, gap, 0.501) && near(all.reduce((m, x) => Math.min(m, Math.abs(x - a2)), 99), 0, 0.501) && near(all.reduce((m, x) => Math.min(m, Math.abs(x - a)), 99), 0, 0.501), `${c.sig} ${v} ${msg}`);
    }
    assert.ok([c.L, c.Rt].includes(s.answer)); assert.equal(c.leftOf(c.L, 'done'), true); assert.equal(c.leftOf(c.Rt, 'done'), false);
    const shown = c.leftOf(null, 'shown'); assert.equal(s.answer, shown ? c.L : c.Rt);
  }
});
test('the picture: bases in one scale, no angle written, nothing jumps, nothing touches', () => {
  for (const c of uniq) {
    checkMove((v) => c.draw({ v: Math.round(v), at: v }), c.vals, c.sig);
    for (const v of c.vals) {
      const s = c.draw({ v }), d = drawn(s); assert.ok(near(d.top / d.u, c.small / c.big)); assert.deepEqual(s.texts.filter((t) => t.k === 'value').map((t) => t.t), [String(c.big), String(c.small)]);
      for (const g of [1, 2]) assert.deepEqual(sceneErrors(c.draw({ v, over: true, goal: g })), []);
    }
  }
});
test('step 3: both sides, the drawing and the messages are true', () => {
  for (const c of uniq) for (const left of [true, false]) {
    const q = c.last[left]; figOk(q.fig, q.h); const s = shows(q.fig, q.veil); assert.equal(s[`a:${q.q}`], '?'); assert.equal(s[`a:${q.g}`], `${q.given}°`);
    const d = drawn(c.draw({ v: left ? c.L : c.Rt })); assert.ok(near(d[q.q], q.ans), 'not the trapezoid of step 2');
    textOk(q.ask, q.done, c.text, c.ask2, c.slide1.solved, c.slide2(left).solved, TEXT.lesson, TEXT.mark);
    wrongTexts(q.check, [q.ans], [q.given, 90, Math.abs(90 - q.given), 360 - q.given, 33, 200], [q.given]);
  }
});
test('many cards, no blind way', (t) => {
  assert.ok(different(cards) >= 100);
  const a = blindSlide(cards.map((c) => ({ vals: c.vals, answers: [c.iso], start: c.start }))), b = blindSlide(cards.map((c) => ({ vals: c.vals, answers: [c.L, c.Rt], start: c.iso })));
  const k = blindTyped(cards, { given: (c) => c.last.true.given, 'given − 90': (c) => Math.abs(c.last.true.given - 90), 110: () => 110, 130: () => 130 }, (c) => c.last.true.ans);
  t.diagnostic(JSON.stringify([a, b, k])); assert.ok(a.rate < 0.36); assert.ok(k[0][1] < 0.2);
});
