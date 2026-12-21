// qtypes ea-4-3-c "שני ערכים אסורים": node --test src/topics/equations-advanced/two-forbidden.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded, gcd } from './more-kit.js';
import { makeDeck, TEXT, check1, solved1, accept2, end2, lesson } from './two-forbidden.js';
import { fx, lintW, pieces } from './more-testkit.mjs';
import { drive, rootsOf } from './eq-drive.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };

test('3000 cards from the SHOWN equation: the forbidden values, the solution never one of them, none ↔ equal numerators', () => {
  const cs = cards(75, 3000), n = cs.length, c = { NONE: 0, ONE: 0 }, seen = new Set(); let last = '';
  for (const it of cs) {
    assert.notEqual(it.sig, last); last = it.sig; seen.add(it.sig); c[it.kind] += 1;
    const [L, R] = it.eq.split(' = ').map(fx), dens = [...it.eq.matchAll(/\|([^}]*)\}/g)].map((m) => fx(m[1])), tops = [...it.eq.matchAll(/\{(\d)\|/g)].map((m) => Number(m[1]));
    const bad = dens.map((d) => rootsOf(d)[0]); assert.equal(new Set(bad).size, 2);
    const sols = rootsOf((x) => (bad.includes(x) ? 1 : L(x) - R(x)));
    if (it.kind === 'NONE') { assert.deepEqual(sols, []); assert.equal(tops[0], tops[1]); } else { assert.deepEqual(sols, [it.x], it.eq); assert.ok(!bad.includes(it.x) && it.x !== 0); assert.equal(gcd(...tops), 1); }
    // step 1: any order; a value that is not forbidden gets the two real denominators
    assert.ok(check1(it, bad.map(String)).ok.every(Boolean)); assert.ok(check1(it, [...bad].reverse().map(String)).ok.every(Boolean));
    for (const v of [[-bad[0], bad[1]], [bad[0], -bad[1]], [0, 0], [bad[0], bad[0]], [1.5, bad[1]]]) {
      const res = check1(it, v.map(String)); if (res.ok.every(Boolean)) continue;
      for (const q of res.msgs) { assert.deepEqual(lintW(q), [], q); if (q === TEXT.twice) assert.equal(v[0], v[1]); else { const [x, d1, d2] = pieces(q); const z = Number(x.replace('x = ', '')); assert.equal(Number(d1), dens[0](z)); assert.equal(Number(d2), dens[1](z)); assert.ok(d1 !== '0' && d2 !== '0'); } }
    }
    const [l2, r2] = it.mult.split(' = ').map(fx); for (const x of [10, 13]) assert.ok(Math.abs(l2(x) - L(x) * dens[0](x) * dens[1](x)) < 1e-9 && Math.abs(r2(x) - R(x) * dens[0](x) * dens[1](x)) < 1e-9);
    assert.ok(!/\b1\(/.test(it.mult));
    assert.deepEqual(lintW(lesson(it), 20), [], lesson(it)); for (const t of [`[[${it.eq}]]`, solved1(it), end2(it), TEXT.line1]) assert.deepEqual(lintW(t), [], t);
  }
  console.log(`  ea-4-3-c: no solution ${Math.round((1000 * c.NONE) / n) / 10}%; cards ${seen.size}`);
  assert.ok(Math.abs(c.NONE / n - 0.2) < 0.02 && seen.size > 1000);
});
test('EqBox: the chips are the two brackets and their product; it reaches the answer or "none" on 500 cards', () => {
  for (const it of cards(76, 500)) {
    const r = drive(it.box, 'value', 'lcd'), ok = accept2(it); assert.equal(r.chips.length, 3, it.box);
    assert.ok(ok(r), `${it.box} ${JSON.stringify(r)}`); assert.equal(r.kind, it.kind === 'NONE' ? 'none' : 'value');
    assert.ok(!ok({ kind: 'all' })); assert.ok(!ok({ kind: 'value', value: (it.x ?? 0) + 1 })); if (it.kind === 'ONE') assert.ok(!ok({ kind: 'none' }));
  }
});
test('his own card is dealt early', () => { for (let s = 1; s < 60; s++) assert.ok(cards(s, 8).some((it) => it.eq === '{3|x - 1} = {5|x + 3}' && it.mult === '3(x + 3) = 5(x - 1)' && it.x === 7)); });
