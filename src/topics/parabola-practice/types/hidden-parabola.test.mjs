// node --test src/topics/parabola-practice/types/hidden-parabola.test.mjs   (qtypes pp-11-1-f)
import test from 'node:test';
import assert from 'node:assert/strict';
import { KEYS, NAMES, POOL, make, FIXED, TEXT, makeDeck, step, value, check, solved, eq, frac } from './hidden-parabola.js';
import { paraAt, paraOf } from '../../../components/graph/graph-core.js';
import { checkPara, lint } from '../../../components/graph/graph-testkit.mjs';
import { rng, shuffle } from './pp-kit.js';
import { deckOk, fnOf, lintAll } from './graph-types.testkit.mjs';

const n = (it, k) => Number(/-?\d+$/.exec(value(it, k))[0]);
/** does the parabola f have the finding, read from what the menu shows? */
const has = (it, k, f) => ({ dir: () => f.a > 0 === value(it, 'dir'), axis: () => f.h === n(it, 'axis'), cut: () => Math.abs(f.a * f.h ** 2 + f.k - n(it, 'cut')) < 1e-9, root: () => Math.abs(f.a * (n(it, 'root') - f.h) ** 2 + f.k) < 1e-9, top: () => f.k === n(it, 'top') })[k]();
const num = (s) => { const m = /^(-?)\{(\d+)\|(\d+)\}$/.exec(s); return m ? (m[1] ? -1 : 1) * (m[2] / m[3]) : Number(s); };

test('findings are the formula; right, wrong and "more parabolas fit"; every message true and about the first broken finding', () => {
  const r = rng(3);
  const out = checkPara({
    n: 500, makeDeck: () => makeDeck(rng(4)),
    spec: (it) => {
      const F = fnOf(eq(it)), a = F(1) - F(0) + 0; assert.ok(F(0) === n(it, 'cut') && F(n(it, 'root')) === 0 && F(n(it, 'axis')) === n(it, 'top') && a === it.a + it.b); assert.ok(n(it, 'root') !== 0);
      const open = shuffle(r, KEYS).slice(0, 1 + Math.floor(r() * 5)), first = (f) => open.find((k) => !has(it, k, f));
      return {
        id: `${it.sig} ${open}`, p: step(it, open), fits: (f) => !first(f), right: (f) => KEYS.every((k) => has(it, k, f)),
        truth: (m, f) => {
          const k = first(f), v = [...m.matchAll(/\[\[(?:[xy] = )?([^\]]*)\]\]/g)].map((q) => q[1]);
          if (k === 'dir') return /שבדקתם פתוחה למעלה/.test(m) === f.a > 0 && f.a > 0 !== it.a > 0;
          if (k === 'axis') return /ציר הסימטריה/.test(m) && +v[0] === f.h && +v[1] === it.h;
          if (k === 'cut') return /חיתוך עם ציר/.test(m) && Math.abs(num(v[1]) - (f.a * f.h ** 2 + f.k)) < 1e-9 && +v[2] === it.c;
          if (k === 'root') return /כאשר/.test(m) && +v[0] === it.root && Math.abs(num(v[1]) - (f.a * (it.root - f.h) ** 2 + f.k)) < 1e-9 && num(v[1]) !== 0;
          return /הקודקוד/.test(m) && +v[0] === f.k && +v[1] === it.k;
        },
      };
    },
  });
  console.log('pp-11-1-f', JSON.stringify(out), 'pool', POOL.length); assert.ok(POOL.length >= 32 && out.notes > 100);
});
test('some three findings fix the parabola on every card, no two do (with every vertex and point of the window)', () => {
  for (const it of POOL) {
    const [[x0, x1], [y0, y1]] = it.win, fs = new Map();
    for (let h = x0; h <= x1; h++) for (let k = y0; k <= y1; k++) for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) { const f = paraOf([h, k], [x, y]); if (f) fs.set(`${h}|${k}|${f.a}`, f); }
    const all = [...fs.values()].map((f) => KEYS.filter((k) => has(it, k, f)).join()), fit = (ks) => all.filter((l) => ks.every((k) => l.split(',').includes(k))).length;
    let three = 0;
    KEYS.forEach((a, i) => KEYS.slice(i + 1).forEach((b, j) => { assert.ok(fit([a, b]) > 1, `${it.sig}: ${a} ${b}`); KEYS.slice(i + j + 2).forEach((c) => { three += fit([a, b, c]) === 1; }); }));
    assert.ok(three >= 2, it.sig); assert.equal(fit(KEYS), 1);
  }
});
test('the edge of the window says nothing about the height of the vertex: rows between the vertex and the edge on its side', () => {
  const r = rng(8), at = {}, n = 6000;
  for (let t = 0; t < n; t++) { const it = make(r), [y0, y1] = it.win[1], d = it.a > 0 ? it.k - y0 : y1 - it.k; assert.ok(y1 - y0 === 11 && d === it.s); at[d] = (at[d] || 0) + 1 / n; }
  console.log('pp-11-1-f rows beyond the vertex', JSON.stringify(at, (k, v) => (typeof v === 'number' ? +v.toFixed(3) : v)), 'parabolas', new Set(POOL.map((c) => eq(c))).size); assert.ok(Math.max(...Object.values(at)) < 0.52);
});
test('no finding open = a note; the ends; the deck', () => {
  const it = FIXED[0]('x'); assert.equal(eq(it), 'y = -x^2 + 2x + 3'); assert.deepEqual([it.h, it.k, it.c, it.root], [1, 4, 3, 3]); assert.ok(check(it, [], paraOf(...it.answer)).empty); lint(TEXT.none);
  POOL.forEach((c) => [1, 2, 3, 4, 5].forEach((k) => lint(solved(c, k, false)))); lint(solved(it, 0, true)); lintAll(Object.values(TEXT)); lintAll(Object.values(NAMES));
  assert.equal(frac([-6, 4]), '-{3|2}'); assert.equal(frac(paraAt(paraOf([1, 4], [3, 0]), 0)), '3'); deckOk(makeDeck, rng, it.sig);
});
