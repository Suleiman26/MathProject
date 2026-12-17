// node --test src/topics/powers-roots/three-letters.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, TRIPLES, check, question, solvedLine, lesson, makeDeck } from './three-letters.js';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';

const prod = (L, vals, r) => { let n = 1n; L.forEach((l, i) => { n *= BigInt(vals[l]) ** BigInt(r[i]); }); return { n, d: 1n }; };
test('the SHOWN fraction equals the product of letter^answer at (2,3,5) and (3,5,7) (exact), and the solved line too', () => {
  for (const it of ITEMS) for (const L of TRIPLES) for (const xs of [[2, 3, 5], [3, 5, 7]]) {
    const vals = Object.fromEntries(L.map((l, i) => [l, xs[i]]));
    const want = prod(L, vals, it.r);
    assert.ok(eqQ(evaluate(question(it, L), vals), want), JSON.stringify(it));
    for (const p of solvedLine(it, L).split(' = ')) assert.ok(eqQ(evaluate(p, vals), want), p);
  }
});
test('exactly one letter vanishes; right answer ok; one wrong letter at a time gives a clean message', () => {
  const L = TRIPLES[0];
  for (const it of ITEMS) {
    assert.equal(it.r.filter((x) => x === 0).length, 1);
    assert.deepEqual(check(it, L, it.r.map(String)), { ok: true });
    for (let i = 0; i < 3; i++) for (const w of [it.r[i] + 1, it.r[i] === 0 ? 1 : 0, it.r[i] + 2 * (i === 0 ? it.d : i === 1 ? it.f : it.g)]) {
      if (w === it.r[i]) continue;
      const vals = it.r.slice(); vals[i] = w;
      const r = check(it, L, vals.map(String)); assert.ok(r.msg); cleanText(assert, r.msg);
    }
    cleanText(assert, solvedLine(it, L)); cleanText(assert, lesson(it, L));
  }
  assert.ok(check(ITEMS[0], L, ['1', '', '2']).empty);
});
test('the vanishing letter is each of the three about a third of the time; no card twice within 10', () => {
  const d = makeDeck(seeded(4)); const N = 9000; const z = [0, 0, 0]; const last = [];
  for (let i = 0; i < N; i++) { const c = d(); z[c.it.zero]++; assert.ok(!last.includes(c.it)); last.push(c.it); if (last.length > 10) last.shift(); }
  for (const k of z) assert.ok(Math.abs(k / N - 1 / 3) < 0.03, z.join());
});
