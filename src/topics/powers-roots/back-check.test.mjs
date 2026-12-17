// node --test src/topics/powers-roots/back-check.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, answer, check, makeDeck, solvedDiv, solvedMul, lesson, TEXT, DIV_SHARE } from './back-check.js';

const clean = (s) => { assert.ok(!/undefined|NaN|null/.test(s), s); assert.ok(!/ {2}/.test(s), s); assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s); };

test('every card: the answer passes both rows (independent: x^r · x^b = x^a by exponents)', () => {
  for (const it of ITEMS) {
    const r = answer(it);
    assert.ok(r >= 2 && r + it.b === it.a);
    assert.deepEqual(check(it, 'x', String(r), String(r)), { ok: true });
    for (const s of [solvedDiv(it, 'x'), solvedMul(it, 'x')]) clean(s);
  }
});
test('the named mistakes are never the answer, and each gets its own text', () => {
  for (const it of ITEMS) {
    const r = answer(it);
    if (it.div) assert.notEqual(it.a / it.b, r);
    assert.notEqual(it.a + it.b, r);
    for (const k of [it.a / it.b, it.a + it.b, it.b - it.a, r + 1, 0].filter(Number.isInteger)) {
      if (k === r) continue;
      const m = check(it, 'y', String(k), String(k));
      assert.ok(m.msg, `${it.a},${it.b},${k}`); clean(m.msg);
    }
    const d = check(it, 'y', String(r), String(r + 1)); assert.ok(d.msg && d.msg.includes('אותו מעריך'));
    if (it.div) assert.ok(check(it, 'x', String(it.a / it.b), String(it.a / it.b)).msg.includes('לא מחלקים'));
  }
});
test('empty / not a number are not counted', () => {
  const it = ITEMS[0];
  assert.deepEqual(check(it, 'x', '', '3'), { empty: true });
  assert.ok(check(it, 'x', '2.5', '2.5').note);
});
test('deck: b | a near its share, no repeats within 10, letters change', () => {
  let r = 7; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  const d = makeDeck(rnd); const seen = []; let div = 0, last = null;
  for (let i = 0; i < 4000; i++) {
    const c = d(); if (c.it.div) div++;
    assert.ok(!seen.slice(-10).includes(c.it)); seen.push(c.it);
    assert.notEqual(c.v, last); last = c.v;
  }
  assert.ok(Math.abs(div / 4000 - DIV_SHARE) < 0.03, String(div / 4000));
  clean(lesson()); clean(TEXT.intro);
});
