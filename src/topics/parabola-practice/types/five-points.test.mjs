// node --test src/topics/parabola-practice/types/five-points.test.mjs   (qtypes pp-2-1-f)
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, FIXED, TEXT, eq, step1, ask2, check2, solved2 } from './five-points.js';
import { rng } from './pp-kit.js';
import { checkGraph, deckOk, fnOf, lintAll, msgsOk } from './graph-types.testkit.mjs';

/* is the reason in the message true? f, g = the function with and without its free number, both read from the text */
const truth = (it) => {
  const f = fnOf(eq(it)), g = (x) => f(x) - f(0), k = f(0), a = g(1);
  return (m, [x, y]) => {
    if (/לא אחד מחמשת/.test(m)) return Math.abs(x) > 2;
    if (/רק נקודה אחת/.test(m)) return m.includes(`[[x = ${x}]]`);
    if (/לפני ההזזה/.test(m)) return y === g(x);
    if (/יש מינוס/.test(m)) return a < 0 && y === k - g(x);
    if (/יוצא חיובי/.test(m)) return x < 0 && y === k - g(x) && m.includes(`[[(${x})^2 = ${x * x}]]`);
    if (/כופלים בו/.test(m)) return Math.abs(a) === 2 && m.includes(`[[${a}]]`) && Math.abs(y - k) === x * x;
    if (/ורק אחר כך/.test(m)) return y === k + (a * x) ** 2;
    if (/, לא \[\[/.test(m)) return y === k + a * 2 * x && m.includes(`הוא [[${x * x}]], לא [[${2 * x}]]`);
    if (/כל ערך/.test(m)) return y === g(x) - k && (k > 0) === /מגדיל כל ערך, לא/.test(m);
    return m.includes(`[[x = ${x}]]`) && (m.includes(`לא יוצא [[${y}]]`) || /הציבו/.test(m));
  };
};
test('step 1: exactly the five points of the text, any order; every message true', () => {
  const out = checkGraph({
    n: 1200, makeDeck: () => makeDeck(rng(4)),
    spec: (it) => { const f = fnOf(eq(it)), p = step1(it); return { p, right: (l) => l.length === 5 && [-2, -1, 0, 1, 2].every((x) => l.some((q) => q[0] === x && q[1] === f(x))), truth: truth(it) }; },
  });
  console.log('pp-2-1-f', JSON.stringify(out)); assert.ok(out.cards > 80);
});
test('step 2: every wrong number gets a true message; a miss in the words of the lesson', () => {
  const r = rng(6);
  for (let t = 0; t < 400; t++) {
    const it = make(r), f = fnOf(eq(it)), X = it.X, ok = truth(it);
    assert.ok(Math.abs(X) >= 5 && check2(it, [String(f(X))]).ok[0]); lintAll([ask2(it), solved2(it)]);
    const k = f(0), s = (f(X) - k) / (X * X), q = X * X;
    for (const v of [f(X) + 1, f(X) - k, k - s * q, s * 2 * X + k, s * q - k, q + k, s * s * q + k, 0, X]) { if (v === f(X)) continue; const c = check2(it, [String(v)]); assert.ok(!c.ok[0]); msgsOk(c); assert.ok(ok(c.msgs[0], [X, v]), `${eq(it)} at ${X}, ${v}: ${c.msgs[0]}`); }
  }
  assert.ok(check2(FIXED[0]('x'), ['']).empty);
});
test('the edge of the window says nothing about k: rows between (0, k) and the edge on its side', () => {
  const r = rng(8), at = {}, a = {}, n = 6000;
  for (let t = 0; t < n; t++) { const it = make(r), [y0, y1] = it.win[1], d = it.a > 0 ? it.k - y0 : y1 - it.k; assert.ok(y1 - y0 === 11 && d >= 1); at[d] = (at[d] || 0) + 1 / n; a[it.a] = (a[it.a] || 0) + 1 / n; }
  console.log('pp-2-1-f rows beyond (0, k)', JSON.stringify(at, (k, v) => (typeof v === 'number' ? +v.toFixed(3) : v)), JSON.stringify(a)); assert.ok(Math.max(...Object.values(at)) < 0.45);
});
test('the deck: his card early, the lesson words only', () => {
  deckOk(makeDeck, rng, FIXED[0]('x').sig); lintAll(Object.values(TEXT)); assert.ok(!/קודקוד|סימטרי/.test(Object.values(TEXT).join()));
  assert.deepEqual(FIXED[0]('x').pts, [[-2, 2], [-1, -1], [0, -2], [1, -1], [2, 2]]); assert.equal(FIXED[0]('x').Y, 47);
});
