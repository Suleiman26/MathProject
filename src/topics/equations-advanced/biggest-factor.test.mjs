// qtypes ea-2-1-c "הגורם הגדול ביותר": node --test src/topics/equations-advanced/biggest-factor.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded, gcd } from './more-kit.js';
import { makeDeck, head, wrong, why, lesson, leftover } from './biggest-factor.js';
import { fx, clean } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };

test('2000 cards: four true factorings, exactly one full, right position uniform', () => {
  const cs = cards(61, 2000); const pos = [0, 0, 0, 0];
  for (const it of cs) {
    const E = fx(it.expr);
    assert.equal(new Set(it.opts.map((o) => o.text)).size, 4);
    let full = 0;
    it.opts.forEach((o, i) => {
      for (const x of [-2, 1, 3, 4]) assert.equal(fx(o.text)(x), E(x), `${o.text} vs ${it.expr}`);
      const ins = o.inside.filter((v) => v !== 0); const n = ins.reduce((a, v) => gcd(a, v), 0); const xAll = o.inside[2] === 0;
      const isFull = n === 1 && !xAll;
      if (isFull) { full += 1; assert.equal(o.key, 'right'); pos[i] += 1; }
      assert.equal(leftover(o) === '', isFull);
    });
    assert.equal(full, 1);
  }
  for (const p of pos) assert.ok(p / cs.length > 0.22 && p / cs.length < 0.28, `pos ${p}`);
});
test('messages name what is still common, and it really divides both terms in the bracket', () => {
  for (const it of cards(62, 800)) {
    for (const o of it.opts.filter((x) => x.key !== 'right')) {
      const m = wrong(it, o.key); assert.ok(clean(m), m);
      const br = /\[\[\((.*?)\)\]\]/.exec(m)[1]; assert.equal(br, o.inn);
      const lo = leftover(o);
      const terms = o.inside.map((c, k) => [c, 2 - k]).filter(([c]) => c !== 0);
      if (lo === 'x') { assert.match(m, /עוד יש \[\[x\]\]/); assert.ok(terms.every(([, e]) => e >= 1)); }
      else {
        const t = /להוציא \[\[(\d*)(x?)\]\]/.exec(m); const c = Number(t[1] || 1);
        assert.ok(c > 1 || t[2]); assert.ok(terms.every(([v, e]) => v % c === 0 && (!t[2] || e >= 1)), m);
        assert.equal(terms.map(([v]) => v / c).reduce((a, v) => gcd(a, v), 0), 1, 'the leftover is the WHOLE common part');
      }
    }
    for (const s of [head(it), why(it), lesson()]) assert.ok(clean(s), s);
  }
});
