// node --test src/topics/powers-roots/two-let-div.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, PAIRS, question, result, solvedLine, check, lesson, makeDeck } from './two-let-div.js';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';

test('the SHOWN quotient (÷ and fraction) = the shown result at two letter pairs (exact); solved pieces too', () => {
  for (const it of ITEMS) for (const L of PAIRS) for (const frac of [false, true]) for (const [p, q] of [[2n, 3n], [5n, 7n]]) {
    const vars = { [L[0]]: p, [L[1]]: q };
    const want = evaluate(result(it, L), vars);
    assert.ok(eqQ(evaluate(question(it, L, frac), vars), want), question(it, L, frac));
    for (const s of solvedLine(it, L, frac).split(' = ')) assert.ok(eqQ(evaluate(s, vars), want), s);
    assert.ok(it.res.every((e) => e >= 1)); assert.equal(it.bot[it.silent], 1);
    assert.ok(!question(it, L, frac).includes('^1'));
  }
});
test('right ok; "copy the numerator exponent for the silent letter" is caught with its own message; all clean', () => {
  for (const it of ITEMS) {
    const L = ['x', 'y'];
    assert.deepEqual(check(it, L, it.res.map(String)), { ok: true });
    const slip = it.res.slice(); slip[it.silent] = it.top[it.silent];
    const m = check(it, L, slip.map(String)).msg; assert.ok(m && m.includes('יש לו מעריך'), m);
    for (const a of [it.res[0], it.top[0] + it.bot[0], it.res[1], 1]) for (const b of [it.res[1], it.top[1] + it.bot[1], it.res[0], it.top[1]]) {
      if (a === it.res[0] && b === it.res[1]) continue;
      const r = check(it, L, [String(a), String(b)]); assert.ok(r.msg); cleanText(assert, r.msg);
    }
    cleanText(assert, solvedLine(it, L, true)); cleanText(assert, lesson(it, L));
  }
});
test('deck: silent letter first/second near 50/50, ÷ / fraction near 50/50, no item twice within 10', () => {
  const d = makeDeck(seeded(8)); const N = 4000; let s0 = 0, fr = 0; const last = [];
  for (let i = 0; i < N; i++) { const k = d(); if (k.it.silent === 0) s0++; if (k.frac) fr++; assert.ok(!last.includes(k.it)); last.push(k.it); if (last.length > 10) last.shift(); }
  assert.ok(Math.abs(s0 / N - 0.5) < 0.03 && Math.abs(fr / N - 0.5) < 0.03, `${s0} ${fr}`);
});
