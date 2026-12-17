/* node --test src/topics/powers-roots/root-line.test.mjs
   "שורש על הציר" (qtypes pr-4-1-d): accepted tenths checked against an independent BigInt bracket, every shown
   square exact (./pow-eval.mjs), messages true and clean, chance of a blind tap measured. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';
import { POOL, AMIN, AMAX, accepted, isRight, nearest, floorRoot, tenth, sq, sqLine, check, makeDeck, ask, lesson, TEXT } from './root-line.js';

const noStop = (t) => assert.ok(!/\]\]\./.test(t), `full stop after math: ${t}`);
const maths = (t) => [...t.matchAll(/\[\[(.*?)\]\]/g)].map((x) => x[1]);
const chainOk = (m) => { const p = m.split('=').map((s) => evaluate(s, {})); return p.every((v) => eqQ(v, p[0])); };
// independent: √N lies in [P/10, (P+1)/10) ⇔ P² ≤ 100N < (P+1)² (BigInt)
const bracket = (n) => { const N = 100n * BigInt(n); let P = 0n; while ((P + 1n) ** 2n <= N) P++; return Number(P); };

test('pool: non-squares 5…99 with √N in 2…10', () => {
  for (const n of POOL) { const a = floorRoot(n); assert.ok(a * a < n && n < (a + 1) ** 2 && a >= AMIN && a < AMAX); }
  assert.equal(POOL.length, 95 - 7);
});

test('accepted tenths = the two that bracket √N; nearest is one of them and truly nearer', () => {
  for (const n of POOL) {
    const P = bracket(n);
    assert.deepEqual(accepted(n), [P, P + 1]);
    const a = floorRoot(n);
    for (let Q = 10 * AMIN; Q <= 10 * AMAX; Q++) assert.equal(isRight(n, Q), Q === P || Q === P + 1, `${n} ${Q}`);
    const near = nearest(n);
    // |√N − near/10| < |√N − other/10| ⇔ compare 100N with the midpoint squared, done again in BigInt
    const mid2 = BigInt(2 * P + 1) ** 2n; const N4 = 400n * BigInt(n);
    assert.equal(near, N4 > mid2 ? P + 1 : P);
    assert.ok(P >= 10 * a && P + 1 <= 10 * a + 10);
  }
});

test('squares exact; every message true, clean and naming the right direction', () => {
  for (let P = 20; P <= 100; P++) {
    assert.ok(eqQ(evaluate(`${tenth(P)} · ${tenth(P)}`, {}), evaluate(sq(P), {})), `${P}`);
    assert.ok(chainOk(sqLine(P)), sqLine(P));
  }
  const traps = new Set();
  for (const n of POOL) {
    const a = floorRoot(n);
    for (const t of [ask(n, 0), ask(n, 1)]) { cleanText(assert, t); noStop(t); }
    for (let seg = AMIN; seg < AMAX; seg++) for (let j = 0; j <= 10; j++) {
      const P = 10 * seg + j;
      const r = check(n, P, seg);
      assert.equal(!!r.ok, isRight(n, P));
      cleanText(assert, r.msg); noStop(r.msg);
      for (const m of maths(r.msg)) if (m.includes('=')) assert.ok(chainOk(m), m);
      if (r.trap) traps.add(r.trap);
      if (r.trap === 'piece') assert.notEqual(seg, a);
      if (r.trap === 'low') assert.ok(P * P < 100 * n && seg === a);
      if (r.trap === 'high') assert.ok(P * P > 100 * n && seg === a);
    }
  }
  assert.deepEqual([...traps].sort(), ['high', 'low', 'piece']);
});

test('deck: idea first, two roots in different pieces; blind tap in the right piece ≈ 2/11', () => {
  const d = makeDeck(seeded(9), { idea: true });
  assert.deepEqual(d().ns, [50, 30]);
  let hit = 0, tries = 0;
  const r = seeded(4);
  for (let i = 0; i < 3000; i++) {
    const { ns } = d();
    assert.notEqual(floorRoot(ns[0]), floorRoot(ns[1]));
    for (const n of ns) { const a = floorRoot(n); const P = 10 * a + Math.floor(r() * 11); tries++; if (isRight(n, P)) hit++; }
  }
  const p = hit / tries;
  assert.ok(p < 0.22, `${p}`);
  console.log(`  pr-4-1-d shortcuts: a blind tap inside the right piece ${(p * 100).toFixed(1)}%; blind piece 1/8`);
  const l = lesson([50, 30], [71, 55]); cleanText(assert, l); noStop(l);
});

test('texts clean', () => { for (const v of Object.values(TEXT)) if (typeof v === 'string') { cleanText(assert, v); noStop(v); } });
