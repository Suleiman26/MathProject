// node --test src/topics/quadrilaterals/types/two-ways.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT, T } from './two-ways.js';
import { shows, figOk, textOk, wrongTexts, different, long } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(34)); for (let i = 0; i < 2400; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig + c.kind, c])).values()], eq = (x, y) => Math.abs(x - y) < 1e-9;

test('the truth from the text, both ways; the drawing is that rhombus', () => {
  for (const c of uniq) {
    const nums = [...c.text.matchAll(/\[\[(\d+(?:\.\d+)?)\]\]/g)].map((m) => Number(m[1])); let S, x, dd, a;
    if (c.byH) { const [d1, d2, s] = nums; a = s; S = d1 * d2 / 2; x = S / s; dd = [d1, d2]; }
    else { const [s, h, d] = nums; a = s; S = s * h; x = 2 * S / d; dd = [d, x]; }
    assert.ok(eq((dd[0] / 2) ** 2 + (dd[1] / 2) ** 2, a * a), 'a real rhombus');
    const show = (v) => String(Number(v.toFixed(6)));
    assert.deepEqual(c.check1([show(S)]).ok, [true]); assert.deepEqual(c.check2([show(x)]).ok, [true]); assert.ok(show(S).length <= 5 && show(x).length <= 5);
    const f = c.fig, k = long(f, 'BC') / a; assert.ok(eq(long(f, 'AC'), c.AC * k) && eq(long(f, 'BD'), c.BD * k));
    for (const [n, q] of [['_ma_na', 'AC'], ['_md_nd', 'BD']]) assert.ok(eq(Number(f.sides.find((s) => s.a + s.b === n).expr), c[q]), 'the number at a diagonal is its length');
    const s0 = Object.values(shows(f, c.veil(0))); assert.deepEqual(s0.map((v) => (v === '?' ? v : Number(v))).sort(), [...nums, '?'].sort()); 
    figOk(f, c.h); textOk(c.text, c.done1, c.done2, TEXT.lesson, TEXT.tip);
  }
});
test('messages: clean, true, no answer in them', () => {
  for (const c of uniq) {
    const { d6, d8, a, hh, S, dg, dq } = c;
    for (const [, v, t] of wrongTexts(c.check1, [S], [d6 * d8, S / 2, a * d6, a * d8, 4 * a, a * a, hh * dg, 1, 0.7, 9999].map((x) => Number(x.toFixed(6))), [4])) {
      if (/^זו מכפלת האלכסונים/.test(t)) assert.ok(eq(v, 2 * S));
      if (/זה חצי/.test(t)) assert.ok(eq(v, S / 2));
      if (/צלע בצלע/.test(t)) assert.ok(eq(v, a * a));
    }
    const x = c.byH ? hh : dq;
    for (const [, v, t] of wrongTexts(c.check2, [x], [S / a / 2, a, 2 * S / a, d6, d8, S, S / dg, 2 * S, S / a, 0.7, 9999].map((y) => Number(y.toFixed(6))), [a, dg])) {
      if (/מכפלת האלכסונים\. צריך/.test(t)) assert.ok(eq(v, 2 * S / a));
      if (/רק חצי/.test(t)) assert.ok(eq(v, dq / 2));
      if (/האלכסון הנתון\. במעוין/.test(t)) assert.ok(eq(v, dg));
    }
  }
});
test('many cards', () => { cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.equal(different(cards), 3 * T.length); });
