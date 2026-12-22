// node --test src/topics/parabola-practice/types/no-formula.test.mjs   (qtypes pp-5-1-f)
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, FIXED, TEXT, eq, step1, ask2, zero, msg2, check2, solved2, step3, formula } from './no-formula.js';
import { rng } from './pp-kit.js';
import { checkGraph, cutTruth, deckOk, fnOf, lintAll, msgsOk, pts } from './graph-types.testkit.mjs';

const units = (s) => [...s.matchAll(/יחידה אחת|\[\[(\d+)\]\] יחידות/g)].map((m) => (m[1] ? Number(m[1]) : 1));
test('steps 1 and 3: the cut and the vertex, from the equation as shown', () => {
  const run = (spec) => checkGraph({ n: 1000, makeDeck: () => makeDeck(rng(4)), spec });
  const a = run((it) => { const f = fnOf(eq(it)); return { p: step1(it), right: ([q]) => q[0] === 0 && q[1] === f(0), truth: cutTruth(f, it.b), says: [`(0, ${it.c})`] }; });
  const b = run((it) => {
    const p = step3(it), f = fnOf(eq(it)), [g1, g2] = p.given.map((g) => g.at), up = f(50) > f(0); assert.ok(f(g1[0]) === g1[1] && f(g2[0]) === g2[1] && g1[1] === g2[1]);
    return {
      p, right: ([q]) => f(q[0]) === q[1] && [1, -1].every((e) => (up ? f(q[0] + e) > q[1] : f(q[0] + e) < q[1])), says: [`(${it.h}, ${it.k})`, ...(Math.abs(it.k) > 9 ? [`${it.k}`] : [])],
      truth: (m, q) => {
        const mid = (g1[0] + g2[0]) / 2;
        if (/בדיוק/.test(m)) { const g = pts(m)[1]; return [g1, g2].some((x) => x.join() === g.join()) && q[0] === g[0] && (/מעל/.test(m) ? q[1] > g[1] : /מתחת/.test(m) && q[1] < g[1]); }
        if (/רחוקה/.test(m)) { const [u, v] = units(m); return u === Math.abs(q[0] - g1[0]) && v === Math.abs(q[0] - g2[0]) && u !== v; }
        if (/באותו גובה כמו/.test(m)) return q[0] === mid && q[1] === g1[1] && /נמוך/.test(m) === up;
        return /ה-\[\[x\]\] נכון/.test(m) && q[0] === mid && q[1] !== f(mid);
      },
    };
  });
  console.log('pp-5-1-f', JSON.stringify([a, b])); assert.ok(a.cards >= 80 && Math.max(a.bestConstant, b.bestConstant) < 20);
});
test('step 2: the other x at that height; the height of the vertex is never told', () => {
  const r = rng(8); let minusB = 0, side = 0, tip = 0; const n = 3000;
  for (let t = 0; t < n; t++) {
    const it = make(r), f = fnOf(eq(it)), t2 = 2 * it.h; assert.equal(f(t2), f(0)); assert.ok(t2); assert.deepEqual(check2(it, [String(t2)]).ok, [true]); minusB += it.b === t2;
    const [[x0, x1], [y0, y1]] = it.win, away = Math.min(t2 - x0, x1 - t2), deep = Math.min(it.k - y0, y1 - it.k); assert.ok(away >= 1 && deep >= 1 && y1 - y0 <= 11); side += away === 1; tip += deep === 1;
    const g = fnOf(zero(it).replace(' = 0', '')); assert.ok(g(0) === 0 && g(t2) === 0);
    for (const v of [-9, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 9, 40, 1.5, -2.7, it.h + 0.4, t2 + 0.001, t2 + 0.3]) {
      if (v === t2) continue;
      const res = check2(it, [String(v)]); msgsOk(res); const m = res.msgs[0];
      const said = /הגובה הוא \[\[(-?[\d.]+)\]\], ולא/.exec(m); if (said) { assert.ok(Math.abs(Number(said[1]) - f(v)) < 0.006); assert.notEqual(Number(said[1]), it.k); assert.notEqual(Number(said[1]), it.c); }
      if (/עצמה/.test(m)) assert.equal(v, 0);
    }
    lintAll([ask2(it), solved2(it), `[[${eq(it)}]]`, step3(it).solved]); assert.equal(eval(formula(it).replace(/x = \{(.*)\|(.*)\} = .*/, '($1)/($2)')), it.h);
  }
  const f = FIXED[0]('x'); assert.equal(eq(f), 'y = x^2 - 6x + 5'); assert.match(msg2(f, -6)[0], /\[\[77\]\]/); assert.equal(f.k, -4); assert.equal(formula(f), 'x = {6|2} = 3');
  console.log('step 2, "always b":', +((100 * minusB) / n).toFixed(1), '| one from the frame: second point', +((100 * side) / n).toFixed(1), 'vertex', +((100 * tip) / n).toFixed(1)); assert.ok(Math.max(minusB, side, tip) / n < 0.55); lintAll(Object.values(TEXT)); deckOk(makeDeck, rng, f.sig);
});
