// node --test src/topics/powers-roots/dec-ten.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { decOf, powOf, readDec, solvedX, solvedV, checkX, checkV, lesson, makeDeck } from './dec-ten.js';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';

test('every shown number equals its power and every solved piece is equal (exact BigInt)', () => {
  for (let e = -6; e <= 4; e++) {
    const v = evaluate(powOf(e), {});
    assert.ok(eqQ(evaluate(decOf(e), {}), v), decOf(e));
    for (const p of solvedX(e).split(' = ')) assert.ok(eqQ(evaluate(p, {}), v), p);
    for (const p of solvedV(e).split(' = ')) assert.ok(eqQ(evaluate(p, {}), v), p);
    cleanText(assert, solvedX(e)); cleanText(assert, solvedV(e));
  }
  cleanText(assert, lesson());
});
test('the decimal reader: 0.01, .01, 0,01, 0.010 are 1/100; junk is not a number', () => {
  for (const s of ['0.01', '.01', '0,01', ' 0.010 ', '0.0100']) { const v = readDec(s); assert.equal(v.n * 100n, v.d, s); }
  for (const s of ['0.0.1', '1/100', '10^-2', 'a', '.', '-']) assert.ok(Number.isNaN(readDec(s)), s);
  assert.equal(readDec(''), '');
  assert.deepEqual(readDec('-100'), { n: -100n, d: 1n });
});
test('right answers ok in every form; counted mistakes get their own message; junk a note', () => {
  for (let e = -6; e <= 4; e++) {
    assert.deepEqual(checkX(e, [String(e)]), { ok: true });
    assert.deepEqual(checkV(e, [decOf(e)]), { ok: true });
    if (e < 0) { assert.deepEqual(checkV(e, [decOf(e).slice(1)]), { ok: true }); assert.deepEqual(checkV(e, [decOf(e).replace('.', ',')]), { ok: true }); }
    for (const x of [-e, e + 1, e - 1, 7]) if (x !== e) { const r = checkX(e, [String(x)]); assert.ok(r.msg, `${e} ${x}`); cleanText(assert, r.msg); }
    for (const s of [decOf(e + 1), decOf(e - 1), `-${decOf(e)}`, decOf(-e), '2', '0.02']) if (s !== decOf(e)) { const r = checkV(e, [s]); assert.ok(r.msg, `${e} ${s}`); cleanText(assert, r.msg); }
    assert.ok(checkX(e, ['0.5']).note); assert.ok(checkV(e, ['1/100']).note); assert.ok(checkV(e, ['']).empty);
  }
  assert.ok(checkX(-3, ['-2']).msg.includes('כולל ה-1'));
  assert.ok(checkV(-2, ['-0.01']).msg.includes('לא הופך את המספר לשלילי'));
});
test('deck: a quarter of the steps have a non-negative exponent; the two steps differ; no card twice within 10', () => {
  const d = makeDeck(seeded(13)); const N = 6000; let pos = 0; const last = [];
  for (let i = 0; i < N; i++) {
    const c = d(); const { x, v } = c.it; assert.notEqual(x, v); if (x >= 0) pos++; if (v >= 0) pos++;
    const k = `${x},${v}`; assert.ok(!last.includes(k)); last.push(k); if (last.length > 10) last.shift();
  }
  assert.ok(Math.abs(pos / (2 * N) - 0.25) < 0.03, String(pos / (2 * N)));
  console.log(`dec-ten: non-negative exponent on ${(pos / (2 * N)).toFixed(3)} of the steps`);
});

test('review fix: a wrong exponent never prints the answer on the first try; the note example is never an answer', () => {
  for (let e = -6; e <= 6; e++) for (let x = -8; x <= 8; x++) {
    if (x === e) continue;
    const m = checkX(e, [String(x)]).msg; if (!m) continue;
    if (e > 0) { assert.ok(!m.includes(`10^{${e}}`) && !m.includes(`10^${e}`), m); assert.ok(!/ואחריו 1 אפסים/.test(m), m); }
  }
  const nv = checkV(2, ['1/100']); assert.ok(nv.note && !/0\.01|100/.test(nv.note), JSON.stringify(nv));
});
