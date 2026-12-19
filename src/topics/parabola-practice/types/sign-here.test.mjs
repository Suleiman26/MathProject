// node --test src/topics/parabola-practice/types/sign-here.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, FIXED, OPTS, wrong, why, head, ask, TEXT } from './sign-here.js';
import { rng, elCount } from './pp-kit.js';

const N = 5000;
const cards = (() => { const r = rng(17); return Array.from({ length: N }, (_, i) => make(r, `s${i}`)); })();
const f = (it, x) => (it.up ? 1 : -1) * (x - it.r1) * (x - it.r2);          // a real function with these roots and opening
const real = (it, x) => { const y = f(it, x); return y === 0 ? 'zero' : y > 0 ? 'pos' : 'neg'; };
const rate = (g) => cards.filter(g).length / N;

test('cards: roots, four different values, one per class, answers from a real function', () => {
  for (const it of cards) {
    assert.ok(it.r1 >= -6 && it.r2 <= 6 && it.r2 - it.r1 >= 2 && it.r2 - it.r1 <= 8);
    assert.equal(new Set(it.vals).size, 4);
    for (const v of it.vals) assert.ok(Number.isInteger(v) && v >= -9 && v <= 9);
    assert.ok(it.vals.some((v) => v < it.r1) && it.vals.some((v) => v > it.r2) && it.vals.some((v) => v > it.r1 && v < it.r2));
    it.vals.forEach((v, i) => assert.equal(it.ans[i], real(it, v)));
    assert.ok(it.vals.filter((v) => v === it.r1 || v === it.r2).length <= 1);
  }
});

test('x = 0 asked next to the option "שווה 0": 0 only when 0 is a root (Fable SHOULD)', () => {
  let asked = 0, asRoot = 0;
  for (const it of cards) it.vals.forEach((v, i) => {
    if (v !== 0) return;
    asked += 1;
    if (it.r1 === 0 || it.r2 === 0) { asRoot += 1; assert.equal(it.ans[i], 'zero'); } else assert.notEqual(it.ans[i], 'zero');
  });
  assert.ok(asked > 0 && asRoot > 0);
});

test('the fixed card: roots −1 and 3, ∪, values 0, 5, −4, 3; dealt within the first 8', () => {
  const c = FIXED[0]('t');
  assert.deepEqual(c.ans, ['neg', 'pos', 'pos', 'zero']);
  assert.match(head(c), /חותך את ציר \[\[x\]\] ב-\[\[x = -1\]\] וב-\[\[x = 3\]\] \(השורשים\)/);
  for (let s = 1; s <= 40; s++) {
    const d = makeDeck(rng(s));
    const first = Array.from({ length: 8 }, () => d());
    assert.equal(first.filter((it) => it.key.startsWith('fixed')).length, 1);
  }
});

test('messages true for their card; ≤ 40 elements; no full stop after math; the head names no formula', () => {
  for (const it of cards.slice(0, 1500)) it.vals.forEach((v, i) => {
    const right = it.ans[i];
    for (const o of OPTS) {
      if (o.key === right) continue;
      const m = wrong(it, v, o.key);
      if (right === 'zero') assert.match(m, /הוא שורש/);
      else if (o.key === 'zero') assert.ok(m.includes(`x = ${it.r1}`) && m.includes(`x = ${it.r2}`));
      else {
        const where = v < it.r1 ? 'משמאל לשני השורשים' : v > it.r2 ? 'מימין לשני השורשים' : 'בין השורשים';
        assert.ok(m.includes(where), m);
        assert.ok(m.includes(right === 'pos' ? 'מעל ציר' : 'מתחת לציר'));
      }
      assert.ok(elCount(m) + 1 <= 40);
      assert.ok(!/\]\]\./.test(m));
    }
    assert.ok(!/\]\]\./.test(why(it, v) + ask(v) + head(it)));
    assert.ok(!head(it).includes('y ='));
  });
  assert.ok(!/\]\]\./.test(TEXT.lesson));
});

test('shortcuts (5000 cards; numbers in the report)', () => {
  let btN = 0, btOk = 0, posN = 0, posOk = 0, first0 = 0, unused = 0, unused1 = 0, unusedB = 0;
  const r = rng(3);
  for (const it of cards) {
    it.vals.forEach((v, i) => {
      if (v > it.r1 && v < it.r2) { btN += 1; if (it.ans[i] === 'neg') btOk += 1; }
      posN += 1; if ((v > 0 ? 'pos' : v < 0 ? 'neg' : 'zero') === it.ans[i]) posOk += 1;
    });
    if (it.ans[0] === 'zero') first0 += 1;
    const left = OPTS.map((o) => o.key).filter((k) => !it.ans.slice(0, 3).includes(k));
    const g = left.length ? left[Math.floor(r() * left.length)] : OPTS[Math.floor(r() * 3)].key;
    if (g === it.ans[3]) unused += 1;                                       // among the unused ones (2-way when two are left)
    if (left.length === 1 && left[0] === it.ans[3]) unused1 += 1;          // Fable's measure: only when exactly one is left
    const g1 = left.length === 1 ? left[0] : OPTS[Math.floor(r() * 3)].key; // the same, with a blind guess otherwise
    if (g1 === it.ans[3]) unusedB += 1;
  }
  const rootShare = rate((it) => it.ans.includes('zero'));
  console.log(`pp-10-1-c: between=negative ${(btOk / btN).toFixed(3)}/between-step, positive-x→positive ${(posOk / posN).toFixed(3)}/step, unused-option ${(unused1 / N).toFixed(3)} (+ blind guess otherwise ${(unusedB / N).toFixed(3)}, 2-way ${(unused / N).toFixed(3)}), root present ${rootShare.toFixed(3)}, zero-on-the-first-value ${(first0 / N).toFixed(3)}, blind 0.333/step`);
  assert.ok(Math.abs(btOk / btN - 0.5) < 0.02);
  assert.ok(posOk / posN <= 0.55);
  assert.ok(unused1 / N <= 0.4);
  assert.ok(unusedB / N <= 0.45 && unused / N <= 0.45);  // every root card holds all three answers (between ≠ outside, plus 0)
  assert.ok(Math.abs(rootShare - 0.6) < 0.02);
  assert.ok(first0 / N <= 0.35);
});
