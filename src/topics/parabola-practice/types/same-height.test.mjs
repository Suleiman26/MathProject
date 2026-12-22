// node --test src/topics/parabola-practice/types/same-height.test.mjs   (qtypes pp-2-2-d)
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, FIXED, TEXT, head, step1, wrong2, why2, ask3, check3, solved3 } from './same-height.js';
import { rng } from './pp-kit.js';
import { checkGraph, deckOk, lintAll, msgsOk, pts } from './graph-types.testkit.mjs';

const lens = (s) => [...s.matchAll(/הוא (?:יחידה אחת|חצי יחידה|\[\[([\d.]+)\]\] יחידות)/g)].map((m) => (m[1] ? Number(m[1]) : /חצי/.test(m[0]) ? 0.5 : 1));
test('step 1: only the touching point of the parabola through the two points of the text; the wrong one draws its own', () => {
  const out = checkGraph({
    n: 1500, makeDeck: () => makeDeck(rng(4)),
    spec: (it) => {
      const [A, B] = pts(head(it)), s = /-x\^2/.test(head(it)) ? -1 : 1, fits = (h) => [A, B].every(([x, y]) => s * (x - h) ** 2 === y), p = step1(it);
      assert.ok(A[0] && B[0] && A[1] === B[1]); assert.deepEqual(p.missed([[1, 2]]), []);
      const own = p.missed([[A[0], 0]])[0]; assert.equal(own.tone, 'miss'); own.pts.forEach(([x, y]) => assert.ok(Math.abs(s * (x - A[0]) ** 2 - y) < 1e-9));
      return {
        p, right: ([q]) => q[1] === 0 && fits(q[0]), says: [`(${p.answer[0].join(', ')})`],
        truth: (m, q) => {
          if (/לא נמצאת על ציר/.test(m)) return q[1] !== 0;
          if (/בדיוק (מתחת|מעל)/.test(m)) return (/מתחת/.test(m) ? A[1] > 0 : A[1] < 0) && pts(m)[0][0] === q[0];
          const [a, b] = lens(m); return a === Math.abs(q[0] - A[0]) && b === Math.abs(q[0] - B[0]) && a !== b;
        },
      };
    },
  });
  console.log('pp-2-2-d', JSON.stringify(out)); assert.ok(out.cards >= 20);
});
test('steps 2 and 3', () => {
  const r = rng(6), at = {};
  for (let t = 0; t < 2000; t++) {
    const it = make(r); lintAll([head(it), why2(it), ask3(it), solved3(it), ...it.opts.map((o) => o.text)]);
    const f = (s, x) => { const b = /^\[\[y = (-?)\(x ([+-]) (\d)\)\^2\]\]$/.exec(s), c = /^\[\[y = (-?)x\^2 ([+-]) (\d)\]\]$/.exec(s), m = b || c, k = (m[2] === '+' ? 1 : -1) * m[3], g = m[1] ? -1 : 1; return b ? g * (x + k) ** 2 : g * x * x + k; };
    const good = it.opts.filter((o) => pts(head(it)).every(([x, y]) => f(o.text, x) === y)); assert.deepEqual(good.map((o) => o.key), ['right']); assert.equal(new Set(it.opts.map((o) => o.text)).size, 4);
    const i = it.opts.findIndex((o) => o.key === 'right'); at[i] = (at[i] || 0) + 1; ['way', 'up', 'down'].forEach((k) => msgsOk({ msgs: [wrong2(it, k)] }));
    const [A, B] = pts(ask3(it)), P = (A[0] + B[0]) / 2; assert.ok(check3(it, [String(P)]).ok[0] && (A[0] - P) ** 2 === Math.abs(A[1]));
    for (const v of [-P, A[1], B[0] - A[0], A[0] + B[0], P + 1, A[0], P + 0.5]) { if (v === P) continue; const c = check3(it, [String(v)]); assert.ok(!c.ok[0]); msgsOk(c); if (/המרחק בין \[\[/.test(c.msgs[0])) assert.deepEqual(lens(c.msgs[0]), [Math.abs(v - A[0]), Math.abs(v - B[0])]); }
  }
  console.log('pp-2-2-d places', JSON.stringify(at)); Object.values(at).forEach((n) => assert.ok(n < 600));
});
test('the deck', () => { deckOk(makeDeck, rng, FIXED[0]('x').sig); lintAll(Object.values(TEXT)); assert.ok(!/קודקוד|סימטרי/.test(Object.values(TEXT).join())); assert.deepEqual(pts(ask3(FIXED[0]('x'))), [[9, 16], [17, 16]]); });
