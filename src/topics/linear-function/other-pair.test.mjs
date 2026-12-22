/* qtypes lf-9-1-f: node --test src/topics/linear-function/other-pair.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, spec, why, FIRST, TEXT, head } from './other-pair.js';
import { makeDeck } from './more-kit.js';
import { checkDeck, lint } from '../../components/sort/sort-testkit.mjs';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
/** the four numbers, read back from the shown text */
const read = (t) => { const n = t.match(/-?\d+(\.\d+)?/g).map(Number); return [[n[0], n[1]], [n[2], n[3]]]; };
const slope = ([p, q]) => (q[1] - p[1]) / (q[0] - p[0]);
const lineOf = (it) => { const l = read(head(it).replace(/[^\d,\-. ]/g, ' ')); return { m: slope(l), on: ([x, y]) => Math.abs(y - (l[0][1] + slope(l) * (x - l[0][0]))) < 1e-9 }; };
const boxOf = (t, it) => { const c = read(t), l = lineOf(it); return slope(c) !== l.m ? 'other' : l.on(c[0]) && l.on(c[1]) ? 'same' : 'shift'; };

test('4000 rounds: boxes from the shown points, messages, shortcuts', () => {
  const out = checkDeck({
    makeDeck: () => deck(makeDeck(make, seeded(5))), spec, boxOf, n: 4000,
    rules: {
      'only the slope': (t, it) => (slope(read(t)) === lineOf(it).m ? 'same' : 'other'),
      'one point on the line is enough': (t, it) => (read(t).some(lineOf(it).on) ? 'same' : slope(read(t)) === lineOf(it).m ? 'shift' : 'other'),
      'only the first point': (t, it) => (lineOf(it).on(read(t)[0]) ? 'same' : 'shift'),
    },
  });
  assert.ok(out.empty > 0.1 && out.empty < 0.35);
  assert.ok(1 - out.boxes.same < 0.73, '"equal slope → always another line" wins too often');
});
test('every OTHER pair has exactly one point on the line; no equal x; the messages are true', () => {
  const r = seeded(9);
  for (let t = 0; t < 3000; t++) {
    const it = make(r), l = lineOf(it);
    lint(head(it));
    for (const c of it.cards) {
      const [p, q] = read(c.math);
      assert.ok(p[0] < q[0]);
      const on = [p, q].filter(l.on).length;
      assert.equal(on, { same: 2, shift: 0, other: 1 }[c.box]);
      if (c.box === 'same') { // the slope from the card's first point to our first point
        const w = why(c, 'shift').match(/\[\[(.*?)\]\]/g).map((s) => s.slice(2, -2)), a = read(`${w[0]}, ${w[1]}`);
        assert.equal(slope(a), l.m); assert.equal(Number(w[2]), l.m);
      }
      if (c.box === 'shift') {
        const [, x, y, z] = /x = (-?\d+)\]\].*y = (-?\d+)\]\].*y = (-?\d+)\]\]/.exec(why(c, 'same')).map(Number);
        assert.ok(l.on([x, y]) && y !== z && c.math.includes(`(${x}, ${z})`));
      }
      assert.ok(why(c, c.box === 'other' ? 'same' : 'other').includes(`[[${slope([p, q])}]]`));
    }
  }
});
test('his example comes first', () => {
  assert.equal(head(FIRST[0]), 'הישר שלנו עובר דרך [[(1, 1)]] ודרך [[(3, 5)]]');
  assert.deepEqual(FIRST[0].cards.map((c) => c.math).slice(0, 3), ['(0, 1), (2, 5)', '(0, -1), (2, 3)', '(2, 3), (4, 8)']);
  lint(TEXT.lesson); lint(TEXT.ask);
});
