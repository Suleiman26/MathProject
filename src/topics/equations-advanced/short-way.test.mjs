// qtypes ea-6-5-b "הדרך הקצרה": node --test src/topics/equations-advanced/short-way.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, TEXT, WAYS, verdict, bestWays, check2, rows2, solved2, lesson } from './short-way.js';
import { fx, lintW, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
/** the coefficients [a, b, c] of a quadratic function, from its values */
const coefs = (f) => { const c = f(0), s = f(1) + f(-1) - 2 * c; return [s / 2, (f(1) - f(-1)) / 2, c]; };
const isSq = (v) => v >= 0 && Number.isInteger(Math.sqrt(v));

test('3000 cards from the shown text: roots, and each way really works / does not', () => {
  const cs = cards(64, 3000), n = cs.length, first = { root: 0, factor: 0, expand: 0 }, kinds = {}, seen = new Set();
  for (const it of cs) {
    kinds[it.kind] = (kinds[it.kind] || 0) + 1; seen.add(it.sig);
    const [L, R] = it.eq.split(' = ').map(fx), sols = []; for (let x = -200; x <= 200; x++) if (Math.abs(L(x) - R(x)) < 1e-9) sols.push(x);
    assert.deepEqual(sols, it.roots, it.eq); assert.ok(sols.every((x) => x && Math.abs(x) <= 12)); assert.equal(rows2(it).length, sols.length);
    assert.deepEqual(lintW(`[[${it.eq}]]`, 25), [], it.eq);
    // what the maths says, from the shown equation (left = (x + p)^2, or that minus x^2)
    const [r2, r1, r0] = coefs(R), D = coefs((x) => L(x) - R(x)), own = it.eq.startsWith('(') && !/ - x\^2 = /.test(it.eq);
    const rightNumber = r2 === 0 && r1 === 0;
    const rightSq = r2 === 1 && r1 * r1 === 4 * r0;                          // a square on the right: difference of squares
    const common = own && !rightNumber && R(-it.p) === 0;                    // x + p is a factor of the right side
    const factorWorks = !own || (rightNumber && isSq(r0)) || rightSq || common;
    for (const { key } of WAYS) {
      const v = verdict(it, key), text = v.best || v.also || v.no; assert.equal([v.best, v.also, v.no].filter(Boolean).length, 1); assert.deepEqual(lintW(text), [], text);
      if (key === 'root') assert.equal(!v.no, own && rightNumber, it.eq);
      if (key === 'factor') assert.equal(!v.no, factorWorks, it.eq);
      if (key === 'expand') assert.equal(!!v.best, D[0] === 0, it.eq);
      if (/משוואה ריבועית מלאה/.test(text)) assert.ok(D[0] && D[1] && D[2], it.eq);
      if (/מתבטל/.test(text)) assert.equal(D[0], 0, it.eq);
      if (/באגף ימין יש/.test(text)) assert.ok(/x/.test(it.eq.split(' = ')[1])); if (/מחוץ לסוגריים/.test(text)) assert.ok(/\)\^2 - x\^2/.test(it.eq));
      if (/מופיע בשני האגפים/.test(text)) { const b = pieces(text)[0]; assert.ok(it.eq.split(' = ').every((s) => s.includes(`(${b})`))); }
    }
    const best = bestWays(it); assert.equal(best.length, it.kind === 'DSQ' ? 2 : 1); best.forEach((b) => { first[b] += 1; });
    // step 2
    assert.ok(check2(it, it.roots.map(String)).ok.every(Boolean)); assert.ok(check2(it, [...it.roots].reverse().map(String)).ok.every(Boolean));
    if (it.roots.length === 2) { assert.match(check2(it, [String(it.roots[0]), '']).note, /השלימו גם/); assert.deepEqual(check2(it, [it.roots[0], it.roots[0]].map(String)).msgs, ['את אותו ערך כתבתם פעמיים']); }
    for (const v of [it.p, -it.p, 0, 1, it.roots[0] + 1, 40]) {
      if (it.roots.includes(v)) continue; const t = [...it.roots]; t[0] = v; const [m] = check2(it, t.map(String)).msgs; assert.deepEqual(lintW(m), [], m);
      const p = pieces(m).slice(1).map((s) => Number(s.replace(/,/g, ''))); assert.deepEqual(p, [L(v), R(v)], m); assert.notEqual(p[0], p[1]);
    }
    for (const t of [solved2(it), lesson(it)]) assert.deepEqual(lintW(t, 22), [], t);
    const eqs = pieces(lesson(it)).filter((s) => s.includes(' = ')), at = (s) => { const [a, b] = s.split(' = ').map(fx); return it.roots.filter((x) => Math.abs(a(x) - b(x)) < 1e-9).length; };
    assert.ok(eqs.every((s) => at(s) >= 1), lesson(it));
  }
  const pc = (v) => Math.round((100 * v) / n);
  console.log(`  ea-6-5-b: first tap right with root / factor / expand ${pc(first.root)}/${pc(first.factor)}/${pc(first.expand)}%; cards ${seen.size}; ${JSON.stringify(kinds)}`);
  for (const v of Object.values(first)) assert.ok(v / n < 0.37);
});
test('his two cards are dealt early', () => {
  for (let s = 1; s < 60; s++) { const e = cards(s, 8).map((it) => it.eq); assert.ok(e.includes('(x - 4)^2 = 25') && e.includes('(x + 2)^2 - x^2 = 20')); }
  assert.deepEqual(lintW(TEXT.ask1), []);
});
