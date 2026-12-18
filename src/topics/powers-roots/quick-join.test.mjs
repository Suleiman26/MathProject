// node --test src/topics/powers-roots/quick-join.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, question, joinSolved, valueSolved, checkJoin, checkValue, lesson, fmt, makeDeck } from './quick-join.js';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';

const plain = (s) => s.replace(/,/g, '');
test('the SHOWN product = (a·b)^n = the stored value (BigInt), every solved piece too', () => {
  for (const it of ITEMS) {
    const want = { n: BigInt(it.a) ** BigInt(it.n) * BigInt(it.b) ** BigInt(it.n), d: 1n };
    assert.equal(want.n, it.v);
    assert.ok(eqQ(evaluate(question(it), {}), want));
    for (const p of [...joinSolved(it).split(' = '), ...valueSolved(it).split(' = ')]) assert.ok(eqQ(evaluate(plain(p), {}), want), p);
    assert.ok([10, 20, 50, 100, 1000].includes(it.c));
  }
  assert.ok(ITEMS.length >= 30, String(ITEMS.length));
});
test('answers: right (also typed with commas or spaces), counted mistakes with clean messages, notes not counted', () => {
  for (const it of ITEMS) {
    assert.deepEqual(checkJoin(it, [String(it.c)]), { ok: true });
    assert.deepEqual(checkValue(it, [String(it.v)]), { ok: true });
    assert.deepEqual(checkValue(it, [fmt(it.v)]), { ok: true });
    assert.deepEqual(checkValue(it, [fmt(it.v).replace(/,/g, ' ')]), { ok: true });
    for (const c of [it.a + it.b, it.c + 1, it.a]) if (c !== it.c) { const r = checkJoin(it, [String(c)]); assert.ok(r.msg); cleanText(assert, r.msg); }
    for (const x of [it.c * it.n, it.v * 10n, it.v / 10n, it.v + 1n]) if (BigInt(x) !== it.v) { const r = checkValue(it, [String(x)]); assert.ok(r.msg, String(x)); cleanText(assert, r.msg); }
    cleanText(assert, lesson(it));
  }
  assert.ok(checkValue(ITEMS[0], ['']).empty);
  assert.ok(checkValue(ITEMS[0], ['1.5']).note);
});
test('deck: no card twice within 10', () => {
  const d = makeDeck(seeded(3)); const last = [];
  for (let i = 0; i < 2000; i++) { const c = d(); assert.ok(!last.includes(c.it)); last.push(c.it); if (last.length > 10) last.shift(); assert.equal(c.steps.length, 2); }
});

test('review fix: the zeros message never says "3 times 100" (= 300) gives 6 zeros', () => {
  for (const it of ITEMS) for (const x of [10n, 100n, 1000n, 10n ** 7n]) {
    const m = checkValue(it, [x.toString()]).msg; if (!m) continue;
    cleanText(assert, m); assert.ok(!/פעמים \[\[\d+\]\] נותן/.test(m), m);
  }
});
