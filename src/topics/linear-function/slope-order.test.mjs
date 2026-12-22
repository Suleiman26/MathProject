/* qtypes lf-5-1-e: node --test src/topics/linear-function/slope-order.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, spec, pair, alt, FIRST, TEXT, GRID, LETTERS } from './slope-order.js';
import { makeDeck } from './more-kit.js';
import { checkOrderDeck, lint } from '../../components/sort/sort-testkit.mjs';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const slope = (s) => (s.y2 - s.y1) / (s.x2 - s.x1);

test('4000 rounds: the order from the drawn segments, every message, no shortcut by steepness, place or length', () => {
  let cur = null;                                   // the card shows a letter: its slope is read from the drawing
  const of = (t) => cur.segs.find((s) => s.name === t);
  checkOrderDeck({
    makeDeck: () => deck(makeDeck(make, seeded(5))), spec: (it) => { cur = it; return spec(it); }, rankKey: (t) => slope(of(t)), n: 4000,
    rules: {
      'flattest first': (t) => Math.abs(slope(of(t))),
      'steepest first': (t) => -Math.abs(slope(of(t))),
      'letters backwards': (t) => -LETTERS.indexOf(t),
    },
  });
});
test('the drawing: ends on crossings, inside the grid, segments and letters apart, the letter outside its segment', () => {
  const r = seeded(9);
  let zeros = 0;
  const N = 4000;
  for (let t = 0; t < N + 1; t++) {
    const it = t ? make(r) : FIRST[0];
    const ms = it.segs.map(slope);
    assert.equal(new Set(ms).size, 4);
    const neg = ms.filter((m) => m < 0).length;
    assert.ok(neg >= 2 && neg <= 3);
    if (ms.includes(0)) zeros++;
    const boxes = it.segs.map((s) => {
      assert.equal(slope(s), s.m);
      for (const v of [s.x1, s.x2, s.y1, s.y2]) assert.ok(Number.isInteger(v));
      assert.ok(s.x1 >= 1 && s.x2 <= GRID.w - 1 && Math.min(s.y1, s.y2) >= 1 && Math.max(s.y1, s.y2) <= GRID.h - 1, JSON.stringify(s));
      // with the letter: 0.95 of a square beside its end
      return { x: [s.x1 - (s.side === 'left' ? 0.95 : 0.2), s.x2 + (s.side === 'right' ? 0.95 : 0.2)], y: [Math.min(s.y1, s.y2) - 0.4, Math.max(s.y1, s.y2) + 0.4] };
    });
    boxes.forEach((p, i) => boxes.slice(i + 1).forEach((q) => assert.ok(p.x[1] <= q.x[0] + 1e-9 || q.x[1] <= p.x[0] + 1e-9 || p.y[1] <= q.y[0] + 1e-9 || q.y[1] <= p.y[0] + 1e-9, JSON.stringify(it.segs))));
    assert.ok(!/undefined|NaN/.test(alt(it)));
  }
  assert.ok(zeros / N > 0.4 && zeros / N < 0.6, `0 on ${zeros / N}`);
});
test('all five kinds of pairs have their own true line; his example first', () => {
  const c = (l, m) => ({ math: l, m });
  assert.match(pair(c('א', -1), c('ב', -3)), /שניהם יורדים\. קטע ב יורד מהר יותר, ולכן השיפוע שלו קטן יותר/);
  assert.match(pair(c('א', 3), c('ב', 1)), /שניהם עולים\. קטע א עולה מהר יותר/);
  assert.match(pair(c('א', 3), c('ב', 0)), /קטע ב אופקי/);
  assert.match(pair(c('א', 0), c('ב', -2)), /קטע ב יורד: השיפוע שלו שלילי\. קטע א אופקי/);
  assert.match(pair(c('א', 1), c('ב', -2)), /קטן מכל שיפוע חיובי/);
  assert.deepEqual([...FIRST[0].cards].sort((a, b) => a.rank - b.rank).map((x) => x.m), [-3, -0.5, 0, 2]);
  lint(TEXT.lesson); lint(TEXT.ask);
});
