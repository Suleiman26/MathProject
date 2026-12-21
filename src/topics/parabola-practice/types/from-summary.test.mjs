// node --test src/topics/parabola-practice/types/from-summary.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, POOL, TEXT, vertex, rootsText, ask1, msg1, check1, solved1, ask2, check2, solved2 } from './from-summary.js';
import { rng } from './pp-kit.js';
import { lint, lintRes, near, mode } from './pp-5.testkit.mjs';

const N = 4000, r = rng(1112);
const cards = Array.from({ length: N }, (_, i) => make(r, `s${i}`));
const share = (f) => cards.filter(f).length / N;

test('cards: from a, b, c back to the vertex and the roots; no root is 0', () => {
  for (const it of cards) {
    const y = (x) => it.a * x * x + it.b * x + it.c;
    assert.equal(-it.b / (2 * it.a), it.h); assert.equal(y(it.h), it.k);
    for (const x of it.roots) { assert.equal(y(x), 0); assert.notEqual(x, 0); }
    assert.ok(it.b !== 0 && it.c !== 0 && Math.abs(it.c) <= 30 && Math.abs(it.k) <= 18);
    assert.deepEqual(check1(it, [String(it.a)]).ok, [true]);
    assert.deepEqual(check2(it, [String(it.b), String(it.c)]), { ok: [true, true], msgs: [] });
  }
});
test('rates: |a| = 1 25%; sign from the picture + the commonest size ≤ 45%; best constant a', () => {
  near(share((it) => Math.abs(it.a) === 1), 0.25);
  const size = mode(cards.map((c) => Math.abs(c.a))); assert.ok(size <= 0.45);
  const bc = mode(cards.map((c) => `${c.b}|${c.c}`)); assert.ok(bc < 0.06);
  console.log('  11-1-b: cards', Object.values(POOL).flat().length, '| size of a', size.toFixed(3), '| constant a', mode(cards.map((c) => c.a)).toFixed(3), '| constant (b, c)', bc.toFixed(3));
});
test('messages: true for the typed numbers', () => {
  for (const it of cards) {
    for (const t of [0, -it.a, it.a + 1, it.k, 0.5, 10]) if (t !== it.a) {
      lintRes(check1(it, [String(t)]));
      const m = msg1(it, t), g = /יוצא \[\[(-?[\d.]+)\]\]/.exec(m);
      if (g) { const v = t * (it.h - it.roots[0]) * (it.h - it.roots[1]); assert.ok(Math.abs(v - Number(g[1])) < 1e-3 && Number(g[1]) !== it.k, m); }
      if (/לאן הפרבולה/.test(m)) assert.equal(m.includes('מתחת'), it.k < 0);
    }
    const { a, b, c } = it;
    for (const [B, C] of [[b / a, c / a], [-b, c], [b, -c], [-b, -c], [b / a, c], [b, c / a], [b + 1, c - 1], [0, 0], [c, b]]) {
      const res = check2(it, [String(B), String(C)]); lintRes(res);
      if (B === b && C === c) continue;
      for (const m of res.msgs) {
        const g = /x = (-?[\d.]+)\]\] מקבלים \[\[(-?[\d.]+)\]\]/.exec(m);
        if (g) { const x = Number(g[1]); assert.ok(it.roots.includes(x) && Math.abs(a * x * x + B * x + C - Number(g[2])) < 1e-3 && Number(g[2]) !== 0, m); }
        if (/לפני הכפל/.test(m)) assert.ok(Math.abs(a) !== 1);
      }
    }
  }
});
test('texts and the fixed card', () => {
  for (const it of cards.slice(0, 1500)) for (const s of [vertex(it), rootsText(it), ask1(it), solved1(it), ask2(it), solved2(it), ...Object.values(TEXT)]) lint(s, { max: 20 });
  const d = makeDeck(rng(5)); const f = Array.from({ length: 8 }, () => d()).find((c) => c.key.startsWith('fixed'));
  assert.equal(vertex(f), '[[(1, -8)]]'); assert.equal(solved1(f), '[[a = 2]]: הפונקציה היא [[2(x + 1)(x - 3)]]'); assert.equal(solved2(f), 'הפונקציה: [[y = 2x^2 - 4x - 6]]');
});
