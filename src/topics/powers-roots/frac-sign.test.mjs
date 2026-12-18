// node --test src/topics/powers-roots/frac-sign.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, question, solvedLine, check, isFrac, lesson, makeDeck } from './frac-sign.js';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';

const Qv = (n, d) => { const g = (a, b) => (b ? g(b, a % b) : a); let N = BigInt(n), D = BigInt(d); if (D < 0n) { N = -N; D = -D; } const k = g(N < 0n ? -N : N, D) || 1n; return { n: N / k, d: D / k }; };
test('the SHOWN expression and every solved piece equal the stored answer (exact fractions, BigInt)', () => {
  for (const it of ITEMS) {
    const want = Qv(it.num, it.den);
    assert.ok(eqQ(evaluate(question(it), {}), want), question(it));
    for (const p of solvedLine(it).split(' = ')) assert.ok(eqQ(evaluate(p, {}), want), p);
    if (isFrac(it)) assert.equal(Qv(it.num, it.den).d, BigInt(it.den)); // already lowest terms
  }
});
test('right answers ok (the minus also in the denominator); wrong sign / half-raised / a·n are counted, clean', () => {
  for (const it of ITEMS) {
    if (isFrac(it)) {
      assert.deepEqual(check(it, [String(it.num), String(it.den)]), { ok: true });
      if (it.num < 0) assert.deepEqual(check(it, [String(-it.num), String(-it.den)]), { ok: true });
      for (const w of [[-it.num, it.den], [it.a ** it.n, it.b], [it.num + 1, it.den], [it.a * it.n, it.b * it.n]]) {
        if (w[0] * it.den === it.num * w[1]) continue;
        const r = check(it, w.map(String)); assert.ok(r.msg, JSON.stringify([it, w])); cleanText(assert, r.msg);
      }
      assert.ok(check(it, ['1', '0']).note);
    } else {
      assert.deepEqual(check(it, [String(it.num)]), { ok: true });
      for (const x of [-it.num, it.a ** it.n * it.b, it.a * it.b * it.n, it.num + 1]) if (x !== it.num) { const r = check(it, [String(x)]); assert.ok(r.msg, JSON.stringify([it, x])); cleanText(assert, r.msg); }
      assert.ok(Math.abs(it.num) <= 9999);
    }
    cleanText(assert, solvedLine(it)); cleanText(assert, lesson(it));
  }
});
test('signs: on signed cards, "minus at the end" is right about half the time; kind shares as weighted', () => {
  const d = makeDeck(seeded(4)); const N = 8000; let signed = 0, neg = 0; const kinds = {}; const last = [];
  for (let i = 0; i < N; i++) {
    const c = d(); const { it } = c; kinds[it.kind] = (kinds[it.kind] || 0) + 1;
    if (it.kind !== 'F') { signed++; if (it.num < 0) neg++; }
    assert.ok(!last.includes(it)); last.push(it); if (last.length > 10) last.shift();
  }
  assert.ok(Math.abs(neg / signed - 0.5) < 0.04, String(neg / signed));
  for (const [k, w] of [['F', 0.2], ['FN', 0.2], ['P', 0.3], ['Q', 0.3]]) assert.ok(Math.abs(kinds[k] / N - w) < 0.03, k);
  console.log(`frac-sign: minus share on signed cards ${(neg / signed).toFixed(3)}`);
});

test('review fix: a minus added on a plain fraction gets "no minus here"; never "b^n is b · b, not b · b"', () => {
  for (const it of ITEMS) {
    if (it.kind === 'F') {
      const m = check(it, [String(-it.num), String(it.den)]).msg;
      assert.match(m, /אין כאן מינוס/); assert.ok(!m.includes(`-${it.a}`), m); cleanText(assert, m);
    }
    if (isFrac(it)) for (let x = 1; x <= 40; x++) for (const y of [it.b * it.n, it.b ** it.n + 1]) {
      const m = check(it, [String(x), String(y)]).msg; if (!m) continue;
      const g = m.match(/\[\[([^\]]+)\]\], לא \[\[([^\]]+)\]\]/); if (g) assert.notEqual(g[1].replace(/\s/g, ''), g[2].replace(/\s/g, ''), m);
    }
  }
});
