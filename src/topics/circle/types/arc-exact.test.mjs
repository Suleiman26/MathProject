// node --test src/topics/circle/types/arc-exact.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, CARDS, ANGLES, TEXT, spec, ask1, ask2, check2, msg2, solved1, solved2, lesson, part } from './arc-exact.js';
import { seeded } from './circ-kit.js';
import { lint, noStop, sample, share, passes } from './circ-testkit.mjs';
import { checkSlide } from '../../../components/slide/slide-testkit.mjs';

const N = 3000, cards = sample(makeDeck, seeded(33), N);
const pis = (s) => { const m = /^([\d.]*)π$/.exec(s); return m ? Number(m[1] || 1) : NaN; };
const maths = (s) => [...s.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
test('step 1: one right place of 21, true messages, nothing leaks', () => {
  const out = checkSlide({
    makeDeck: () => makeDeck(seeded(5)), n: N,
    spec: (it) => ({
      ...spec(it), says: `בזווית ${it.a}°`, other: { ...it, a: it.a === 330 ? 30 : it.a + 15 },
      truth: (v, m) => { const [a, c, w] = maths(m); return a === `${v}°` && Math.abs(pis(c) - (it.r * v) / 180) < 1e-9 && pis(w) === it.arc && pis(c) !== it.arc; },
    }),
  });
  console.log('cir-5-1-d', JSON.stringify(out)); assert.equal(out.places, 21); assert.ok(CARDS.length >= 150, CARDS.length);
  for (const it of cards) {
    const [r, c] = maths(ask1(it)); assert.equal((Number(r) * it.a) / 180, pis(c)); assert.ok(Math.abs(it.start - it.a) >= 30 && ANGLES.includes(it.start));
    assert.equal(spec(it).pic({ v: it.a, tested: null, over: false }).arc, null); assert.equal(spec(it).pic({ v: 90, tested: 60, over: false }).tested, 60);
  }
});
test('the start gives nothing away: no fixed number of presses is right often', () => {
  const by = {}; for (const it of cards) { const k = (it.a - it.start) / 15; by[k] = (by[k] || 0) + 1; }
  assert.ok(Math.max(...Object.values(by)) / N < 0.12); assert.ok(Math.max(...ANGLES.map((a) => share(cards, (c) => c.a === a))) < 0.25);
});
test('step 2: the right angle from the shown text, every message true', () => {
  const hit = {};
  for (const it of cards) {
    const [c, k] = maths(ask2(it)), up = /גדול/.test(ask2(it)), kk = Number(/\[\[(\d)\]\]\?$/.exec(ask2(it))[1]);
    const r2 = up ? it.r * kk : it.r / kk, a2 = (pis(c) * 180) / r2; assert.ok(k); assert.ok(Number.isInteger(r2) && Number.isInteger(a2) && a2 >= 10 && a2 <= 330);
    assert.ok(passes(check2(it, [String(a2)]))); assert.ok(passes(check2(it, [`${a2}°`])));
    const tries = { same: it.a, 'the other way': up ? it.a * kk : it.a / kk, half: it.a / 2, twice: it.a * 2, 'the rest': 360 - it.a, sixty: 60, odd: 33.3, tiny: 0.01, full: 360, far: 5000, zero: 0 };
    for (const [n, v] of Object.entries(tries)) {
      if (Math.abs(v - a2) < 1e-9) { hit[n] = (hit[n] || 0) + 1; continue; }
      const { ok, msgs } = check2(it, [String(v)]); assert.deepEqual(ok, [false]); const m = msgs[0]; lint(m, { fb: true }); noStop(m);
      assert.ok(!m.includes(`[[${a2}°]]`) , m);
      if (v <= 0 || v >= 360) continue;
      const g = maths(m), arc = (r2 * v) / 180; assert.equal(Number(g[0]), r2);
      if (g.length === 4) assert.ok(Math.abs(pis(g[2]) - arc) < 1e-9 && pis(g[3]) === it.arc, m);
      else assert.ok(/ארוכה/.test(m) === (arc > it.arc), m);
    }
    [ask1(it), ask2(it), solved1(it), solved2(it), lesson(it)].forEach((s) => { lint(s); noStop(s); });
    const f = /^\{(\d+)\|(\d+)\}$/.exec(part(it.a)); assert.equal((360 * f[1]) / f[2], it.a);
  }
  const out = Object.fromEntries(Object.entries(hit).map(([k, v]) => [k, +(v / N).toFixed(3)])); console.log('cir-5-1-d step 2 shortcuts', JSON.stringify(out));
  for (const v of Object.values(out)) assert.ok(v < 0.4);
});
test('his card first', () => {
  const it = makeDeck(seeded(1))(); assert.deepEqual([it.r, it.a, it.arc, it.r2, it.a2], [9, 120, 6, 18, 60]);
  assert.equal(solved1(it), 'היקף המעגל הוא [[18π]], והקשת היא [[{1|3}]] ממנו: [[120°]]'); assert.match(solved2(it), /\[\[\{120°\|2\} = 60°\]\]$/);
  assert.match(msg2(it, 240), /\[\[24π\]\], ולא \[\[6π\]\]/);
  Object.values(TEXT).forEach((s) => lint(s));
});
