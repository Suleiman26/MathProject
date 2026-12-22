// node --test src/topics/quadrilaterals/types/kite-triangles.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT, H, POOL } from './kite-triangles.js';
import { shows, figOk, textOk, wrongTexts, different } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(7)); for (let i = 0; i < 3000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig, c])).values()];

test('the truth from the drawing: one base angle of each triangle is written, nothing else', () => {
  for (const c of uniq) {
    const s = shows(c.fig, c.veil(0)), seen = Object.entries(s).filter(([, t]) => t !== '?');
    assert.equal(seen.length, 2);
    const a = parseInt(seen.find(([k]) => /TRL|TLR/.test(k))[1], 10), b = parseInt(seen.find(([k]) => /BRL|BLR/.test(k))[1], 10);
    assert.deepEqual(c.check1([String(180 - 2 * a), String(180 - 2 * b)]).ok, [true, true]); assert.deepEqual(c.check2([String(a + b)]).ok, [true]);
    assert.equal(c.line, `${180 - 2 * a} + ${a + b} + ${180 - 2 * b} + ${a + b} = 360`);
    figOk(c.fig, H); assert.equal(Object.keys(shows(c.fig, c.veil(2))).length, 6);
  }
});
test('messages: clean, true, no answer in them', () => {
  for (const c of uniq) {
    const { a, b, T, B, R } = c, all = [a, b, T, B, R, 2 * a, 2 * b, 2 * R, 180 - a, 180 - b, 180 - a - b, 360 - 2 * a, 90, 0, 33, 200];
    textOk(c.text, c.done1, c.done2, TEXT.lesson);
    for (const [i, v, t] of wrongTexts(c.check1, [T, B], all, [a, b])) {
      if (/רק אחת/.test(t)) assert.equal(v, 180 - (i ? b : a));
      if (/המשולש השני/.test(t)) assert.ok([180 - 2 * (i ? a : b), i ? a : b, 180 - (i ? a : b)].includes(v));
    }
    for (const [, v, t] of wrongTexts(c.check2, [R], all, [a, b, T, B])) { if (/במשולש אחד/.test(t)) assert.ok(v === a || v === b); if (/לא שווה לזוויות הצד/.test(t)) assert.ok(v === T || v === B); }
  }
});
test('many cards; the two given angles are at different sides in two cards of three', () => {
  cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.equal(different(cards), 4 * POOL().length);
  assert.ok(Math.abs(cards.filter((c) => c.up !== c.low).length / cards.length - 2 / 3) < 0.01);
});
