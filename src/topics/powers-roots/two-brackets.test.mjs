// node --test src/topics/powers-roots/two-brackets.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, check, question, solvedLine, lesson, makeDeck, slips } from './two-brackets.js';
import { evaluate, eqQ, toQ, cleanText, seeded } from './pow-eval.mjs';

test('the SHOWN product equals v^e at v = 2, 3 (exact), and every step of the solved line too', () => {
  for (const it of ITEMS) for (const x of [2, 3]) {
    const want = toQ(BigInt(x) ** BigInt(it.e));
    assert.ok(eqQ(evaluate(question(it, 'y'), { y: x }), want), JSON.stringify(it));
    for (const p of solvedLine(it, 'y').split(' = ')) assert.ok(eqQ(evaluate(p, { y: x }), want), p);
  }
});
test('right answer ok; every usual mistake is a counted, clean message and never the right number', () => {
  assert.ok(ITEMS.length > 100);
  for (const it of ITEMS) {
    assert.deepEqual(check(it, 'x', [String(it.e)]), { ok: true });
    for (const w of [...Object.values(slips(it)), it.e + 1, it.e - 2]) {
      assert.notEqual(w, it.e);
      const r = check(it, 'x', [String(w)]); assert.ok(r.msg); cleanText(assert, r.msg);
    }
    cleanText(assert, solvedLine(it, 'x')); cleanText(assert, lesson(it));
  }
  assert.ok(check(ITEMS[0], 'x', ['']).empty); assert.ok(check(ITEMS[0], 'x', ['x']).note);
});
test('deck: no card twice within 10', () => {
  const d = makeDeck(seeded(3)); const last = [];
  for (let i = 0; i < 2000; i++) { const c = d(); assert.ok(!last.includes(c.it)); last.push(c.it); if (last.length > 10) last.shift(); }
});
