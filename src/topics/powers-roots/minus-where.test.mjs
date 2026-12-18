// node --test src/topics/powers-roots/minus-where.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { FORMS, ITEMS, expr, valueKey, keyMath, solvedLine, why, lesson, makeDeck } from './minus-where.js';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';

test('every SHOWN form, its solved pieces and its button equal (exact BigInt); the four buttons have four different values', () => {
  for (const { a, n } of ITEMS) {
    const A = a ** n;
    const vals = ['P', 'NP', 'S', 'NS'].map((k) => evaluate(keyMath(k, A), {}));
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(!eqQ(vals[i], vals[j]));
    for (const f of FORMS) {
      const v = evaluate(expr(f, a, n), {});
      assert.ok(eqQ(v, evaluate(keyMath(valueKey(f, n), A), {})), expr(f, a, n));
      for (const p of solvedLine(f, a, n).split(' = ')) assert.ok(eqQ(evaluate(p, {}), v), p);
      cleanText(assert, solvedLine(f, a, n));
      for (const k of ['P', 'NP', 'S', 'NS']) if (k !== valueKey(f, n)) { const m = why(f, a, n, k); assert.ok(m.length > 10); cleanText(assert, m); }
    }
  }
  cleanText(assert, lesson());
});
test('cards: F1, F2, F3 + F4 or F5, a right check per step; look rules near half, random ≈ 25%', () => {
  const d = makeDeck(seeded(5)); const N = 4000; let steps = 0, rnd = 0, r2 = 0, r3 = 0, even = 0; const rr = seeded(99);
  for (let i = 0; i < N; i++) {
    const c = d(); const { a, n } = c.it; if (n % 2 === 0) even++;
    assert.deepEqual(c.forms.slice().sort().slice(0, 3), ['F1', 'F2', 'F3']);
    assert.equal(c.choices.length, 4);
    c.forms.forEach((f, j) => {
      const s = c.steps[j]; const want = valueKey(f, n); steps++;
      assert.deepEqual(s.check(want), { ok: true });
      for (const k of ['P', 'NP', 'S', 'NS']) if (k !== want) assert.ok(s.check(k).msg);
      if (c.choices[Math.floor(rr() * 4)].key === want) rnd++;
      const e = expr(f, a, n);
      const g2 = (e.includes('-') ? 'N' : '') + (e.includes('{-') ? 'S' : 'P');            // any minus → negative; exponent minus → fraction
      const g3 = valueKey(f === 'F1' ? 'F0' : f === 'F3' ? 'F2' : f === 'F4' ? 'F5' : f, n); // ignore the minus in the exponent
      if (g2 === want) r2++; if ((f === 'F1' ? 'P' : g3) === want) r3++;
    });
  }
  assert.ok(Math.abs(even / N - 0.5) < 0.04);
  assert.ok(Math.abs(rnd / steps - 0.25) < 0.02, String(rnd / steps));
  assert.ok(r2 / steps < 0.56, String(r2 / steps)); assert.ok(r3 / steps < 0.45, String(r3 / steps));
  console.log(`minus-where: random ${(rnd / steps).toFixed(3)}, "any minus negative" ${(r2 / steps).toFixed(3)}, "ignore exponent minus" ${(r3 / steps).toFixed(3)}`);
});

test('review fix: on (−a)^{−n} the sign message names the exponent as it is on screen, −n', () => {
  let seen = 0;
  for (const n of [2, 3]) for (const key of ['P', 'NP', 'S', 'NS']) {
    const m = why('F3', 2, n, key); if (/המעריך \[\[/.test(m)) { seen++; assert.ok(m.includes(`המעריך [[-${n}]]`), m); }
  }
  assert.ok(seen >= 2);
});
