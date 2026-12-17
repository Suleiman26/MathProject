// node --test src/topics/powers-roots/who-bigger.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, winner, valueAt, check, compareLine, pickHint, lesson, makeDeck } from './who-bigger.js';

const clean = (s) => { assert.ok(!/undefined|NaN|null/.test(s), s); assert.ok(!/ {2}/.test(s), s); assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s); };
test('the winner is really bigger: independent at many x in the given range', () => {
  for (const it of ITEMS) {
    const l = winner(it) === it.hi ? it.lo : it.hi;
    const xs = it.big ? [1.01, 1.5, 2, 3, 10] : [0.01, 0.3, 0.5, 0.9, 0.99];
    for (const x of xs) assert.ok(x ** winner(it) > x ** l, JSON.stringify([it, x]));
    assert.ok(it.lo < 0, 'at least one negative exponent');
  }
});
test('step 2 values = x^e at the sample; right values pass, wrong ones are counted', () => {
  for (const it of ITEMS) {
    const x = it.big ? it.t : 1 / it.t;
    const order = [it.lo, it.hi];
    for (const e of order) { const v = valueAt(it, e); const real = x ** e; assert.ok(Math.abs((v.frac ? 1 / v.n : v.n) - real) < 1e-9); }
    const right = order.map((e) => String(valueAt(it, e).n));
    assert.deepEqual(check(it, 'x', order, right), { ok: true });
    for (let i = 0; i < 2; i++) {
      const w = right.slice(); w[i] = String(Number(w[i]) + 1);
      const m = check(it, 'x', order, w); assert.equal(m.bad, i); clean(m.msg);
    }
    clean(compareLine(it, 'x')); clean(pickHint(it, 'x'));
  }
  clean(lesson('x'));
});
test('anti-guessing: "larger exponent" and "closer to 0" win about half', () => {
  let r = 9; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  const d = makeDeck(rnd); const N = 6000; let larger = 0, closer = 0, first = 0, mix = 0;
  for (let i = 0; i < N; i++) {
    const c = d(); const w = winner(c.it);
    if (c.it.hi === w) larger++;
    const cl = Math.abs(c.it.lo) < Math.abs(c.it.hi) ? c.it.lo : c.it.hi;
    if (cl === w) closer++;
    if (c.order[0] === w) first++;
    if (c.it.mix) mix++;
  }
  for (const [k, n] of Object.entries({ larger, closer, first })) assert.ok(Math.abs(n / N - 0.5) < 0.06, `${k} ${n / N}`);
  assert.ok(Math.abs(mix / N - 0.3) < 0.03);
});
