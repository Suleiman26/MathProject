// node --test src/topics/powers-roots/bigger-power.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, sides, solvedSide, checkBases, checkPick, pickText, lesson, rightKey, makeDeck } from './bigger-power.js';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';

const big = (b, e) => BigInt(b) ** BigInt(e);
test('every pair: a^m = A^k and b^n = B^k exactly; the right pick = the BigInt comparison of the SHOWN powers', () => {
  for (const it of ITEMS) for (const swap of [false, true]) {
    const sd = sides(it, swap);
    for (const s of sd) {
      assert.equal(big(s.base, s.e), big(s.A, it.k));
      for (const p of solvedSide(s, it.k).split(' = ')) assert.ok(eqQ(evaluate(p, {}), { n: big(s.A, it.k), d: 1n }), p);
    }
    const [L, R] = sd;
    const truth = big(L.base, L.e) > big(R.base, R.e) ? 'L' : big(L.base, L.e) < big(R.base, R.e) ? 'R' : 'E';
    assert.equal(rightKey(L, R), truth);
    assert.deepEqual(checkPick(sd, it.k, truth), { ok: true });
    for (const k of ['L', 'R', 'E']) if (k !== truth) { const r = checkPick(sd, it.k, k); assert.ok(r.msg); cleanText(assert, r.msg); }
    assert.deepEqual(checkBases(sd, it.k, [String(L.A), String(R.A)]), { ok: true });
    for (const w of [[L.base, R.A], [L.A, R.base], [L.base * L.p, R.A], [L.A + 1, R.A], [L.A, R.A - 1]]) {
      if (w[0] === L.A && w[1] === R.A) continue;
      const r = checkBases(sd, it.k, w.map(String)); assert.ok(r.msg, JSON.stringify([it, w])); cleanText(assert, r.msg);
    }
    cleanText(assert, pickText(sd, it.k)); cleanText(assert, lesson(sd, it.k));
  }
  assert.ok(checkBases(sides(ITEMS[0], false), 3, ['', '2']).empty);
  assert.ok(checkBases(sides(ITEMS[0], false), 3, ['2.5', '2']).note);
});
test('never obvious; the common exponent is the gcd; all three buckets exist', () => {
  for (const it of ITEMS) {
    assert.ok(!((it.a > it.b && it.m > it.n) || (it.a < it.b && it.m < it.n)));
    const g = (x, y) => (y ? g(y, x % y) : x); assert.equal(g(it.m, it.n), it.k);
  }
  for (const w of ['X', 'S', 'E']) assert.ok(ITEMS.some((x) => x.win === w), w);
});
test('look shortcuts stay near chance over 6000 cards: bigger exponent, bigger base, always left, always "equal"', () => {
  const d = makeDeck(seeded(5)); const N = 6000; let ex = 0, bs = 0, left = 0, eq = 0;
  const last = [];
  for (let i = 0; i < N; i++) {
    const c = d(); const [L, R] = sides(c.it, c.swap); const want = rightKey(L, R);
    if (want === (L.e > R.e ? 'L' : 'R')) ex++;
    if (want === (L.base > R.base ? 'L' : 'R')) bs++;
    if (want === 'L') left++; if (want === 'E') eq++;
    assert.ok(!last.includes(c.it)); last.push(c.it); if (last.length > 10) last.shift();
    assert.equal(c.steps.length, 2); assert.equal(c.steps[1].choices.length, 3);
  }
  for (const [nm, v] of [['exp', ex], ['base', bs], ['left', left]]) assert.ok(v / N <= 0.5, `${nm} ${v / N}`);
  assert.ok(Math.abs(eq / N - 0.16) < 0.03, `eq ${eq / N}`);
  console.log(`bigger-power shortcuts: exp ${(ex / N).toFixed(3)} base ${(bs / N).toFixed(3)} left ${(left / N).toFixed(3)} equal ${(eq / N).toFixed(3)} items ${ITEMS.length}`);
});

test('review fix: most cards rewrite BOTH powers (p, q ≥ 2); step 2 never says "tap the bigger" (equal cards exist)', () => {
  const d = makeDeck(seeded(21)); const N = 4000; let both = 0;
  for (let i = 0; i < N; i++) { const c = d(); if (c.it.p > 1 && c.it.q > 1) both++; assert.ok(!/לחצו על הגדולה/.test(c.steps[1].ask)); }
  assert.ok(both / N > 0.6, String(both / N));
});
