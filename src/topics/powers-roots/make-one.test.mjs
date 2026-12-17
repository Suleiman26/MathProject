// node --test src/topics/powers-roots/make-one.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, KINDS, total, check, filled, solvedLine, makeDeck, lesson } from './make-one.js';

const clean = (s) => { assert.ok(!/undefined|NaN|null/.test(s), s); assert.ok(!/ {2}/.test(s), s); assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s); };
// independent: the exponent of the whole fraction, read from the card's own numbers
function indep(it, k) {
  switch (it.kind) {
    case 'P1': return (it.a + k) - it.c;
    case 'P2': return it.a * k - it.c;
    case 'P3': return it.a - (k + it.b);
    case 'P4': return (it.a + it.b) - k;
    default: return k * it.b - it.c;
  }
}
test('every card: the answer makes the total exponent 0, and only it', () => {
  for (const it of ITEMS) {
    assert.equal(indep(it, it.ans), 0);
    assert.equal(total(it, it.ans)[1], 0);
    assert.deepEqual(check(it, 'x', String(it.ans)), { ok: true });
    for (let k = -3; k <= 40; k++) {
      if (k === it.ans) continue;
      assert.equal(total(it, k)[1], indep(it, k));
      const m = check(it, 'x', String(k)); assert.ok(m.msg); clean(m.msg);
    }
    clean(solvedLine(it, 'x')); clean(filled(it, 'x', '?'));
  }
});
test('the answer is never a number shown on the card', () => {
  for (const it of ITEMS) for (const n of [it.a, it.b, it.c].filter((x) => x !== undefined)) assert.notEqual(n, it.ans, JSON.stringify(it));
});
test('all five patterns appear, the deck rotates them and avoids repeats', () => {
  for (const k of KINDS) assert.ok(ITEMS.some((it) => it.kind === k), k);
  let r = 3; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  const d = makeDeck(rnd); const cnt = {}; let lastK = null; const seen = [];
  for (let i = 0; i < 3000; i++) {
    const c = d(); cnt[c.it.kind] = (cnt[c.it.kind] || 0) + 1;
    assert.notEqual(c.it.kind, lastK); lastK = c.it.kind;
    assert.ok(!seen.slice(-10).includes(c.it)); seen.push(c.it);
  }
  for (const k of KINDS) assert.ok(cnt[k] > 450, JSON.stringify(cnt));
  clean(lesson('x'));
  assert.ok(check(ITEMS[0], 'x', '').empty); assert.ok(check(ITEMS[0], 'x', '3.5').note);
});
