// node --test src/topics/quadrilaterals/types/perimeter-area.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT, PAIRS, fits } from './perimeter-area.js';
import { shows, figOk, textOk, wrongTexts, different } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(31)); for (let i = 0; i < 4000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig, c])).values()];

test('the truth from the text; the drawing shows no answer before it is found', () => {
  for (const c of uniq) {
    const [P, S] = [...c.text.matchAll(/\[\[(\d+)\]\]/g)].map((m) => Number(m[1])), a = P / 4, b = Math.sqrt(S);
    assert.ok(Number.isInteger(a) && Number.isInteger(b) && a !== b && a !== 4 && b !== 4);
    assert.deepEqual(c.check1([String(a), String(a * a)]).ok, [true, true]); assert.deepEqual(c.check2([String(b), String(4 * b)]).ok, [true, true]);
    assert.deepEqual(Object.values(shows(c.fig, c.veil(0))), ['?', '?']); assert.deepEqual(Object.values(shows(c.fig, c.veil(1))), [String(a), '?']);
    assert.deepEqual(c.lines(0).map((l) => l.t), [`P = ${P}`, 'S = ?', `S = ${S}`, 'P = ?']);
    assert.deepEqual(c.lines(2).map((l) => l.t), [`P = ${P}`, `S = ${a * a}`, `S = ${S}`, `P = ${4 * b}`]);
    figOk(c.fig, c.h); assert.ok(fits(c.fig, c.h, c.lines(2).map((l) => [l.k, l.t])), c.sig);
    textOk(c.text, c.done1, c.done2, TEXT.lesson);
  }
});
test('messages: clean, true, no answer in them', () => {
  for (const c of uniq) {
    const { a, b, P, S, A, Q } = c;
    for (const [i, v, t] of wrongTexts(c.check1, [a, A], [P / 2, P, P / 3, P * P, 2 * a, P * P / 4, 4, 7, a, A, 0, 1.5], [P])) {
      if (/שתי צלעות יחד/.test(t)) assert.equal(v, 2 * a);
      if (/חצי ההיקף/.test(t)) assert.equal(v, (P / 2) ** 2);
      if (/מתאים לשטח/.test(t)) assert.ok(i === 0 && v * v === P);
      if (/^זה ההיקף\. /.test(t)) assert.equal(v, P);
    }
    for (const [i, v, t] of wrongTexts(c.check2, [b, Q], [S / 4, S / 2, S, 2 * b, 3 * b, 4 * S, b, Q, 0, 1, 33], [S, 4])) {
      if (/חלוקה/.test(t)) assert.ok(i === 0 && v === S / 4);
      if (/שלוש צלעות/.test(t)) assert.equal(v, 3 * b);
      if (/כפלתם את השטח/.test(t)) assert.equal(v, 4 * S);
    }
  }
});
test('both numbers wrong: both are marked, one note, on the side', () => {
  const c = makeDeck(seeded(5))(), r = c.check1(['33', '34']); assert.deepEqual(r.ok, [false, false]); assert.equal(r.msgs.length, 1); assert.match(r.msgs[0], /^הצלע לא נכונה/);
  const q = c.check2(['33', '34']); assert.deepEqual(q.ok, [false, false]); assert.equal(q.msgs.length, 1); assert.match(q.msgs[0], /^הצלע לא נכונה/);
});
test('many cards', () => { cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.equal(different(cards), PAIRS.length); assert.ok(PAIRS.length >= 70); });
