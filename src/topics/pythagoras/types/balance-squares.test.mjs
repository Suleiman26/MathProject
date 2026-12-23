/* node --test src/topics/pythagoras/types/balance-squares.test.mjs   (qtype py-1-1-d) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { BASES, H, OPTS, PAD, TEXT, board, check, dragProps, has, makeDeck, scene, solved, starts, why, wrong } from './balance-squares.js';
import { blindDrag, dragOk } from '../../../components/geo/geodrag-testkit.mjs';
import { angleDeg, layout, segBoxDist, textBox, toScreen } from '../../../components/geo/geo-core.js';
import { lint, sample } from './y1-testkit.mjs';

const BOARDS = BASES.flatMap((_, i) => Array.from({ length: 8 }, (_, t) => board(i, t)));
const area = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const same = (p, q) => p[0] === q[0] && p[1] === q[1];

test('every place of C on all 32 boards: the areas printed are the areas drawn, the angle says the same as the numbers, every message is true', () => {
  let right = 0, all = 0;
  for (const b of BOARDS) {
    assert.ok(b.right.length >= 2 && starts(b).length >= 2 && starts(b).every((C) => b.right.every((q) => (q[0] - C[0]) ** 2 + (q[1] - C[1]) ** 2 > 2)), `${b.i} ${b.t}`);
    for (const C of b.places) {
      const sc = scene(b, C), num = Object.fromEntries(sc.squares.map((q) => [q.id, q.area])), deg = angleDeg(b.A, C, b.B), r = check(b, C); all += 1;
      for (const q of sc.squares) {
        assert.equal(area(q.pts), q.area); const [p, u, v] = q.pts;
        assert.ok(Math.abs(angleDeg(p, u, v) - 90) < 1e-9);
        assert.ok(q.pts.some((x) => same(x, q.id === 'BC' ? b.B : b.A)) && q.pts.some((x) => same(x, q.id === 'AB' ? b.B : C)), 'the square is on its own side');
        // the square lies on the other side of its line than the triangle
        const cr = (x) => (u[0] - p[0]) * (x[1] - p[1]) - (u[1] - p[1]) * (x[0] - p[0]), third = [b.A, b.B, C].find((x) => !same(x, p) && !same(x, u));
        assert.ok(cr(third) * cr(v) <= 0, 'a square over the triangle');
      }
      if (deg > 179.99) { assert.equal(r.empty, true); lint(r.note); continue; }
      const sum = num.AC + num.BC;
      assert.equal(r === true, Math.abs(deg - 90) < 1e-9);
      assert.equal(r === true, sum === num.AB);
      if (r === true) { right += 1; lint(solved(b, C)); assert.ok(solved(b, C).includes(`${num.AC} + ${num.BC} = ${num.AB}`)); continue; }
      assert.equal(sum > num.AB, deg < 90, 'acute = more, obtuse = less, as the two wrong answers of step 2 say');
      assert.equal(r.msg, `[[${num.AC} + ${num.BC} = ${sum}]], והשטח של הריבוע שעל [[AB]] הוא [[${num.AB}]]`); lint(r.msg);
    }
  }
  assert.equal(right, 8 * 10); assert.equal(all, 8 * 88);
});

test('no number and no letter on a line, on another text or under the handle, in every place; nothing leaves the paper; A, B and their square never move', () => {
  for (const b of BOARDS) {
    const L = layout(dragProps({ b, start: b.places[0], answer: b.right[0] }).fig, { H, pad: PAD }), at = (p) => toScreen(L, p); assert.equal(L.fit.s, 22);
    let still = null;
    for (const C of b.places) {
      const sc = scene(b, C, L.fit.s), lines = [...sc.squares.map((q) => q.pts), sc.tri].flatMap((P) => P.map((p, i) => [at(p), at(P[(i + 1) % P.length])]));
      const texts = [...sc.squares.map((q) => ({ t: String(q.area), at: at(q.at), size: q.size })), ...sc.letters.map((l) => ({ t: l.name, at: at(l.at), size: 14 }))].map((x) => { const { w, h } = textBox(x.t, x.size); return { ...x, box: [x.at[0] - w / 2 + 1, x.at[1] - h * 0.4, x.at[0] + w / 2 - 1, x.at[1] + h * 0.4] }; });
      for (const l of lines.flat()) assert.ok(l.every((v) => v >= 11 && v <= 277));
      const hand = at(C);
      texts.forEach((x, i) => {
        for (const [p, q] of lines) assert.ok(segBoxDist(p, q, x.box) >= 2, `${x.t} on a line, C ${C}, board ${b.i} ${b.t}`);
        assert.ok(segBoxDist(hand, hand, x.box) >= 11, `${x.t} under the handle, C ${C}, board ${b.i} ${b.t}`);
        for (const y of texts.slice(i + 1)) assert.ok(x.box[0] > y.box[2] || y.box[0] > x.box[2] || x.box[1] > y.box[3] || y.box[1] > x.box[3], `${x.t} meets ${y.t}`);
      });
      const now = JSON.stringify([sc.squares[0], sc.letters]); still = still || now; assert.equal(now, still);
    }
  }
});

test('4,000 cards: every step sound (dragOk), the first one is the card he picked, how many differ, what a blind place wins', () => {
  const cards = sample(makeDeck, seeded(11), 4000), seen = new Map();
  assert.deepEqual([cards[0].b.B, cards[0].start], [[4, 3], [3, -1]]); assert.equal(check(cards[0].b, [3, -1]).msg.slice(0, 16), '[[10 + 17 = 27]]');
  for (const c of cards) { assert.ok(has(c.b, c.start) && has(c.b, c.answer)); assert.equal(check(c.b, c.answer), true); assert.notEqual(check(c.b, c.start), true); if (!seen.has(c.sig)) seen.set(c.sig, c); }
  for (const c of seen.values()) assert.deepEqual(dragOk(dragProps(c)), [], c.sig);
  console.log('different cards', seen.size, 'blind', blindDrag([...seen.values()], dragProps, seeded(3)));
  assert.ok(seen.size >= 100);
});

test('texts', () => {
  for (const t of [TEXT.title, ...TEXT.labels, TEXT.over, TEXT.ask, TEXT.hint, TEXT.flat, TEXT.ask2, TEXT.lesson, why, wrong('acute'), wrong('obtuse')]) lint(t);
  assert.equal(OPTS.length, 3);
});
