// qtypes ea-2-2-c "פירוק פותר משוואה": node --test src/topics/equations-advanced/solve-eq.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, head, check1, solved1, check2, msg2, solved2, lesson } from './solve-eq.js';
import { fac } from './product-sum.js';
import { fx, ev, clean } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const eqTrue = (t) => { for (const [, e] of t.matchAll(/\[\[([^\]]*=[^\]]*)\]\]/g)) { if (/^x = /.test(e) || / = 0$/.test(e)) continue; const p = e.split(' = '); assert.equal(ev(p[0], 2) + 0, ev(p[1], 2) + 0, t); } };

test('2000 cards: the roots are exactly −m, −n (brute force); the factoring multiplies back; Sulaiman\'s card', () => {
  for (const it of cards(11, 2000)) {
    const roots = []; for (let x = -20; x <= 20; x++) if (fx(it.expr)(x) === 0) roots.push(x);
    assert.deepEqual(roots, [-it.m, -it.n].sort((a, b) => a - b));
    for (const x of [-3, 2, 7]) assert.equal(fx(it.expr)(x) + 0, fx(fac(it.m, it.n))(x) + 0);
    assert.notEqual(it.m, -it.n); assert.notEqual(it.m, it.n);
    assert.ok(clean(head(it)) && clean(solved1(it)) && clean(solved2(it)) && clean(lesson(it)));
  }
  for (let seed = 1; seed < 100; seed++) assert.ok(cards(seed, 8).some((it) => it.expr === 'x^2 - 7x + 12'));
});
test('checks accept both orders; step 2 is never a copy of step 1; every message is true', () => {
  const seen = new Set();
  for (const it of cards(12, 600)) {
    assert.deepEqual(check1(it, [String(it.n), String(it.m)]).ok, [true, true]);
    assert.deepEqual(check2(it, [String(-it.n), `+${-it.m}`.replace('+-', '-')]).ok, [true, true]);
    assert.ok(check2(it, [String(it.m), String(it.n)]).ok.every((x) => !x), 'the step-1 numbers are wrong in step 2');
    for (let v = -20; v <= 20; v++) {
      if (v === -it.m || v === -it.n) continue;
      const t = msg2(it, 0, v, [v, 99]);
      if (/לא כש-/.test(t)) { seen.add('copy'); assert.ok(v === it.m || v === it.n); }
      else { seen.add('sub'); const [, e] = /\[\[(\([^\]]*) = (-?\d+)\]\]/.exec(t) || []; assert.ok(e, t); const P = Number(/= (-?\d+)\]\], לא/.exec(t)[1]); assert.equal(ev(e), P); assert.equal(P, (v + it.m) * (v + it.n)); assert.notEqual(P, 0); }
      eqTrue(t);
    }
    const dup = check2(it, [String(-it.m), String(-it.m)]); assert.deepEqual(dup.ok, [true, false]); assert.match(dup.msgs[0], /הפתרון השני/); seen.add('dup');
    assert.match(msg2(it, 0, 1.5, [1.5, 0]), /הציבו ובדקו/);
  }
  for (const k of ['copy', 'sub', 'dup']) assert.ok(seen.has(k), k);
});
