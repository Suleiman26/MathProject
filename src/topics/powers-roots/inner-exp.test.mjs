// node --test src/topics/powers-roots/inner-exp.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, left, question, solved, check, lesson, makeDeck } from './inner-exp.js';
import { evaluate, eqQ, toQ, cleanText, seeded } from './pow-eval.mjs';

test('the SHOWN equality holds with the answer at v = 2, 3 (exact), and every solved piece equals v^T', () => {
  for (const it of ITEMS) for (const x of [2n, 3n]) {
    const want = toQ(x ** BigInt(it.T));
    assert.ok(eqQ(evaluate(left(it, 'x', it.p), { x }), want), JSON.stringify(it));
    assert.ok(question(it, 'x').includes('^{?}'));
    const [ch, sum] = solved(it, 'x');
    for (const p of ch.split(' = ')) assert.ok(eqQ(evaluate(p, { x }), want), p);
    const [l, rr] = sum.split(' = '); assert.ok(eqQ(evaluate(l, {}), evaluate(rr, {})), sum);
    assert.equal(rr, String(it.T));
  }
});
test('the answer is the ONLY exponent that works (unique), and the look rules never give it', () => {
  for (const it of ITEMS) {
    for (let e = -3; e <= 12; e++) if (e !== it.p) assert.notEqual(it.k * e + it.add, it.T);
    const shortcuts = [it.T - it.add, Math.floor(it.T / it.k), it.T - it.k - it.add, it.T - it.k, it.T - it.add - it.k, it.T / it.k];
    for (const s of shortcuts) assert.notEqual(s, it.p, JSON.stringify([it, s]));
  }
});
test('right answer ok; every wrong answer is a counted, clean message; notes for non-numbers', () => {
  for (const it of ITEMS) {
    assert.deepEqual(check(it, 'x', [String(it.p)]), { ok: true });
    for (const e of [it.T - it.add, it.T - it.k - it.add, it.p + 1, it.p - 1, 0, -2, 40]) {
      if (e === it.p) continue;
      const r = check(it, 'x', [String(e)]); assert.ok(r.msg, JSON.stringify([it, e])); cleanText(assert, r.msg);
    }
    cleanText(assert, lesson(it)); for (const s of solved(it, 'x')) cleanText(assert, s);
  }
  assert.ok(check(ITEMS[0], 'x', ['']).empty); assert.ok(check(ITEMS[0], 'x', ['2.5']).note);
});
test('deck: forms near 40/30/30, no item twice within 10, never the same letter twice in a row', () => {
  const d = makeDeck(seeded(5)); const N = 6000; const c = { A: 0, B: 0, C: 0 }; const last = []; let lv = null;
  for (let i = 0; i < N; i++) {
    const k = d(); c[k.it.form]++; assert.ok(!last.includes(k.it)); last.push(k.it); if (last.length > 10) last.shift();
    assert.notEqual(k.v, lv); lv = k.v;
  }
  assert.ok(Math.abs(c.A / N - 0.4) < 0.03 && Math.abs(c.B / N - 0.3) < 0.03, JSON.stringify(c));
});
