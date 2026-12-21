// qtypes ea-4-1-a "שני מכנים": node --test src/topics/equations-advanced/pair-dens.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded, gcd } from './more-kit.js';
import { makeDeck, TEXT, check1, solved1, ask2, xLine, lesson } from './pair-dens.js';
import { eqSolved } from '../../components/geo/steps-core.js';
import { fx, lintW, pieces } from './more-testkit.mjs';
import { drive, rootsOf } from './eq-drive.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };

test('3000 cards from the SHOWN equation: one solution, the smallest common denominator, messages true', () => {
  const cs = cards(72, 3000), n = cs.length, c = { bigger: 0, product: 0, xL: 0, BOTH: 0, COEF: 0, TAIL: 0 }, seen = new Set(); let last = '';
  for (const it of cs) {
    assert.notEqual(it.sig, last); last = it.sig; seen.add(it.sig); c[it.fam] += 1;
    const [L, R] = it.eq.split(' = ').map(fx), f = (x) => L(x) - R(x); assert.deepEqual(rootsOf(f), [it.x], it.eq); assert.ok(it.x !== 0 && Math.abs(it.x) <= 30);
    const fr = [...it.eq.matchAll(/\{(\d*)x\|(\d+)\}/g)].map((m) => [Number(m[1] || 1), Number(m[2])]); assert.equal(fr.length, 2);
    for (const [k, d] of fr) assert.equal(gcd(k, d), 1);
    const [d1, d2] = fr.map((x) => x[1]); let m = 1; while (m % d1 || m % d2) m += 1; assert.equal(m, it.L); assert.ok(m <= 30 && d1 !== d2);
    if (Math.max(d1, d2) === m) c.bigger += 1; if (d1 * d2 === m) c.product += 1; if (it.x === m) c.xL += 1;
    assert.ok(check1(it, [String(m)]).ok[0]);
    for (const v of [d1, d2, d1 + d2, d1 * d2, 2 * m, 0, 1.5]) {
      if (v === m) continue; const [q] = check1(it, [String(v)]).msgs; assert.deepEqual(lintW(q), [], q);
      if (/לא מתחלק/.test(q)) { const [a, b] = pieces(q).map(Number); assert.ok(a === v && a % b); } else if (/קטן יותר/.test(q)) assert.ok(v % d1 === 0 && v % d2 === 0 && v > m);
    }
    const [l2, r2] = it.mult.split(' = ').map(fx); for (const x of [-4, 1, 9]) assert.ok(Math.abs(l2(x) - m * L(x)) < 1e-9 && Math.abs(r2(x) - m * R(x)) < 1e-9, it.mult);
    assert.deepEqual(lintW(`[[${it.eq}]]`), [], it.eq); assert.deepEqual(lintW(lesson(it), 22), [], lesson(it)); for (const t of [solved1(it), ask2(it), xLine(it), TEXT.line1]) assert.deepEqual(lintW(t), [], t);
  }
  const pc = (v) => Math.round((1000 * v) / n) / 10;
  console.log(`  ea-4-1-a: L = the bigger ${pc(c.bigger)}%, the product ${pc(c.product)}%; x = L ${pc(c.xL)}%; ${pc(c.BOTH)}/${pc(c.COEF)}/${pc(c.TAIL)}; cards ${seen.size}`);
  assert.ok(c.bigger / n < 0.36 && c.product / n < 0.36 && c.xL / n < 0.21 && Math.abs(c.BOTH / n - 0.5) < 0.02);
});
test('EqBox reaches x = the answer on 500 cards, also × a bigger multiple; most moves', () => {
  let max = 0;
  for (const it of cards(73, 500)) for (const k of [it.L, 2 * it.L]) { const r = drive(it.box, 'value', k); assert.equal(r.kind, 'value'); assert.ok(eqSolved(r, it.x), it.box); assert.ok(!eqSolved(r, it.x + 1)); max = Math.max(max, r.moves); }
  console.log(`  ea-4-1-a: at most ${max} steps in EqBox`);
});
test('his own card is dealt early', () => { for (let s = 1; s < 60; s++) assert.ok(cards(s, 8).some((it) => it.eq === '{x|2} + {x|3} = 5' && it.x === 6 && it.mult === '3x + 2x = 30')); });
