// node --test src/topics/powers-roots/frac-neg.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, question, solvedLine, check, whole, lesson, makeDeck } from './frac-neg.js';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';

const Qv = (n, d) => evaluate(`{${n}|${d}}`.replace('{-', '-{'), {});
test('the SHOWN question and every solved piece equal the stored value (exact BigInt fractions)', () => {
  for (const it of ITEMS) {
    const want = Qv(it.num, it.den);
    assert.ok(eqQ(evaluate(question(it), {}), want), question(it));
    for (const p of solvedLine(it).split(' = ')) assert.ok(eqQ(evaluate(p, {}), want), `${p} in ${solvedLine(it)}`);
    assert.equal(want.d, BigInt(it.den)); // already in lowest terms
  }
});
test('right forms ok (equal fraction, minus below); not flipped / made negative / b·n / half raised counted, clean', () => {
  for (const it of ITEMS) {
    const { a, b, n } = it;
    if (whole(it)) {
      assert.deepEqual(check(it, [String(it.num)]), { ok: true });
      for (const x of [-it.num, it.num + 1, b * n]) if (x !== it.num) { const r = check(it, [String(x)]); assert.ok(r.msg); cleanText(assert, r.msg); }
    } else {
      assert.deepEqual(check(it, [String(it.num), String(it.den)]), { ok: true });
      assert.deepEqual(check(it, [String(it.num * 2), String(it.den * 2)]), { ok: true });
      if (it.num < 0) assert.deepEqual(check(it, [String(-it.num), String(-it.den)]), { ok: true });
      const notFlip = check(it, [String(a ** n), String(b ** n)]).msg;
      assert.ok(notFlip && notFlip.includes('הופך את השבר'));
      for (const w of [[-it.num, it.den], [b * n, a * n], [b ** n, a], [it.num + 1, it.den]]) {
        if (w[0] * it.den === it.num * w[1]) continue;
        const r = check(it, w.map(String)); assert.ok(r.msg, JSON.stringify([it, w])); cleanText(assert, r.msg);
      }
      assert.ok(check(it, ['1', '0']).note);
    }
    if (n === 1 && !whole(it)) for (const w of [[a, b], [-it.num, it.den], [it.num + 1, it.den]]) { const m = check(it, w.map(String)).msg; if (m) assert.ok(!m.includes(`{${b}|${a}}`), m); } // never gives the answer away
    cleanText(assert, solvedLine(it)); cleanText(assert, lesson(it));
  }
});
test('deck: values > 1 on 55–70% (not always), negative values ≈ 10%, no item twice within 10', () => {
  const d = makeDeck(seeded(9)); const N = 8000; let big = 0, negs = 0; const last = [];
  for (let i = 0; i < N; i++) {
    const { it } = d(); if (it.num > it.den) big++; if (it.num < 0) negs++;
    assert.ok(!last.includes(it)); last.push(it); if (last.length > 10) last.shift();
  }
  assert.ok(big / N > 0.55 && big / N < 0.7, String(big / N)); assert.ok(Math.abs(negs / N - 0.1) < 0.025, String(negs / N));
  console.log(`frac-neg: value > 1 on ${(big / N).toFixed(3)}, negative ${(negs / N).toFixed(3)}`);
});

test('review fix: "flipped but not raised" gets its own diagnosis (never "b^n is not b · n"); always two boxes', () => {
  for (const it of ITEMS) {
    const { a, b, n } = it;
    if (n > 1) {
      const m = check(it, [String(b), String(a)]).msg;
      assert.match(m, /הפכתם את השבר, ועכשיו מעלים בחזקה/, JSON.stringify(it)); assert.ok(!/ לא \[\[/.test(m), m); cleanText(assert, m);
    }
    if (whole(it)) { assert.ok(check(it, [String(it.num), '1']).ok); assert.ok(check(it, [String(it.num), '']).ok); }
    else { const r = check(it, [String(it.num), '']); assert.ok(r.msg && !r.ok, JSON.stringify(r)); } // a whole number on a fraction card: counted
    cleanText(assert, lesson(it));
    if (it.kind === 'N') assert.ok(!/לא הופך את התוצאה לשלילית/.test(lesson(it)));
  }
  const d = makeDeck(seeded(3));
  for (let i = 0; i < 300; i++) assert.equal(d().steps[0].row[1].t, 'frac');
});
