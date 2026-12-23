// node --test src/topics/quadrilaterals/types/cut-and-move.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { honestyIssues } from '../../../components/geo/geo-core.js';
import { makeDeck, LIST, PAD, TEXT } from './cut-and-move.js';
import { shows, textOk, wrongTexts, different, sidesTrue } from './qd-testkit.mjs';
import { area, covers, stage, inStage } from './pieces-testkit.mjs';
import { put, dropAt, slotOf, HOME, SNAP } from './pieces-kit.js';

const cards = []; { const d = makeDeck(seeded(41)); for (let i = 0; i < 4000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig, c])).values()];

test('the two parts cover the parallelogram, and after the move the rectangle: no gap, no overlap', () => {
  for (const c of uniq) {
    const to = { ...HOME, d: [c.lean * c.b, 0] }, moved = put(c.tri, to);
    covers(c.whole, [c.rest, c.tri]); covers(c.rect, [c.rest, moved]);
    assert.equal(area(c.whole), c.S); assert.equal(area(c.rect), c.S); assert.equal(c.S, c.b * c.h);
    const xs = c.rect.map((p) => p[0]), ys = c.rect.map((p) => p[1]); assert.equal(Math.max(...xs) - Math.min(...xs), c.b); assert.equal(Math.max(...ys) - Math.min(...ys), c.h);
    const slots = [{ id: 's', pts: c.slot }], L = stage(c.figs.rest, c.H, PAD);
    assert.equal(slotOf(c.tri, to, slots), 's'); assert.equal(slotOf(c.tri, HOME, slots), null);
    inStage(L, c.tri, HOME); inStage(L, c.tri, to);
    // let go near it: it snaps; further away it stays
    const off = (px) => ({ ...HOME, d: [to.d[0], px / L.fit.s] });
    assert.equal(dropAt(L, c.tri, off(SNAP - 2), slots).slot, 's'); assert.equal(dropAt(L, c.tri, off(SNAP + 3), slots).slot, null);
    for (const p of [[c.tri, c.lean], [c.slot, c.lean]]) assert.ok(p[0].every((q) => q.every(Number.isInteger)), 'corners on dots');
  }
});
test('one scale for both drawings, every number free, corners stand on dots, nothing looks equal that is not', () => {
  for (const c of uniq) {
    const A = stage(c.figs.whole, c.H, PAD), B = stage(c.figs.rest, c.H, PAD);
    assert.deepEqual(A.fit, B.fit); assert.deepEqual(A.errors, []); assert.deepEqual(B.errors, []); assert.ok(A.fit.s >= 20, `${A.fit.s}px a dot`); sidesTrue(c.figs.rest);
    assert.deepEqual(honestyIssues(c.figs.whole, { allow: ['_P_Q=_R_S'] }).filter((x) => !/_P_Q ≈ _R_S|_Q_R ≈ _S_P/.test(x)), []);
    assert.deepEqual(shows(c.figs.rest, c.veil(false)), {}); assert.deepEqual(Object.values(shows(c.figs.rest, c.veil(true))).sort(), [String(c.b), String(c.h)].sort());
  }
});
test('the truth from the drawing; messages true, clean and without the answer', () => {
  for (const c of uniq) {
    const { b, h, l, S } = c;
    assert.deepEqual(c.check2([String(b), String(h)]).ok, [true, true]); assert.deepEqual(c.check3([String(S)]).ok, [true]);
    for (const [i, v, t] of wrongTexts(c.check2, [b, h], [b + l, b - l, b + 1, h + 1, h, b, 1, 30], [])) {
      if (/לא גדל/.test(t)) assert.ok(i === 0 && v === b + l); if (/לא את הנקודות/.test(t)) assert.equal(v, (i ? h : b) + 1); if (/הצלע הארוכה/.test(t)) assert.ok(v === (i ? b : h) && b > h);
    }
    for (const [, v, t] of wrongTexts(c.check3, [S], [5 * b, S / 2, 2 * (b + h), b + h, (b + l) * h, (b - l) * h, 1, 500], [])) {
      if (/הנטויה/.test(t)) assert.ok(l === 3 && h === 4 && v === 5 * b); if (/חצי/.test(t)) assert.equal(v, S / 2); if (/ההיקף/.test(t)) assert.equal(v, 2 * (b + h));
    }
    textOk(c.text, c.done2, c.done3);
  }
  textOk(TEXT.say0, TEXT.say1, TEXT.say2, TEXT.lesson);
});
test('cards and guesses', () => {
  cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); });
  assert.equal(different(cards), LIST.length * 2); assert.equal(LIST.length, 28);
  for (const c of cards) assert.notEqual(c.b * c.h, 2 * (c.b + c.h), 'area = perimeter: a wrong method gives the right number');
  const top = (f) => { const n = {}; for (const c of cards) n[f(c)] = (n[f(c)] || 0) + 1; return Math.max(...Object.values(n)) / cards.length; };
  console.log('cards', different(cards), 'blind: both sides', top((c) => `${c.b},${c.h}`).toFixed(2), 'area', top((c) => c.S).toFixed(2));
  assert.ok(top((c) => `${c.b},${c.h}`) < 0.2);
});
