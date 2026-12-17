// node --test src/topics/powers-roots/area-side.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, area, side, answer, solvedLine, check, lesson, makeDeck } from './area-side.js';
import { evaluate, eqQ, toQ, cleanText, seeded } from './pow-eval.mjs';

test('the SHOWN area = shown side · answer at v = 2, 3 (exact); every solved piece equals the answer', () => {
  for (const it of ITEMS) for (const x of [2n, 3n]) {
    const A = evaluate(area(it, 'x'), { x }), S = evaluate(side(it, 'x'), { x }), R = evaluate(answer(it, 'x'), { x });
    assert.ok(eqQ(A, evaluate(`(${side(it, 'x')}) · (${answer(it, 'x')})`, { x })), JSON.stringify(it));
    assert.ok(eqQ(R, toQ(BigInt(it.c) * x ** BigInt(it.b))));
    for (const p of solvedLine(it, 'x').split(' = ')) assert.ok(eqQ(evaluate(p, { x }), R), p);
    assert.ok(S.n > 0n);
  }
});
test('look rules never win: subtract the coefficients, divide the exponents', () => {
  for (const it of ITEMS) {
    assert.notEqual(it.A - it.w, it.c); assert.notEqual(it.E / it.a, it.b);
  }
});
test('right answer ok; wrong ones counted and clean; coefficient first', () => {
  for (const it of ITEMS) {
    assert.deepEqual(check(it, 'x', [String(it.c), String(it.b)]), { ok: true });
    for (const c of [it.c, it.A - it.w, it.A, it.c + 1]) for (const e of [it.b, it.E + it.a, it.E, it.b + 1]) {
      if (c === it.c && e === it.b) continue;
      const r = check(it, 'x', [String(c), String(e)]); assert.ok(r.msg, JSON.stringify([it, c, e])); cleanText(assert, r.msg);
      if (c !== it.c) assert.ok(!r.msg.startsWith('המקדם נכון'));
    }
    cleanText(assert, solvedLine(it, 'x')); cleanText(assert, lesson(it));
  }
});
test('deck: length/width near 50/50, no item twice within 10', () => {
  const d = makeDeck(seeded(3)); const N = 4000; let L = 0; const last = [];
  for (let i = 0; i < N; i++) { const k = d(); if (k.asked === 'L') L++; assert.ok(!last.includes(k.it)); last.push(k.it); if (last.length > 10) last.shift(); }
  assert.ok(Math.abs(L / N - 0.5) < 0.03, String(L / N));
});
