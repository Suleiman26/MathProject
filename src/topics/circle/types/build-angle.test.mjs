// node --test src/topics/circle/types/build-angle.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TARGETS, STARTS, NEAR, TEXT, ask1, ask2, check1, again1, solved1, check2, msg2, solved2, hint } from './build-angle.js';
import { angleAt, turnTo, clampA, nudge, MIN, MAX } from './turn-core.js';
import { on } from './pick-core.js';
import { seeded } from './circ-kit.js';
import { lint, noStop, sample, share, passes, maths } from './circ-testkit.mjs';

const N = 2500, cards = sample(makeDeck, seeded(9), N);
test('step 1: ±5°, one target per place, true messages that never give the angle or the way to it', () => {
  let hits = 0, all = 0;
  for (const t of TARGETS) {
    const it = { t, base: 0 };
    for (let a = MIN; a <= MAX; a++) {
      const r = check1(it, a); all++; assert.equal(!!r.ok, Math.abs(a - t) <= 5);
      if (r.ok) { hits++; const s = solved1(it, a); lint(s); assert.equal(/בניתם/.test(s), a !== t); assert.ok(s.includes(`[[${t}°]]`)); assert.ok(!maths(s).includes(`${360 - t}°`), `the solved line holds the next answer: ${s}`); continue; }
      for (const m of [r.msg, again1(it, a)]) {
        lint(m, { fb: true }); noStop(m); assert.deepEqual(maths(m), [`${a}°`]);
        const lo = /גדולה משלושה רבעי/.test(m) ? 270 : /גדולה מחצי/.test(m) ? 180 : /גדולה מרבע/.test(m) ? 90 : 0, hi = /קטנה מרבע/.test(m) ? 90 : /קטנה מחצי/.test(m) ? 180 : /קטנה משלושה רבעי/.test(m) ? 270 : 360;
        if (/בדיוק/.test(m)) assert.equal(t, /שלושה/.test(m) ? 270 : 90); else assert.ok(t > lo && t < hi && hi - lo === 90, m);
      }
    }
  }
  console.log('cir-2-1-d blind', (hits / all).toFixed(3)); assert.ok(hits / all < 0.04);
  for (const a of TARGETS) for (const b of TARGETS) if (a !== b) assert.ok(Math.abs(a - b) >= 15);
});
test('the line about the parts of a turn is right', () => {
  const Q = { 'שליש של רבע סיבוב': 30, 'חצי של רבע סיבוב': 45, 'שני שלישים של רבע סיבוב': 60, 'שליש של סיבוב': 120, 'שני שלישים של סיבוב': 240, 'רבע סיבוב': 90, 'חצי סיבוב': 180, 'שלושה רבעי סיבוב': 270 };
  for (const t of TARGETS) {
    const s = /הם (.*)$/.exec(solved1({ t }, t))[1], [a, b] = s.split(' ועוד ');
    assert.equal(Q[a] + (b ? (b === 'חצי רבע' ? 45 : Number(/\d+/.exec(b)[0])) : 0), t, s);
  }
});
test('the turning radius: one direction only, 135° and 225° are two places, no jump at a full turn', () => {
  const C = [144, 119];
  for (const base of [0, 90, 180, 270]) for (const a of [0.5, 30, 135, 180, 225, 330]) assert.ok(Math.abs(angleAt(on(C, 84, base + a), C, base) - a) < 1e-6);
  let t = 350; for (const d of [355, 0, 5, 20]) t = turnTo(t, d); assert.equal(t, 380); assert.equal(clampA(t), MAX);          // a little past the end: it waits
  t = turnTo(t, 340); assert.equal(t, 340); t = 350; for (const d of [10, 25, 40]) t = turnTo(t, d); assert.equal(t, 40);           // well past it: a new turn
  t = 10; for (const d of [355, 345]) t = turnTo(t, d); assert.equal(clampA(t), MIN); t = turnTo(t, 320); assert.equal(t, 320);
  let v = STARTS[0]; for (let i = 0; i < 100; i++) v = nudge(v, 1); assert.equal(v, MAX); for (let i = 0; i < 100; i++) v = nudge(v, -1); assert.equal(v, MIN);
  for (const s of [MIN, 20, 133, MAX]) for (const g of TARGETS) { let x = s; for (let i = 0; i < 80 && Math.abs(x - g) > NEAR; i++) x = nudge(x, x < g ? 1 : -1); assert.ok(Math.abs(x - g) <= NEAR); }
});
test('the start: dealt by chance, never near the target, so counting the presses of 5° does not build the angle', () => {
  for (const c of cards) { assert.ok(c.start >= STARTS[0] && c.start <= STARTS[1] && Number.isInteger(c.start)); assert.ok(Math.abs(c.start - c.t) >= 10); assert.ok(!check1(c, c.start).ok, 'the start is right'); }
  // "the radius stands at s, so (t - s) / 5 presses": the best s for all cards, and the best number of presses for each target
  const hit = (c, k) => check1(c, clampA(c.start + 5 * k)).ok, rate = (s) => share(cards, (c) => hit(c, Math.round((c.t - s) / 5)));
  const all = Array.from({ length: 60 }, (_, s) => [rate(s), s]).sort((a, b) => b[0] - a[0])[0];
  const per = TARGETS.map((t) => { const l = cards.filter((c) => c.t === t); return [t, Math.max(...Array.from({ length: 80 }, (_, k) => share(l, (c) => hit(c, k - 10))))]; });
  console.log('cir-2-1-d count the presses: from 20°', rate(20).toFixed(3), '· best start', all[1], all[0].toFixed(3), '· best per target', per.map(([t, v]) => `${t}:${v.toFixed(2)}`).join(' '));
  assert.ok(all[0] < 0.35); for (const [t, v] of per) assert.ok(v < 0.55, `${t}: ${v}`);
  for (let s = 1; s <= 40; s++) { const d = makeDeck(seeded(s)), a = [d(), d()]; a.forEach((c) => assert.ok(!check1(c, c.start).ok)); }
  assert.ok(new Set(Array.from({ length: 40 }, (_, s) => makeDeck(seeded((s + 1) * 77003))().start)).size > 15, 'the first card always starts at the same place');
});
test('step 2: the rest of the turn; every message true', () => {
  const hit = {};
  for (const it of cards) {
    const right = 360 - it.t; assert.ok(passes(check2(it, [String(right)]))); assert.ok(passes(check2(it, [`${right}°`]))); [ask1(it), ask2(it), solved2(it)].forEach((s) => { lint(s); noStop(s); }); assert.ok(!maths(ask2(it)).includes(`${right}°`));
    for (const [k, v] of Object.entries({ same: it.t, 'to 180': 180 - it.t, 'minus 180': it.t - 180, full: 360, half: 180, zero: 0, more: 500, near: right + 10, dec: right + 0.5 })) {
      if (v === right) { hit[k] = (hit[k] || 0) + 1; continue; }
      const m = msg2(it, v); lint(m, { fb: true }); noStop(m); assert.ok(!maths(m).includes(`${right}°`), m); if (v < 0) continue;
      const g = /\[\[([\d.]+)°\]\] ועוד \[\[([\d.]+)°\]\] הם \[\[([\d.]+)°\]\]/.exec(m); if (g) { assert.equal(+g[1], it.t); assert.equal(+g[2], v); assert.ok(Math.abs(it.t + v - g[3]) < 1e-9); }
      if (/רק חצי סיבוב/.test(m)) assert.equal(it.t + v, 180); if (/היא הזווית הצבועה/.test(m)) assert.equal(v, it.t);
    }
  }
  console.log('cir-2-1-d step 2 shortcuts', JSON.stringify(hit), N); for (const v of Object.values(hit)) assert.ok(v / N < 0.2);
});
test('his 135° and 240° first; every target comes', () => {
  assert.deepEqual(cards.slice(0, 2).map((c) => [c.t, c.base]), [[135, 0], [240, 0]]); assert.equal(TARGETS.length, 14); Object.values(TEXT).flat().forEach((s) => lint(s)); assert.ok(hint(90));
  for (const t of TARGETS) assert.ok(share(cards, (c) => c.t === t) > 0.05); cards.forEach((c, i) => i && assert.notEqual(c.sig, cards[i - 1].sig));
  for (const b of [0, 90, 180, 270]) assert.ok(share(cards, (c) => c.base === b) > 0.15);
});
