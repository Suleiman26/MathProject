// node --test src/topics/quadrilaterals/types/rhomb-inside.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, H } from './rhomb-inside.js';
import { shows, figOk, textOk, wrongTexts, different, long } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(12)); for (let i = 0; i < 4400; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig, c])).values()];

test('the truth from the text: the head angle, the side; the drawing agrees and shows no more than the text', () => {
  for (const c of uniq) {
    const t = c.text, A = /∢A = (\d+)/.test(t) ? Number(RegExp.$1) : 180 - Number(t.match(/∢ABC = (\d+)/)[1]);
    const s = /הצלע הוא \[\[(\d+)/.test(t) ? Number(RegExp.$1) : Number(t.match(/ההיקף הוא \[\[(\d+)/)[1]) / 4;
    assert.equal(c.right, A === 60 ? 'eq' : 'iso');
    const want = A === 60 ? s : (180 - A) / 2; assert.deepEqual(c.check([String(want)]).ok, [true]); assert.ok(Number.isInteger(want));
    assert.ok(Math.abs(long(c.fig, 'BD') / long(c.fig, 'AB') - 2 * Math.sin(A * Math.PI / 360)) < 1e-9); assert.ok(A < 90, 'BD is the short diagonal');
    const seen = shows(c.fig, c.veil(0)); assert.deepEqual(seen, { ...(/∢A =/.test(t) ? { 'a:A': `${A}°` } : {}), ...(/הצלע הוא/.test(t) ? { 's:AD': String(s) } : {}) });
    figOk(c.fig, H);
  }
});
test('step 1: no answer wins far above chance, and the givens do not tell', () => {
  const eq = (l) => l.filter((c) => c.eq).length / l.length;
  assert.ok(Math.abs(eq(cards) - 6 / 11) < 0.01, String(eq(cards)));
  for (const k of ['s', 'p']) { const e = eq(cards.filter((c) => c.len === k)); assert.ok(e > 0.4 && e < 0.65, `${k} ${e}`); }
  for (const k of ['A', 'B']) { const e = eq(cards.filter((c) => c.given === k)); assert.ok(e > 0.4 && e < 0.65, `${k} ${e}`); }
  for (const c of uniq) textOk(c.text, c.ask1, c.why1, c.done, c.lesson, Object.keys({ eq: 1, iso: 1, right: 1 }).filter((k) => k !== c.right).map(c.wrong1));
});
test('step 2 messages', () => {
  for (const c of uniq) {
    const a = c.eq ? c.s : c.base;
    for (const [, v, t] of wrongTexts(c.check, [a], [c.P, c.P / 2, c.P / 3, 2 * c.s, c.s / 2, c.whole, c.A, 60, 90, 0, 33, 200], [c.s, c.P, c.whole, 60])) {
      if (/זה היקף/.test(t)) assert.equal(v, 4 * c.s);
      if (/זוויות הבסיס יחד/.test(t)) assert.equal(v, 2 * c.base);
      if (/כל הזווית/.test(t)) assert.equal(v, 2 * c.base);
    }
  }
});
test('many cards', () => { cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.ok(different(cards) > 250, String(different(cards))); });
