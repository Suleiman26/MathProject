// node --test src/topics/quadrilaterals/types/two-triangles.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT } from './two-triangles.js';
import { shows, figOk, textOk, wrongTexts, different } from './qd-testkit.mjs';

const N = Number(process.env.QD_N || 400);                          // a card here is laid out up to six times (25 ms): QD_N=2000 for the long run
const cards = []; { const d = makeDeck(seeded(21)); for (let i = 0; i < N; i++) cards.push(d()); }
const num = (t) => parseInt(t, 10);

test('the truth from the drawing: the four given angles give everything; honest and free', () => {
  for (const c of new Map(cards.map((x) => [x.sig, x])).values()) {
    const s = shows(c.fig, c.veil(0));
    assert.deepEqual(Object.entries(s).filter(([, t]) => t !== '?').map(([k]) => k).sort(), ['a:B', 'a:BAC', 'a:DAC', 'a:DCA']);
    const bca = 180 - num(s['a:BAC']) - num(s['a:B']), d = 180 - num(s['a:DAC']) - num(s['a:DCA']), a = num(s['a:BAC']) + num(s['a:DAC']), cc = bca + num(s['a:DCA']);
    assert.deepEqual(c.check1([String(bca), String(d)]).ok, [true, true]); assert.deepEqual(c.check2([String(a), `${cc}°`]).ok, [true, true]);
    assert.equal(a + num(s['a:B']) + cc + d, 360); assert.equal(c.line, `${a} + ${num(s['a:B'])} + ${cc} + ${d} = 360`);
    figOk(c.fig, c.h);
  }
});
test('messages: clean, true, no answer in them', () => {
  for (const c of cards.slice(0, 500)) {
    textOk(c.text, c.done1, c.done2, TEXT.lesson);
    const T = [c.BAC, c.B, c.DAC, c.DCA, 360 - c.BAC - c.B, 180 - c.B, 180 - c.BAC, c.BAC + c.B, 0, 180, 200, 33, c.D, c.BCA];
    for (const [i, v, t] of wrongTexts(c.check1, [c.BCA, c.D], T, [c.BAC, c.B, c.DAC, c.DCA])) {
      const [p, q] = i ? [c.DAC, c.DCA] : [c.BAC, c.B];
      if (/שתיהן/.test(t)) assert.ok(v === 180 - p || v === 180 - q);
      if (/כבר נתונה/.test(t)) assert.ok(v === p || v === q);
      if (/הסכום של שתי/.test(t)) assert.equal(v, p + q);
    }
    for (const [i, v, t] of wrongTexts(c.check2, [c.A, c.C], [...T, 360], [])) if (/חלק אחד/.test(t)) assert.ok((i ? [c.BCA, c.DCA] : [c.BAC, c.DAC]).includes(v));
  }
});
test('many cards, never the same twice in a row', () => {
  cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); });
  assert.ok(different(cards) > Math.min(0.7 * N, 800), String(different(cards)));
});
