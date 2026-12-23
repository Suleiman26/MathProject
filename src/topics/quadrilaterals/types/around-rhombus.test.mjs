// node --test src/topics/quadrilaterals/types/around-rhombus.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, LIST, TEXT, PAD, into } from './around-rhombus.js';
import { shows, figOk, textOk, wrongTexts, different } from './qd-testkit.mjs';
import { area, covers, stage, inStage } from './pieces-testkit.mjs';
import { put, dropAt, slotOf, HOME, boundPose, SNAP } from './pieces-kit.js';

const cards = []; { const d = makeDeck(seeded(43)); for (let i = 0; i < 4000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig + c.i, c])).values()];

test('the four triangles and the rhombus cover the rectangle; moved, the four cover the rhombus: no gap, no overlap, in both ways', () => {
  for (const c of uniq) {
    const P = c.fig.points, rh = [P.A, P.B, P.C, P.D], rect = [P._a, P._b, P._c, P._d], tris = c.corners.map((x) => x.tri), L = stage(c.fig, c.H, PAD);
    covers(rect, [rh, ...tris]);
    for (const turn of [180, 0]) {
      covers(rh, c.corners.map((x) => put(x.tri, into(x, turn))));
      const ids = c.corners.map((x) => slotOf(x.tri, into(x, turn), c.slots)); assert.deepEqual([...new Set(ids)].sort(), ['0', '1', '2', '3']);
      for (const x of c.corners) { inStage(L, x.tri, into(x, turn)); const to = into(x, turn); assert.ok(dropAt(L, x.tri, { ...to, d: [to.d[0], to.d[1] + (SNAP - 3) / L.fit.s] }, c.slots).slot); }
    }
    assert.ok(Math.abs(area(rect) - c.S) < 1e-9); assert.ok(Math.abs(area(rh) - c.S / 2) < 1e-9);
    for (const x of c.corners) { assert.equal(slotOf(x.tri, HOME, c.slots), null); inStage(L, x.tri, HOME); assert.equal(slotOf(x.tri, boundPose(L, x.tri, { ...HOME, turn: 180 }), c.slots), null, 'a turn alone is not enough'); }
  }
});
test('the drawing is honest, every text free; the numbers of the rectangle come after step 1', () => {
  for (const c of uniq) {
    const L = stage(c.fig, c.H, PAD); assert.deepEqual(L.errors, [], c.sig); figOk(c.fig, c.H); assert.ok(L.fit.s * Math.min(c.ac, c.bd) >= 72, `${c.sig} low`);
    assert.deepEqual(shows(c.fig, c.veil(false)), {}); assert.deepEqual(Object.values(shows(c.fig, c.veil(true))).sort(), [String(c.ac), String(c.bd)].sort());
  }
});
test('truth from the text; messages true and clean', () => {
  for (const c of uniq) {
    const [ac, bd] = [...c.text.matchAll(/הוא \[\[(\d+)\]\]/g)].map((m) => Number(m[1])), S = ac * bd;
    assert.deepEqual(c.check1([String(S)]).ok, [true]); assert.deepEqual(c.check2([String(S / 2)]).ok, [true]);
    for (const [, v, t] of wrongTexts(c.check1, [S], [S / 4, S / 2, 2 * (ac + bd), ac + bd, 1, 999], [])) { if (/חצאים/.test(t)) assert.equal(v, S / 4); if (/ההיקף/.test(t)) assert.equal(v, 2 * (ac + bd)); if (/בלי לחלק/.test(t)) assert.equal(v, S / 2); }
    for (const [, v, t] of wrongTexts(c.check2, [S / 2], [S, S / 4, 2 * S, 1, 999], [4])) { if (/חילקתם/.test(t)) assert.equal(v, S / 4); if (/גדול ממנו/.test(t)) assert.equal(v, S); }
    textOk(c.text, c.done1, c.done2);
  }
  textOk(TEXT.say0, TEXT.say1, TEXT.say2, TEXT.say3, TEXT.lesson);
});
test('cards', () => { cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.equal(different(cards), LIST.length); console.log('cards', different(cards)); });
