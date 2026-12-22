// node --test src/topics/parabola-practice/types/two-for-one.test.mjs   (qtypes pp-7-1-f)
import test from 'node:test';
import assert from 'node:assert/strict';
import { SHAPES, card, okCard, make, makeDeck, FIXED, TEXT, eq, head, step1, step2, step3 } from './two-for-one.js';
import { rng } from './pp-kit.js';
import { inside } from '../../../components/graph/graph-core.js';
import { checkGraph, cutTruth, deckOk, fnOf, lintAll, pts } from './graph-types.testkit.mjs';

const units = (s) => [...s.matchAll(/יחידה אחת|\[\[(\d+)\]\] יחידות/g)].map((m) => (m[1] ? Number(m[1]) : 1));
const axisOf = (it) => Number(/x = (-?\d+)/.exec(head(it))[1]);
const twin = (base) => (it) => {
  const h = axisOf(it), b = base(it), p = b.p;
  return {
    p, right: ([q]) => q[0] - h === h - b.at[0] && q[1] === b.at[1], says: [`(${p.answer[0].join(', ')})`],
    truth: (m, q) => {
      if (/על הציר עצמו/.test(m)) return q[0] === h;
      if (/באותו צד/.test(m)) return (q[0] - h) * (b.at[0] - h) > 0;
      if (/באותו גובה/.test(m)) return q[1] !== b.at[1] && m.includes(`בגובה [[${q[1]}]]`) && m.includes(`בגובה [[${b.at[1]}]]`);
      const [v, u] = units(m), [mine, g] = pts(m); return g.join() === b.at.join() && mine.join() === q.join() && g[1] === q[1] && u === Math.abs(g[0] - h) && v === Math.abs(q[0] - h) && u !== v;
    },
  };
};
test('three marks: the cut, its twin, the twin of a cut with the x axis', () => {
  const run = (spec) => checkGraph({ n: 3000, makeDeck: () => makeDeck(rng(4)), spec });
  const a = run((it) => { const f = fnOf(eq(it)); return { p: step1(it), right: ([q]) => q[0] === 0 && q[1] === f(0), truth: cutTruth(f, it.b), says: [`(0, ${it.c})`] }; });
  const b = run(twin((it) => ({ p: step2(it), at: [0, it.c] }))), c = run(twin((it) => ({ p: step3(it), at: it.root })));
  console.log('pp-7-1-f', JSON.stringify([a, b, c])); assert.ok(a.cards >= 50 && Math.max(a.bestConstant, b.bestConstant, c.bestConstant) < 20);
});
test('every card: axis, twins and cuts from the equation as shown; the turning point is in the picture', () => {
  let n = 0;
  for (const [s, m, d] of SHAPES) for (const a of [s, -s]) for (const h of [m, -m]) for (const left of [true, false]) {
    const it = card(a, h, d, left); if (!okCard(it)) { console.log('not dealt', it.sig); continue; } n += 1;
    const f = fnOf(eq(it)); assert.equal(axisOf(it), h); for (const e of [1, 2, 5]) assert.equal(f(h - e), f(h + e));
    assert.ok(f(it.root[0]) === 0 && f(it.other[0]) === 0 && f(it.twin[0]) === f(0) && f(h) === it.k && inside(it.win, [h, it.k]));
    const c = f(0); assert.ok(c && ![it.b, h, 2 * h].includes(c)); lintAll([eq(it) && `[[${eq(it)}]]`, head(it), step1(it).solved, step2(it).ask, step2(it).solved, step3(it).ask]);
  }
  let t1 = 0, t2 = 0; const r = rng(5), N = 2000, far = (it, x) => Math.min(x - it.win[0][0], it.win[0][1] - x); for (let i = 0; i < N; i++) { const it = make(r); t1 += far(it, it.twin[0]) === 1; t2 += far(it, it.other[0]) === 1; }
  console.log('one from the side frame: twin', (100 * t1) / N, 'second cut', (100 * t2) / N); assert.ok(Math.max(t1, t2) / N < 0.4);
  console.log('cards', n); assert.ok(n >= 56); lintAll(Object.values(TEXT)); deckOk(makeDeck, rng, FIXED[0]('x').sig); assert.equal(eq(FIXED[0]('x')), 'y = x^2 - 4x + 3');
});
