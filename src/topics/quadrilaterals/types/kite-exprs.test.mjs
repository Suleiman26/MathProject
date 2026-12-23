// node --test src/topics/quadrilaterals/types/kite-exprs.test.mjs   (BLIND=1 prints the blind rates)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT } from './kite-exprs.js';
import { shows, measure, figOk, textOk, wrongTexts, different } from './qd-testkit.mjs';
import { valueOf, optionsOk, blindOk, knownOk } from './eq-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(6)); for (let i = 0; i < 3000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig, c])).values()];

test('the truth from the drawing: ∢L has no expression and equals ∢R (TR = TL, BR = BL); the four make 360', () => {
  for (const c of uniq) {
    const s = shows(c.fig, c.veil(0)), e = shows(c.fig, c.veil(2)); assert.equal(s['a:L'], '?'); assert.equal(shows(c.fig, c.veil(1))['a:L'], '?');
    const f = (x) => valueOf(s['a:T'], x) + valueOf(s['a:B'], x) + 2 * valueOf(s['a:R'], x), x = (360 - f(0)) / (f(1) - f(0)); assert.ok(Number.isInteger(x) && x > 0);
    const T = valueOf(s['a:T'], x), B = valueOf(s['a:B'], x), R = valueOf(s['a:R'], x);
    for (const [n, v] of [['T', T], ['B', B], ['R', R], ['L', R]]) { assert.ok(Math.abs(measure(c.fig, n) - v) < 1e-6); assert.equal(e[`a:${n}`], `${v}°`); }
    assert.equal(c.line, `${T} + ${R} + ${B} + ${R} = 360`); assert.deepEqual(c.check([String(T), String(R)]).ok, [true, true]); optionsOk(c, x); knownOk(c, s, (n) => `a:${n}`); figOk(c.fig, c.h);
  }
});
test('the messages', () => {
  textOk(TEXT.lesson);
  for (const c of uniq) {
    textOk(c.text, c.done); const { T, B, R, x, a, p, c: k, q } = c;
    for (const [i, v, t] of wrongTexts(c.check, [T, R], [T, B, R, x, 180 - R, 180 - T, a * x, a * x - p, k * x, k * x - q, 90, 0, 200, 33], [a, p, k, q, a * x, k * x])) {
      if (/^זו \[\[∢B/.test(t)) assert.equal(v, B);
      if (/^זו זווית צד/.test(t)) assert.ok(!i && v === R);
      if (/לא משלימות/.test(t)) assert.ok(i && v === 180 - R && R !== 90);
      if (/^זה הערך של/.test(t)) assert.equal(v, x);
    }
  }
});
test('many cards, the option', () => { cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.ok(different(cards) >= 60, String(different(cards))); blindOk(cards); });
