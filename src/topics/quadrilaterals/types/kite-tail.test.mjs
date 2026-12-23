// node --test src/topics/quadrilaterals/types/kite-tail.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { checkSlide } from '../../../components/slide/slide-testkit.mjs';
import { checkMove, sceneErrors } from '../../../components/slide/live-pic-testkit.mjs';
import { blindSlide } from '../../../components/slide/slide-blind.mjs';
import { apart, span } from '../../../components/slide/slide-range.js';
import { angleDeg } from '../../../components/geo/geo-core.js';
import { makeDeck, TEXT, POOL, picOf, sideOf } from './kite-tail.js';
import { textOk, different } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(5)); for (let i = 0; i < 3000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [`${c.sig},${c.a},${c.b}`, c])).values()];
const nums = (s) => [...s.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
const drawn = (s) => { const [T, R, B, L] = s.fills[0].pts; return { T: angleDeg(L, T, R), R: angleDeg(T, R, B), B: angleDeg(R, B, L), up: Math.hypot(T[0] - R[0], T[1] - R[1]), down: Math.hypot(B[0] - R[0], B[1] - R[1]) }; };

/** how the table POOL was made */
function buildPool() {
  const cot = (d) => 1 / Math.tan((d * Math.PI) / 180), out = [];
  /** every number is free of the others at every place, ∢R of a checked place too */
  const reads = (T, a, vals) => { const draw = picOf({ T, a }); return vals.every((v) => !sceneErrors(draw({ v, side: `${sideOf(T, v)}°` }), 8).length); };
  for (let T = 50; T <= 130; T += 5) for (let R = 75; R <= 135; R += 5) {
    const B = 360 - T - 2 * R; if (R === 90 || R === T || R === B || Math.abs(B - T) < 15) continue;
    const list = [];
    for (let a = 35; a <= 80; a += 5) for (let b = 95; b <= 145; b += 5) {
      const v = span(a, b, 5); if (v.length < 10 || !v.includes(B) || !v.includes(T) || !apart(v, B, 0.1) || !apart(v, T, 0.1)) continue;
      if (cot(T / 2) + cot(a / 2) <= 3.75 && reads(T, a, v)) list.push([a, b]);
    }
    if (list.length) out.push({ T, R, B, list });
  }
  return out;
}
test('the table is exactly what the rule gives', () => { assert.deepEqual(buildPool(), POOL); });
test('the end line of step 1 leads to ∢B', () => { for (const c of uniq) { const [two, R, T, s, all, s2, B] = nums(c.slide1.solved); assert.ok(two === 2 && all === 360 && s === s2 && 2 * R + T === s && all - s === B && B === c.B && R === c.R && T === c.T, c.slide1.solved); } });
test('both slider steps: one right place, true messages, the answer nowhere before the check', () => {
  const one = (c) => ({ ...c.slide1, line: undefined, pic: (now) => c.draw(c.see(now, 1)), other: { ...c, see: (n, g) => c.see(n, g) }, says: '∢B = ',
    truth: (v, msg) => { const d = drawn(c.draw({ v })), n = nums(msg); return n[0] === v && Math.abs(d.B - v) < 1e-6 && Math.abs(d.R - n[1]) < 1e-6 && n[1] !== c.R; } });
  const two = (c) => ({ ...c.slide2, line: undefined, pic: (now) => c.draw(c.see(now, 2)), other: c, says: 'מעוין',
    truth: (v, msg) => { const d = drawn(c.draw({ v })); return nums(msg)[0] === v && (/ארוכות/.test(msg) ? d.down > d.up + 1e-6 : d.down < d.up - 1e-6); } });
  const a = checkSlide({ makeDeck: () => makeDeck(seeded(6)), spec: one, n: 1200 }); checkSlide({ makeDeck: () => makeDeck(seeded(7)), spec: two, n: 1200 });
  assert.ok(a.places >= 10);
});
test('the picture is true: ∢T stays, ∢B is the number that is written, ∢R is written only at a checked place', () => {
  for (const c of uniq) {
    for (const v of c.vals) {
      const s = c.draw(c.see({ v, tested: null, over: false }, 1)), d = drawn(s);
      assert.ok(Math.abs(d.T - c.T) < 1e-6 && Math.abs(d.B - v) < 1e-6); assert.ok(!s.texts.some((t) => /°/.test(t.t) && ![`${c.T}°`, `${v}°`].includes(t.t)), 'an open picture tells ∢R');
      for (const now of [{ v, tested: v, over: false }, { v, tested: null, over: true }]) for (const g of [1, 2]) { const z = c.draw(c.see(now, g)); assert.deepEqual(sceneErrors(z), [], `${c.sig} ${v} ${g}`); assert.equal(z.h, s.h); }
    }
    const e = c.draw(c.see({ v: c.B, tested: null, over: true }, 1)); assert.equal(e.texts.filter((t) => t.t === `${c.R}°`).length, 1);
    const z = drawn(c.draw(c.see({ v: c.T, tested: null, over: true }, 2))); assert.ok(Math.abs(z.up - z.down) < 1e-6);
  }
});
test('nothing jumps: T, R and L never move, B and its number glide', () => {
  for (const c of uniq) {
    const draw = picOf(c); checkMove((v) => draw({ v: Math.round(v), at: v, goal: 1 }), c.vals, c.sig);
    const [a, b] = [c.a, c.b].map((v) => draw({ v }).fills[0].pts); for (const i of [0, 1, 3]) assert.deepEqual(a[i], b[i]);
  }
});
test('texts, many cards, no blind way', (t) => {
  for (const c of uniq) textOk(c.text, c.ask2, c.slide1.solved, c.slide2.solved, TEXT.lesson);
  assert.ok(different(cards) >= 30, String(different(cards))); assert.ok(POOL.reduce((n, p) => n + p.list.length, 0) >= 200);
  const a = blindSlide(cards.map((c) => ({ vals: c.vals, answers: [c.B], start: c.start }))), b = blindSlide(cards.map((c) => ({ vals: c.vals, answers: [c.T], start: c.B })));
  const under = cards.filter((c) => c.T < c.B).length / cards.length;
  t.diagnostic(JSON.stringify([a, b, `T under B in ${under.toFixed(2)}`])); assert.ok(a.rate < 0.3 && b.rate < 0.3); assert.ok(under > 0.2);
});
