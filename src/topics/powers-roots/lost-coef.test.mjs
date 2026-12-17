/* node --test src/topics/powers-roots/lost-coef.test.mjs
   "המקדם שנשכח" (qtypes pr-3-3-b): every answer is evaluated exactly (BigInt at two letter values):
   the right one equals the exercise, the three mistakes do not and each is the mistake it names. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, MISTAKES, A1_SHARE, options, question, solvedLine, pickHint, whyLine, nameErr, lesson, makeDeck, TEXT } from './lost-coef.js';

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
/* "(3x^2)^3 = ?", "27x^6", "3x" → BigInt at x = X */
function mono(s, X) {
  const m = /^(\d+)([a-z])(?:\^(?:\{(\d+)\}|(\d)))?$/.exec(s);
  assert.ok(m, `cannot read ${s}`);
  if (m[3]) assert.ok(m[3].length > 1);
  return BigInt(m[1]) * X ** BigInt(m[3] || m[4] || 1);
}
function exercise(q, X) {
  const m = /^\((.+)\)\^(\d) = \?$/.exec(q);
  assert.ok(m, q);
  return mono(m[1], X) ** BigInt(m[2]);
}

test('the items: limits, exclusions, every answer checked exactly', () => {
  assert.ok(ITEMS.length > 60);
  for (const it of ITEMS) {
    const { k, a, b } = it;
    assert.ok(b >= 2 && b <= 4 && k >= 2 && k ** b <= 1024 && a >= 1 && a * b <= 20);
    assert.ok(!(k === 2 && b === 2) && !(a === 2 && b === 2));
    for (const v of ['x', 't']) {
      const o = options(it, v);
      assert.equal(new Set(o.map((x) => x.s)).size, 4);
      for (const X of [2n, 3n]) {
        const want = exercise(question(it, v), X);
        for (const x of o) assert.equal(mono(x.s, X) === want, x.kind === 'right', `${question(it, v)} ${x.s}`);
      }
      const r = o[0], e = Object.fromEntries(o.map((x) => [x.kind, x]));
      assert.equal(e.E1.c, k); assert.equal(e.E1.e, r.e);                 // coefficient not raised
      assert.equal(e.E2.c, k * b); assert.equal(e.E2.e, r.e);             // coefficient times the exponent
      assert.equal(e.E3.c, r.c); assert.equal(e.E3.e, a + b);             // exponents added
      assert.ok(solvedLine(it, v).endsWith(`${r.s}]]`));
    }
  }
});

test("the idea's example (3x²)³: 27x⁶ right, 3x⁶, 9x⁶, 27x⁵", () => {
  const o = options({ k: 3, a: 2, b: 3 }, 'x');
  assert.deepEqual(o.map((x) => x.s), ['27x^6', '3x^6', '9x^6', '27x^5']);
});

test('deck: a = 1 share, right answer in every slot, look rules printed', () => {
  let n = 0, one = 0, biggest = 0;
  const slot = [0, 0, 0, 0];
  for (let seed = 1; seed <= 10; seed++) {
    const deck = makeDeck(seeded(seed));
    const seen = []; let lastV = null;
    for (let i = 0; i < 3000; i++) {
      const c = deck();
      n++; if (c.it.a === 1) one++;
      assert.notEqual(c.v, lastV); lastV = c.v;
      assert.ok(!seen.slice(-9).includes(c.it)); seen.push(c.it);
      const at = c.opts.findIndex((o) => o.kind === 'right'); slot[at]++;
      const maxC = Math.max(...c.opts.map((o) => o.c)), maxE = Math.max(...c.opts.map((o) => o.e));
      const top = c.opts.filter((o) => o.c === maxC && o.e === maxE);
      if (top.length === 1 && top[0].kind === 'right') biggest++;
    }
  }
  assert.ok(Math.abs(one / n - A1_SHARE) < 0.02, `a=1 share ${one / n}`);
  for (const s of slot) assert.ok(Math.abs(s / n - 0.25) < 0.015, `slot ${s / n}`);
  console.log(`look rule "largest coefficient and largest exponent" → right ${(100 * biggest / n).toFixed(1)}% (chance 25%)`);
  assert.ok(biggest / n < 0.7);
});

test('texts: each mistake its own line, wrong names explained, no leftovers', () => {
  assert.deepEqual(MISTAKES.map((m) => m.id), ['E1', 'E2', 'E3']);
  for (const it of ITEMS) {
    const all = [pickHint(it, 'x'), lesson(it), solvedLine(it, 'x')];
    for (const k of ['E1', 'E2', 'E3']) {
      all.push(whyLine(it, 'x', k));
      for (const p of ['E1', 'E2', 'E3']) if (p !== k) all.push(nameErr(it, 'x', k, p));
    }
    for (const t of all) {
      assert.ok(!/undefined|NaN|\{\}|  /.test(t), t);
      assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length, t);
      assert.ok(!/\]\]\.\s*\[\[/.test(t), t);
    }
  }
  assert.equal(whyLine({ k: 3, a: 2, b: 3 }, 'x', 'E2'), '[[9]] יצא מ-[[3 · 3]], אבל צריך [[3^3 = 27]]');
  assert.equal(solvedLine({ k: 3, a: 1, b: 3 }, 'x'), '[[(3x)^3\u00a0=\u00a03^3\u00a0·\u00a0x^3\u00a0=\u00a027x^3]]');
  assert.equal(TEXT.pick, 'בחרו את התשובה הנכונה');
});
