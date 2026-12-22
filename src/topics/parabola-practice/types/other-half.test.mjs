// node --test src/topics/parabola-practice/types/other-half.test.mjs   (qtypes pp-3-1-e)
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, FIXED, TEXT, head, step } from './other-half.js';
import { rng } from './pp-kit.js';
import { checkGraph, deckOk, lintAll, pts } from './graph-types.testkit.mjs';

const units = (s) => [...s.matchAll(/חצי יחידה|יחידה אחת|\[\[(\d+(?:\.\d+)?)\]\] יחידות/g)].map((m) => (m[1] ? Number(m[1]) : m[0][0] === 'ח' ? 0.5 : 1));
test('the three twins over the axis in the text, in any order; every message true', () => {
  const out = checkGraph({
    n: 1200, makeDeck: () => makeDeck(rng(4)),
    spec: (it) => {
      const p = step(it), h = Number(/x = (-?[\d.]+)/.exec(head(it))[1]), base = p.given.filter((g) => g.kind === 'point').map((g) => g.at), want = new Set(base.map(([x, y]) => `${2 * h - x},${y}`));
      const half = p.given.find((g) => g.kind === 'poly'), rest = p.after()[0];                 // the two drawn halves mirror each other and pass through the points
      assert.ok(half.pts.every((q) => (q[0] - h) * (base[0][0] - h) >= 0) && rest.pts.every((q) => (q[0] - h) * (base[0][0] - h) <= 0));
      return {
        p, right: (l) => l.length === 3 && l.every((q) => want.has(q.join())), says: p.answer.map((q) => `(${q.join(', ')})`),
        truth: (m, q) => {
          if (/על הציר עצמו/.test(m)) return q[0] === h;
          if (/באותו צד/.test(m)) return (q[0] - h) * (base[0][0] - h) > 0;
          if (/אין נקודה נתונה/.test(m)) return !base.some((b) => b[1] === q[1]) && m.includes(`בגובה [[${q[1]}]]`);
          const [g, mine] = pts(m), [a, b] = units(m); return base.some((x) => x.join() === g.join()) && mine.join() === q.join() && g[1] === q[1] && a === Math.abs(g[0] - h) && b === Math.abs(q[0] - h) && a !== b;
        },
      };
    },
  });
  console.log('pp-3-1-e', JSON.stringify(out)); assert.ok(out.cards > 80);
});
test('the deck: half axes about 30%, never in the first two; no "קודקוד"; the y axis is never the mirror', () => {
  let half = 0; const r = rng(8), n = 3000;
  for (let t = 0; t < n; t++) { const it = make(r); half += it.half; assert.ok(it.h && it.pts.every((q) => q[0] !== it.h && Number.isInteger(q[0]) && Number.isInteger(q[1]))); assert.ok(!it.answer.some((a) => it.pts.some((q) => q[0] === -a[0] && q[1] === a[1] && a[0]))); lintAll([head(it)]); }
  assert.ok(Math.abs(half / n - 0.3) < 0.04, half / n);
  for (let s = 1; s < 60; s++) { const d = makeDeck(rng(s)); assert.ok(!d().half && !d().half); }
  assert.ok(!Object.values(TEXT).join().includes('קודקוד')); lintAll(Object.values(TEXT)); deckOk(makeDeck, rng, FIXED[0]('x').sig);
  assert.deepEqual(FIXED[0]('x').pts, [[2, -3], [3, 0], [4, 5]]); assert.deepEqual(FIXED[0]('x').answer, [[0, -3], [-1, 0], [-2, 5]]);
});
