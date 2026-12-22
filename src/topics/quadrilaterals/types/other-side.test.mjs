// node --test src/topics/quadrilaterals/types/other-side.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT } from './other-side.js';
import { heightClear } from './measures.js';
import { shows, figOk, textOk, wrongTexts, different, long } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(32)); for (let i = 0; i < 2500; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig + c.kind, c])).values()];

test('the truth from the text; the height is not drawn before step 2', () => {
  for (const c of uniq) {
    const [, P, g, a] = c.text.match(/הוא \[\[(\d+)\]\].*הצלע \[\[(AB|CD)\]\] היא \[\[(\d+)\]\]/), h = Number(c.intro.match(/הוא \[\[(\d+)\]\]/)[1]);
    const b = (P - 2 * a) / 2; assert.ok(Number.isInteger(b) && b > 0 && b !== Number(a));
    assert.deepEqual(c.check1([String(b)]).ok, [true]); assert.deepEqual(c.check2([String(b * h)]).ok, [true]);
    const k = `s:${g}`; assert.deepEqual(shows(c.fig, c.veil(0)), { [k]: a, 's:BC': '?' });
    assert.deepEqual(Object.values(shows(c.fig, c.veil(1))).sort(), [a, String(b), String(h)].sort());
    const off = Object.keys(c.states(0)), drawn = [...c.fig.segs.map((s) => `s:${[s.a, s.b].sort().join('')}`), ...c.fig.angles.map((x) => x.id)];
    for (const id of drawn) assert.ok(off.includes(id), id); assert.ok(!off.includes('s:BC')); assert.deepEqual(c.states(1), {});
    assert.ok(Math.abs(long(c.fig, 'BC') / long(c.fig, 'AB') - b / a) < 1e-9);
    figOk(c.fig, c.h); assert.ok(heightClear(c.fig, c.h, c.fig.segs[0].a, '_H', 'BC'), c.sig); textOk(c.text, c.intro, c.done1, c.done2, TEXT.lesson);
  }
});
test('messages: clean, true, no answer in them', () => {
  for (const c of uniq) {
    const { a, b, P, S, hh } = c;
    for (const [, v, t] of wrongTexts(c.check1, [b], [P - a, P - 2 * a, P / 2, a, P / 4, P, 1, 77], [a, 4])) {
      if (/רק צלע אחת/.test(t)) assert.equal(v, P - a);
      if (/שנשארו יחד/.test(t)) assert.equal(v, 2 * b);
      if (/הצלע הנתונה/.test(t)) assert.equal(v, a);
    }
    for (const [, v, t] of wrongTexts(c.check2, [S], [a * b, a * hh, S / 2, P, a + b, 1, 999], [hh, b])) {
      if (/צלע בצלע/.test(t)) assert.equal(v, a * b);
      if (/לא לצלע/.test(t)) assert.equal(v, a * hh);
      if (/זה חצי/.test(t)) assert.equal(v * 2, S);
    }
  }
});
test('many cards', () => { cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.ok(different(cards) >= 300, String(different(cards))); });
