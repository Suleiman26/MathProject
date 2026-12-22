// node --test src/topics/quadrilaterals/types/build-trap.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, makeCard, LIST, TEXT, shape, picH, PIC } from './build-trap.js';
import { textOk, different } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(72)); for (let i = 0; i < 2000; i++) cards.push(d()); }
const given = (c) => { const [S, h] = [...c.text.matchAll(/\[\[([\d.]+)\]\]/g)].map((m) => Number(m[1])); return { S, h }; };
const area = (p, h) => ((p[0] + p[1]) * h) / 2;

test('every pair with the right area is taken, in both orders, decimals too; every other pair is refused with its true area', () => {
  for (const x of LIST) {
    const fresh = () => { const c = makeCard(() => LIST.indexOf(x) / LIST.length + 1e-9, 'any', 'k'); assert.equal(c.sig, `${x.S},${x.h}`); return c; };
    const { S, h } = given(fresh()), sum = (2 * S) / h;
    for (let a = 0.5; a < sum; a += 0.5) for (const v of [[a, sum - a], [a, sum - a + 1], [a, a], [a, sum / 2 - a]]) {
      if (v[1] <= 0) continue;
      const c = fresh(), r = c.check[0](v.map(String)), ok = Math.abs(area(v, h) - S) < 1e-9 && v[0] !== v[1];
      assert.equal(r.ok.every(Boolean), ok, `${v} for ${S}, ${h}`);
      if (ok) continue;
      const t = r.msgs[0]; textOk(t); assert.equal(r.msgs.length, 1);
      if (v[0] === v[1]) assert.match(t, /שווים/);
      const m = t.match(/הוא \[\[([\d.]+)\]\]/); if (m && !/סכום/.test(t)) assert.ok(Math.abs(Number(m[1]) - area(v, h)) < 1e-6);
      if (/חצי ממה/.test(t)) assert.ok(Math.abs(2 * area(v, h) - S) < 1e-9);
      if (v[0] !== v[1]) assert.ok(!t.includes(`[[${sum}]]`) || sum === S || sum === area(v, h), `says the sum: ${t}`);
    }
  }
});
test('the first pair again is a note, not a try; the same wrong pair in the other order too; nothing below 0', () => {
  const c = makeCard(Math.random, 'his', 'k');
  assert.deepEqual(c.check[0](['5', '7']).ok, [true, true]);
  for (const v of [['5', '7'], ['7', '5']]) assert.equal(c.check[1](v).note, TEXT.found);
  assert.ok(c.check[1](['3', '4']).ok); assert.match(c.check[1](['4', '3']).note, /כבר בדקתם/);
  assert.ok(c.check[1](['2', '10']).ok.every(Boolean)); assert.deepEqual([c.pair(0, 'done'), c.pair(1, 'done')], [[5, 7], [2, 10]]);
  assert.match(makeCard(Math.random, 'his', 'k').check[0](['-2', '14']).msgs[0], /גדול/); assert.ok(makeCard(Math.random, 'his', 'k').check[0](['', '']).empty); assert.ok(makeCard(Math.random, 'his', 'k').check[0](['5', '']).note);
});
test('"show the answer": a right pair, never the one already found', () => {
  for (const c of cards.slice(0, 400)) {
    const p = c.pair(0, 'shown'), q = c.pair(1, 'shown'), { S, h } = given(c);
    for (const x of [p, q]) { assert.ok(x[0] > 0 && x[1] > 0 && x[0] !== x[1]); assert.equal(area(x, h), S); }
    assert.notEqual(Math.min(...p), Math.min(...q)); textOk(c.done(0, 'shown'), c.done(1, 'done'), c.text, c.intro, TEXT.lesson);
  }
});
test('the drawing: one scale, inside its place, no text on a line or on another text', () => {
  for (const c of cards) for (const pair of [null, [0.5, c.sum - 0.5], [c.sum / 2 - 0.5, c.sum / 2 + 0.5], [1, c.sum - 1], [c.sum * 0.4, c.sum * 0.6]]) for (const i of [0, 1]) {
    const q = shape(c, i, pair), lo = PIC.W - PIC.slot * (i + 1), H = picH(c);
    for (const [x, y] of q.pts) assert.ok(x >= lo + 8 && x <= lo + PIC.slot - 8 && y > 20 && y < H - 20);
    if (pair) { const u = (q.y1 - q.y0) / c.h; assert.ok(Math.abs(q.pts[1][0] - q.pts[2][0] - Math.max(...pair) * u) < 1e-6); }
    for (const t of q.texts) { assert.ok(t.y - t.h / 2 > 2 && t.y + t.h / 2 < H - 2); assert.ok(t.x - t.w / 2 >= lo && t.x + t.w / 2 <= lo + PIC.slot); }
    const n = q.texts[2]; // the height's number: clear of its line, of the bases and of the slanted side
    assert.ok(n.x - n.w / 2 - q.x >= 4 && n.y - n.h / 2 - q.y0 >= 4 && q.y1 - n.y - n.h / 2 >= 4);
    const [p1, p2] = q.pts, top = n.y - n.h / 2, k = (top - p1[1]) / (p2[1] - p1[1]), edge = p1[0] + k * (p2[0] - p1[0]);
    assert.ok(edge - (n.x + n.w / 2) >= 3, `${c.sig} ${pair}: ${edge - n.x - n.w / 2}`);
  }
});
test('many cards', () => { cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.ok(different(cards) >= 55, `${different(cards)}`); });
