// node --test src/topics/quadrilaterals/types/side-exprs.test.mjs   (BLIND=1 prints the blind rates)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT } from './side-exprs.js';
import { shows, long, figOk, textOk, wrongTexts, different } from './qd-testkit.mjs';
import { valueOf, optionsOk, blindOk, knownOk } from './eq-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(6)); for (let i = 0; i < 3000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig, c])).values()];

test('the truth from the drawing and the perimeter in the text', () => {
  for (const c of uniq) {
    const s = shows(c.fig, c.veil(0)), e = shows(c.fig, c.veil(2)), P = Number(c.text.match(/ההיקף שלו הוא \[\[(\d+)\]\]/)[1]), f = (x) => 2 * (valueOf(s['s:AB'], x) + valueOf(s['s:BC'], x));
    const x = (P - f(0)) / (f(1) - f(0)), a = valueOf(s['s:AB'], x), b = valueOf(s['s:BC'], x); assert.ok(Number.isInteger(x) && x > 0);
    assert.ok(b > a); assert.equal(2 * (a + b), P); assert.ok(Math.abs(long(c.fig, 'BC') / long(c.fig, 'AB') - b / a) < 1e-9);
    assert.equal(e['s:AB'], String(a)); assert.equal(e['s:BC'], String(b)); assert.deepEqual(c.check([String(b), String(a * b)]).ok, [true, true]);
    assert.ok(c.text.includes(`[[${s['s:BC'].replace('−', '-')}]]`)); optionsOk(c, x); knownOk(c, s, (n) => `s:${n}`); figOk(c.fig, c.h);
  }
});
test('the messages', () => {
  textOk(TEXT.lesson);
  for (const c of uniq) {
    textOk(c.text, c.done); const { x, long: b, P, S, m, k } = c;
    for (const [i, v, t] of wrongTexts(c.check, [b, S], [x, b, x + b, P, S, S / 2, 2 * S, P / 2, m * x, m * x - k, 1, 0], [m, k, P])) {
      if (/ההיקף\. מחפשים/.test(t)) assert.equal(v, P);
      if (/חצי מההיקף/.test(t)) assert.ok(!i && v === P / 2);
      if (/חצי מהשטח/.test(t)) assert.equal(v, S / 2);
      if (/פעמיים השטח/.test(t)) assert.equal(v, 2 * S);
      if (/^זה השטח/.test(t)) assert.equal(v, S);
    }
  }
});
test('many cards, the option', () => { cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.ok(different(cards) >= 200, String(different(cards))); blindOk(cards); });
