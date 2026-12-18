// node --test src/topics/powers-roots/zero-exp.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, ZERO, filled, question, solvedLine, check, lesson, makeDeck } from './zero-exp.js';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';

const holds = (it, e) => { const [l, r] = filled(it, e).split(' = '); return eqQ(evaluate(l, {}), evaluate(r, {})); };
test('the answer makes the SHOWN equality true (BigInt), and no other exponent 0–30 does; the solved chain is equal all along', () => {
  for (const it of ITEMS) {
    assert.ok(question(it).includes('^{?}'));
    assert.ok(holds(it, it.ans), question(it));
    for (let e = 0; e <= 30; e++) if (e !== it.ans) assert.ok(!holds(it, e), `${question(it)} also ${e}`);
    for (let e = -30; e < 0; e++) assert.ok(!holds(it, e), `${question(it)} also ${e}`);
    const parts = solvedLine(it).split(' = '); const v = evaluate(parts[0], {});
    for (const p of parts) assert.ok(eqQ(evaluate(p, {}), v), p);
    assert.equal(ZERO.includes(it.kind), it.ans === 0);
  }
});
test('right ok; 0, 1, the seen exponent and others counted with a message; junk a note', () => {
  for (const it of ITEMS) {
    assert.deepEqual(check(it, [String(it.ans)]), { ok: true });
    for (const x of [0, 1, it.n, it.ans + 1, -1]) if (x !== it.ans) { const r = check(it, [String(x)]); assert.ok(r.msg, JSON.stringify([it, x])); cleanText(assert, r.msg); }
    assert.ok(check(it, ['x']).note); assert.ok(check(it, ['']).empty);
    cleanText(assert, solvedLine(it)); cleanText(assert, lesson(it));
  }
});
test('guessing: "always 0" ≈ 50%, "copy the exponent" and the look rule lower; no item twice within 10', () => {
  const d = makeDeck(seeded(3)); const N = 8000; let z = 0, seen = 0, one = 0, look = 0; const last = [];
  for (let i = 0; i < N; i++) {
    const { it } = d();
    if (it.ans === 0) z++; if (it.kind === 'D' || it.kind === 'F') seen++; if (it.ans === 1) one++;
    // look rule: the result is unchanged → 0; the result is 1 → copy the first exponent you see
    const guess = it.rhs !== '1' ? 0 : (it.kind === 'G' ? it.n : it.kind === 'T' ? it.m : it.n);
    if (guess === it.ans) look++;
    assert.ok(!last.includes(it)); last.push(it); if (last.length > 10) last.shift();
  }
  assert.ok(Math.abs(z / N - 0.5) < 0.03, String(z / N)); assert.ok(seen / N < 0.3); assert.ok(look / N < 0.6); assert.equal(one, 0);
  console.log(`zero-exp: always-0 ${(z / N).toFixed(3)}, copy-the-exponent ${(seen / N).toFixed(3)}, look rule ${(look / N).toFixed(3)}`);
});

test('review fix: kind Z never says "the exponent (החזקה) must be 1"; the lesson is true for every card', () => {
  for (const it of ITEMS.filter((x) => x.kind === 'Z')) for (const x of [1, 2, it.b]) {
    const m = check(it, [String(x)]).msg; if (m) assert.ok(!/החזקה צריכה להיות 1/.test(m), m);
  }
  assert.ok(ITEMS.every((it) => it.b > 1)); assert.match(lesson(), /גדול מ-1/);
});
