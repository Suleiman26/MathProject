// node --test src/topics/powers-roots/sign-coef.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, KINDS, check, question, solvedLine, lesson, makeDeck } from './sign-coef.js';
import { evaluate, eqQ, toQ, cleanText, seeded } from './pow-eval.mjs';

test('the SHOWN expression equals c·v^e at v = 2, 3 (exact, sign included), and every step of the solved line too', () => {
  for (const it of ITEMS) for (const x of [2, 3]) {
    const want = toQ(BigInt(it.c) * BigInt(x) ** BigInt(it.e));
    assert.ok(eqQ(evaluate(question(it, 'a'), { a: x }), want), JSON.stringify(it));
    for (const p of solvedLine(it, 'a').split(' = ')) assert.ok(eqQ(evaluate(p, { a: x }), want), p);
  }
});
test('right answer ok (− or - typed); sign, size and exponent mistakes are counted, clean messages', () => {
  for (const it of ITEMS) {
    assert.deepEqual(check(it, 'x', [String(it.c).replace('-', '−'), String(it.e)]), { ok: true });
    for (const c of [it.c, -it.c, it.k * it.n * Math.sign(it.c), it.k, it.c + 1]) for (const e of [it.e, it.a + it.n, it.e + 1]) {
      if (c === it.c && e === it.e) continue;
      const r = check(it, 'x', [String(c), String(e)]); assert.ok(r.msg, JSON.stringify([it, c, e])); cleanText(assert, r.msg);
    }
    cleanText(assert, solvedLine(it, 'x')); cleanText(assert, question(it, 'x'));
  }
  cleanText(assert, lesson());
});
test('no one-feature sign rule wins far above chance (≤ 62% over the deck)', () => {
  const d = makeDeck(seeded(5)); const N = 20000;
  const rules = {
    alwaysMinus: () => true,
    oddMinus: (K) => K.odd,
    outsideMinus: (K) => K.outside,
    countMinus: (K) => ((K.inside ? 1 : 0) + (K.outside ? 1 : 0)) % 2 === 1,
    insideMinus: (K) => K.inside,
  };
  const hit = Object.fromEntries(Object.keys(rules).map((k) => [k, 0])); let neg = 0;
  for (let i = 0; i < N; i++) {
    const { it } = d(); const K = KINDS[it.kind]; const isNeg = it.c < 0; if (isNeg) neg++;
    for (const [k, f] of Object.entries(rules)) if (f(K) === isNeg) hit[k]++;
  }
  for (const [k, h] of Object.entries(hit)) assert.ok(h / N <= 0.62, `${k} ${(h / N).toFixed(3)}`);
  assert.ok(Math.abs(neg / N - 0.57) < 0.03, String(neg / N));
});

test('review fix: the lesson never says the outer minus "stays" on a card where the result is plus', () => {
  for (const it of ITEMS) {
    const l = lesson(it); cleanText(assert, l);
    if (it.c > 0 && KINDS[it.kind].outside) assert.ok(!/נשאר בסוף/.test(l), JSON.stringify(it));
  }
});
