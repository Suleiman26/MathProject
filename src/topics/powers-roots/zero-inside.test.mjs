// node --test src/topics/powers-roots/zero-inside.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, KINDS, solvedLine, check, lesson, makeDeck } from './zero-inside.js';
import { evaluate, eqQ, toQ, cleanText, seeded } from './pow-eval.mjs';

const swap0 = (q, to) => q.replace(/(\([^)]*\)|\d+)\^0/g, (m, b) => (to === 'base' ? b : '0'));
test('the SHOWN question and every chain piece equal the stored value (BigInt); the 0 / base readings are right too', () => {
  for (const it of ITEMS) {
    const want = toQ(it.val);
    assert.ok(eqQ(evaluate(it.q, {}), want), it.q);
    for (const p of solvedLine(it).split(' = ')) assert.ok(eqQ(evaluate(p, {}), want), p);
    assert.ok(eqQ(evaluate(swap0(it.q, 'zero'), {}), toQ(it.zero)), `zero ${it.q}`);
    assert.ok(eqQ(evaluate(swap0(it.q, 'base'), {}), toQ(it.base)), `base ${it.q}`);
    assert.notEqual(it.zero, it.val); assert.notEqual(it.base, it.val); assert.notEqual(it.zero, it.base);
    assert.equal((it.q.match(/\^0/g) || []).length, 1);
    assert.ok(Math.abs(it.val) <= 9999 && Math.abs(it.base) <= 9999);
  }
});
test('right ok; 0-reading, base-reading and others counted with their own message; junk is a note', () => {
  for (const it of ITEMS) {
    assert.deepEqual(check(it, [String(it.val)]), { ok: true });
    assert.deepEqual(check(it, [` ${it.val} `]), { ok: true });
    const m0 = check(it, [String(it.zero)]).msg, mb = check(it, [String(it.base)]).msg, mo = check(it, [String([it.val + 1, it.val - 1, it.val + 2].find((x) => x !== it.zero && x !== it.base))]).msg;
    assert.ok(m0 && mb && mo); assert.ok(m0.includes('לא 0')); assert.notEqual(m0, mb); assert.notEqual(mb, mo);
    for (const s of [m0, mb, mo, solvedLine(it), lesson(it)]) cleanText(assert, s);
    assert.ok(check(it, ['2.5']).note); assert.ok(check(it, ['']).empty);
  }
});
test('deck: every kind about a fifth, no item twice within 10', () => {
  const d = makeDeck(seeded(7)); const N = 5000; const k = {}; const last = [];
  for (let i = 0; i < N; i++) { const { it } = d(); k[it.kind] = (k[it.kind] || 0) + 1; assert.ok(!last.includes(it)); last.push(it); if (last.length > 10) last.shift(); }
  for (const x of KINDS) assert.ok(Math.abs(k[x] / N - 0.2) < 0.03, x);
});

test('review fix: (−a)⁰ read as −1 gets its own message on every N card', () => {
  for (const it of ITEMS.filter((x) => x.kind === 'N')) {
    assert.ok(![it.val, it.zero, it.base].includes(it.neg1));
    const m = check(it, [String(it.neg1)]).msg; assert.match(m, /לא \[\[-1\]\]/); cleanText(assert, m);
  }
});
