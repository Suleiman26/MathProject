// node --test src/topics/quadrilaterals/types/angle-exprs.test.mjs   (BLIND=1 prints the blind rates)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT } from './angle-exprs.js';
import { shows, measure, figOk, textOk, wrongTexts, different } from './qd-testkit.mjs';
import { valueOf, optionsOk, blindOk, knownOk } from './eq-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(6)); for (let i = 0; i < 3000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig, c])).values()], Q = ['A', 'B', 'C', 'D'];
/** x from the drawing alone: the four expressions have to make 360 */
const xOf = (s) => { const f = (x) => Q.reduce((t, n) => t + valueOf(s[`a:${n}`], x), 0), k = f(1) - f(0); return (360 - f(0)) / k; };

test('the truth from the drawing: the four expressions make 360, and every angle is drawn as big as its expression says', () => {
  for (const c of uniq) {
    const s = shows(c.fig, c.veil(0)), e = shows(c.fig, c.veil(2)), x = xOf(s); assert.equal(x, c.x); assert.ok(Number.isInteger(x) && x > 0);
    const a = Q.map((n) => valueOf(s[`a:${n}`], x));
    Q.forEach((n, i) => { assert.ok(/x/.test(s[`a:${n}`])); assert.equal(e[`a:${n}`], `${a[i]}°`); assert.ok(Math.abs(measure(c.fig, n) - a[i]) < 1e-6); });
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) assert.ok(Math.abs(a[i] + a[j] - 180) > 5, `sides that look parallel: ${a}`);
    assert.equal(new Set(a).size, 4); assert.deepEqual(c.check([String(Math.max(...a)), String(Math.min(...a))]).ok, [true, true]);
    assert.equal(c.line, `${a.join(' + ')} = 360`); optionsOk(c, x); knownOk(c, s, (n) => `a:${n}`); figOk(c.fig, c.h);
  }
});
test('the messages', () => {
  textOk(TEXT.lesson);
  for (const c of uniq) {
    textOk(c.text, c.done); const { ang, max, min, x } = c;
    for (const [i, v, t] of wrongTexts(c.check, [max, min], [...ang, x, 2 * x, 180 - max, 180 - min, 90, 0, 400, 33], [...ang, ...c.E.flat(), ...c.E.map((e) => e[0] * x)])) {
      if (/^זו הזווית/.test(t)) { assert.ok(ang.includes(v)); assert.ok(i ? v > min : v < max); }
      if (/^זה הערך של/.test(t)) assert.ok(v === x && !ang.includes(x));
    }
  }
});
test('many cards, the option', () => { cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.ok(different(cards) >= 900, String(different(cards))); blindOk(cards); });
