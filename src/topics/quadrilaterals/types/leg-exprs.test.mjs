// node --test src/topics/quadrilaterals/types/leg-exprs.test.mjs   (BLIND=1 prints the blind rates)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT } from './leg-exprs.js';
import { shows, measure, figOk, textOk, wrongTexts, different } from './qd-testkit.mjs';
import { valueOf, optionsOk, blindOk, knownOk } from './eq-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(6)); for (let i = 0; i < 3000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig, c])).values()];

test('the truth from the drawing: AD is parallel to BC, the two expressions stand at one leg and make 180', () => {
  for (const c of uniq) {
    const s = shows(c.fig, c.veil(0)), e = shows(c.fig, c.veil(2)), ids = Object.keys(s); assert.equal(ids.length, 2);
    const [p, q] = c.two; assert.ok(ids.includes(`a:${p}`) && ids.includes(`a:${q}`)); assert.ok(c.text.includes(`ליד השוק [[${c.leg}]]`)); assert.deepEqual([...c.leg], c.two);
    const f = (x) => valueOf(s[`a:${p}`], x) + valueOf(s[`a:${q}`], x), x = (180 - f(0)) / (f(1) - f(0)); assert.ok(Number.isInteger(x) && x > 0);
    const a = [p, q].map((n) => valueOf(s[`a:${n}`], x)), P = c.fig.points;
    assert.ok(Math.abs(P.A[1] - P.D[1]) < 1e-9 && Math.abs(P.B[1] - P.C[1]) < 1e-9);
    [p, q].forEach((n, i) => { assert.ok(a[i] > 0); assert.ok(Math.abs(measure(c.fig, n) - a[i]) < 1e-6); assert.equal(e[`a:${n}`], `${a[i]}°`); });
    const m = (n) => measure(c.fig, n);
    assert.ok(Math.abs(m('A') + m('D') - 180) > 7 && Math.abs(m('A') - m('D')) > 7, 'looks like a parallelogram or like equal legs');
    assert.deepEqual(c.check(a.map(String)).ok, [true, true]); optionsOk(c, x); knownOk(c, s, (n) => `a:${n}`); figOk(c.fig, c.h);
  }
});
test('the messages', () => {
  textOk(TEXT.lesson);
  for (const c of uniq) {
    textOk(c.text, c.done); const { ang, x, E } = c;
    for (const [i, v, t] of wrongTexts(c.check, ang, [...ang, x, E[0][0] * x, E[1][0] * x, E[0][0] * x - E[0][1], E[1][0] * x - E[1][1], 90, 0, 200, 33], E.flat())) {
      if (/^זה הערך של/.test(t)) assert.equal(v, x);
      if (/^זה רק/.test(t)) assert.equal(v, E[i][0] * x);
      if (/לסימן/.test(t)) assert.equal(v, E[i][0] * x - E[i][1]);
      if (/איזה ביטוי שייך/.test(t)) assert.equal(v, ang[1 - i]);
    }
  }
});
test('many cards, both legs, the option', () => {
  cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.ok(different(cards) >= 1000, String(different(cards)));
  assert.ok(Math.abs(cards.filter((c) => c.leg === 'AB').length / cards.length - 0.5) < 0.03); blindOk(cards);
});
