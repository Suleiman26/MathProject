// node --test src/topics/powers-roots/zero-sub.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, check1, check2, question, solved1, solved2, ask2, lesson, makeDeck, zeroPiece } from './zero-sub.js';
import { evaluate, eqQ, toQ, cleanText, seeded } from './pow-eval.mjs';

test('the SHOWN expression equals v^e at v = 2, 3, 7, and at v = c it equals the step-2 answer (exact)', () => {
  for (const it of ITEMS) {
    for (const x of [2, 3, 7]) {
      const want = toQ(BigInt(x) ** BigInt(it.e));
      assert.ok(eqQ(evaluate(question(it, 'x'), { x }), want), JSON.stringify(it));
      for (const p of solved1(it, 'x').split(' = ')) assert.ok(eqQ(evaluate(p, { x }), want), p);
    }
    const val = toQ(BigInt(it.val));
    assert.ok(eqQ(evaluate(question(it, 't'), { t: it.c }), val));
    for (const p of solved2(it, 't').split(' = ')) assert.ok(eqQ(evaluate(p, { t: it.c }), val), p);
  }
});
test('right answers ok; mistakes are counted, clean messages', () => {
  for (const it of ITEMS) {
    assert.deepEqual(check1(it, 'x', [String(it.e)]), { ok: true });
    assert.deepEqual(check2(it, 'x', [String(it.val)]), { ok: true });
    for (const w of [it.e + 1, it.a + it.b, it.e + it.z, it.a]) if (w !== it.e) { const r = check1(it, 'x', [String(w)]); assert.ok(r.msg); cleanText(assert, r.msg); }
    for (const w of [it.c * it.e, it.c + it.e, it.e ** it.c, 0, it.c, it.val + 1]) if (w !== it.val) { const r = check2(it, 'x', [String(w)]); assert.ok(r.msg); cleanText(assert, r.msg); }
    for (const s of [solved1(it, 'x'), solved2(it, 'x'), ask2(it, 'x'), zeroPiece(it, 'x')]) cleanText(assert, s);
  }
  cleanText(assert, lesson());
  assert.ok(check2(ITEMS[0], 'x', ['']).empty); assert.ok(check2(ITEMS[0], 'x', ['1/2']).note);
});
test('shortcuts: "c · e" is right only when e = 1 (≤ 8% of cards); e share as planned', () => {
  const d = makeDeck(seeded(9)); const N = 20000; let cxe = 0, plus = 0; const eN = [0, 0, 0, 0];
  for (let i = 0; i < N; i++) {
    const { it } = d(); eN[it.e]++;
    if (it.c * it.e === it.val) { cxe++; assert.equal(it.e, 1); }
    if (it.c + it.e === it.val) plus++;
  }
  assert.ok(cxe / N <= 0.08, String(cxe / N)); assert.ok(plus / N <= 0.05, String(plus / N));
  assert.ok(Math.abs(eN[0] / N - 0.1) < 0.02 && Math.abs(eN[2] / N - 0.45) < 0.02, eN.join());
  // review fix: step 2 checks nothing when e = 1 (copy the x) → rare; e = 0 (always 1) stays the rare surprise
  assert.ok(eN[1] / N < 0.08 && (eN[0] + eN[1]) / N < 0.18, eN.join());
});
