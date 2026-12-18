// node --test src/topics/powers-roots/zero-end.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, question, solved1, solved2, slips, check1, check2, lesson, makeDeck, pickC } from './zero-end.js';
import { evaluate, eqQ, toQ, cleanText, seeded } from './pow-eval.mjs';

test('the SHOWN expression = v^e at v = 2, 3 (exact); every solved piece too; no zero written in the question', () => {
  for (const it of ITEMS) for (const x of [2n, 3n]) {
    const want = toQ(x ** BigInt(it.e));
    assert.ok(eqQ(evaluate(question(it, 'x'), { x }), want), question(it, 'x'));
    for (const p of solved1(it, 'x').split(' = ')) assert.ok(eqQ(evaluate(p, { x }), want), p);
    assert.ok(!/\^\{?0\}?/.test(question(it, 'x')) && it.d >= 2);
    assert.ok(!/= 1$/.test(solved1(it, 'x'))); // step 1 never gives the value of step 2 away
  }
});
test('every form appears for e = 0; slips never equal e; checks: right ok, wrong counted and clean', () => {
  for (const f of ['F1', 'F2', 'F3', 'F4']) assert.ok(ITEMS.some((it) => it.form === f && it.e === 0), f);
  for (const it of ITEMS) {
    for (const [x] of slips(it)) assert.notEqual(x, it.e);
    assert.deepEqual(check1(it, 'x', [String(it.e)]), { ok: true });
    for (const [x] of slips(it).concat([[it.e + 1], [-1]])) { const r = check1(it, 'x', [String(x)]); assert.ok(r.msg); cleanText(assert, r.msg); }
    for (let c = 2; c <= 5; c++) {
      const val = c ** it.e;
      assert.deepEqual(check2(it, 'x', c, [String(val)]), { ok: true });
      for (const x of [0, c, c * it.e, it.e ** c, c + it.e, val + 1]) if (x !== val) { const r = check2(it, 'x', c, [String(x)]); assert.ok(r.msg); cleanText(assert, r.msg); }
      const [l, rr] = solved2(it, 'x', c).split(' = '); assert.ok(eqQ(evaluate(l, { x: BigInt(c) }), evaluate(rr, {})));
    }
    cleanText(assert, lesson(it, 'x')); cleanText(assert, solved1(it, 'x'));
  }
});
test('values: c^e ≤ 125, never c = e = 2', () => {
  const r = seeded(4);
  for (let e = 0; e <= 3; e++) for (let i = 0; i < 300; i++) { const c = pickC(e, r); assert.ok(c ** e <= 125 && !(c === 2 && e === 2)); }
});
test('deck: e = 0 on ~40% (the best constant guess), each other e ~20%, no item twice within 10', () => {
  const d = makeDeck(seeded(6)); const N = 8000; const by = [0, 0, 0, 0]; const last = [];
  for (let i = 0; i < N; i++) { const k = d(); by[k.it.e]++; assert.ok(!last.includes(k.it)); last.push(k.it); if (last.length > 10) last.shift(); }
  assert.ok(Math.abs(by[0] / N - 0.4) < 0.03 && by.slice(1).every((n) => Math.abs(n / N - 0.2) < 0.03), by.join(','));
  console.log(`zero-end: e shares ${by.map((n) => (n / N).toFixed(3)).join(' / ')}`);
});

test('review fix: e = 0 — the first wrong value does not print the answer 1; the second does; e = 1 cards have no copy step', () => {
  for (const it of ITEMS.filter((x) => x.e === 0)) for (const c of [2, 5, 7]) {
    const m0 = check2(it, 'x', c, [String(c)], 0).msg; assert.ok(!m0.includes('[[1]]') && !/שווה 1/.test(m0), m0); cleanText(assert, m0);
    assert.ok(check2(it, 'x', c, [String(c)], 1).msg.includes('[[1]]'));
  }
  const d = makeDeck(seeded(8));
  for (let i = 0; i < 400; i++) {
    const card = d(); assert.equal(card.steps.length, card.it.e === 1 ? 1 : 2);
    if (card.it.e === 0) { const s2 = card.steps[1]; const a = s2.check([String(card.c)]).msg, b = s2.check([String(card.c)]).msg; assert.ok(!a.includes('[[1]]') && b.includes('[[1]]')); }
  }
});
