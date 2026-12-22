// node --test src/topics/quadrilaterals/types/three-eq.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT } from './three-eq.js';
import { shows, figOk, textOk, wrongTexts, different, long } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(71)); for (let i = 0; i < 3000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig, c])).values()];
// the side of the triangles, from the text alone
const sideOf = (t) => { const m = t.match(/שווי-צלעות\. (.*?) הו?י?א \[\[(\d+)\]\]/), v = Number(m[2]); return /ההיקף/.test(m[1]) ? v / 5 : /הארוך/.test(m[1]) ? v / 2 : v; };

test('the truth from the text; three equilateral triangles; every printed length is the drawn one', () => {
  for (const c of uniq) {
    const s = sideOf(c.text), P = /מה ההיקף/.test(c.text), a2 = P ? 5 * s : 2 * s;
    assert.ok(Number.isInteger(s) && s >= 3); assert.deepEqual(c.check1([String(s)]).ok, [true]); assert.deepEqual(c.check2([String(a2)]).ok, [true]);
    const u = long(c.fig, 'AB') / s;
    for (const x of ['AB', 'CD', 'AD', 'BM', 'CM', 'AM', 'DM']) assert.ok(Math.abs(long(c.fig, x) / u - s) < 1e-9);
    // the asked side shows "?" and nothing shows an answer before its step
    const at = [0, 1, 2].map((n) => shows(c.fig, c.veil(n))), key = `s:${[...c.ask].sort().join('')}`;
    assert.equal(at[0][key], '?'); assert.equal(at[1][key], String(s));
    const nums = (o) => Object.values(o).filter((x) => /^\d+$/.test(x)).map(Number);
    assert.ok(!nums(at[0]).includes(c.kind[0] === 'L' ? 2 * s : s)); if (!P) { assert.ok(!nums(at[1]).includes(2 * s)); assert.ok(nums(at[2]).includes(2 * s)); }
    figOk(c.fig, c.h); textOk(c.text, c.done1, c.done2, TEXT.lesson, TEXT.title);
  }
});
test('messages: clean, true, no answer in them', () => {
  for (const c of uniq) {
    const { s } = c;
    for (const [, v, t] of wrongTexts(c.check1, [s], [2 * s, (2 * s) / 3, 3 * s, (5 * s) / 4, (5 * s) / 7, (5 * s) / 3, (5 * s) / 9, 1, 60])) {
      if (/זה כל הבסיס הארוך/.test(t)) assert.ok(c.kind[0] === 'B' && v === 2 * s);
      if (/יותר משלוש/.test(t)) assert.ok(c.kind[0] === 'P' && Math.abs(3 * v - 5 * s) < 1e-6);
      if (/סכום ההיקפים/.test(t)) assert.ok(c.kind[0] === 'P' && Math.abs(9 * v - 5 * s) < 1e-6);
      if (/לא מאחת/.test(t)) assert.ok(c.kind[0] === 'P' && Math.abs(4 * v - 5 * s) < 1e-6);
    }
    for (const [, v, t] of wrongTexts(c.check2, [c.ans2], [s, 3 * s, 4 * s, 7 * s, 9 * s, 2 * s, 5 * s, 1])) {
      if (/משלושת|שלושת/.test(t)) assert.equal(v, 9 * s);
      if (/משולש אחד/.test(t)) assert.equal(v, 3 * s);
      if (/צלע אחת/.test(t)) assert.equal(v, s);
    }
  }
});
test('many cards; copying the printed number', () => {
  cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); });
  assert.ok(different(cards) >= 200, `${different(cards)}`);
  const copy = cards.filter((c) => c.kind[0] === 'L').length / cards.length; assert.ok(copy < 0.45, `step 1 = the given number in ${copy}`);
});
