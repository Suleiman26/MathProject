/* qtypes ea-4-2-e: node --test src/topics/equations-advanced/same-solution.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, spec, why, card, FIRST, TEXT, lookOf, LOOKS } from './same-solution.js';
import { seeded } from './more-kit.js';
import { drawnLen } from '../../components/sort/sort-core.js';
import { checkDeck, lint } from '../../components/sort/sort-testkit.mjs';
import { calc, sidesAt, listed } from './match-testkit.mjs';

/** the solution of a shown linear equation */
const solve = (t) => { const d = (x) => { const [l, r] = sidesAt(t, x); return l - r; }, q = d(0), p = d(1) - q; assert.ok(Math.abs(p) > 1e-9 && Math.abs(d(5) - 5 * p - q) < 1e-9, t); return -q / p; };
const near = (a, b) => Math.abs(a - b) < 1e-9;
const box = (b) => (b ? 'same' : 'other');

test('4000 rounds: boxes by solving both equations, reasons, shortcuts', () => {
  checkDeck({
    makeDeck: () => makeDeck(seeded(11)), spec, boxOf: (t, it) => box(near(solve(t), solve(it.eq))), n: 4000,
    rules: {
      'looks like the head: brackets over the bar': (t) => box(/\{[^|]*x [+-] \d+\|/.test(t)),
      'the same number on the right': (t, it) => box(t.endsWith(`= ${it.c}`)),
      'the same sign as in the head': (t, it) => box((/-/.test(it.eq)) === (/-/.test(t.replace(/= -/, '= ')))),
      'a fraction is seen': (t) => box(/\|/.test(t)),
      'no fraction': (t) => box(!/\|/.test(t)),
      'the longer card': (t) => box(drawnLen(t) > 9),
      'the shorter card': (t) => box(drawnLen(t) <= 9),
      'every number of the head is there': (t, it) => box([it.a, it.b, it.c].every((v) => new RegExp(`(^|\\D)${v}(\\D|$)`).test(t))),
    },
  });
});
test('every reason is true: it says what was done to the head', () => {
  const r = seeded(4), deal = makeDeck(r), seen = {};
  for (let i = 0; i < 2500; i++) {
    const it = deal(), x0 = solve(it.eq); assert.ok(near(x0, Math.round(x0)) && !near(x0, 0), it.eq);
    const { a, b, c, s } = it;
    for (const q of it.cards) {
      const w = why(q); lint(w); seen[q.form] = 1;
      const [l, rr] = q.math.split(' = '), top = (x) => x + s * a;
      const L = (x) => calc(l, x), R = calc(rr, 0), at = 3.7;
      // the card, put back in words
      const say = {
        line: () => near(L(at), top(at)) && R === b * c,
        lineC: () => near(L(at), top(at)) && R === c,
        lineD: () => near(L(at), top(at)) && near(R, c / b),
        parts: () => near(L(at), at / b + (s * a) / b) && R === c,
        moved: () => near(L(at), at / b) && near(R, c - (s * a) / b),
        partsA: () => near(L(at), at / b + s * a) && R === c,
        x: () => l === 'x' && R === b * c - s * a,
        xSign: () => l === 'x' && R === b * c + s * a,
        zero: () => near(L(at), top(at) / b - c) && R === 0,
        zeroSign: () => near(L(at), top(at) / b + c) && R === 0,
        twice: () => near(L(at), (2 * top(at)) / (2 * b)) && R === c,
        twiceX: () => near(L(at), (2 * at + s * a) / (2 * b)) && R === c,
        twiceTop: () => near(L(at), (2 * top(at)) / b) && R === c,
      }[q.form];
      assert.ok(say(), `${it.eq} | ${q.math}`);
      const nt = q.note.slice(2, -2); assert.ok(near(calc(nt.replace(/^x = -?/, ''), 0) * (/= -/.test(nt) ? -1 : 1), solve(q.math)), `${q.math} ${nt}`);
    }
    assert.ok(Object.keys(LOOKS).some((k) => new Set(it.cards.filter((q) => lookOf(q.form) === k).map((q) => q.box)).size === 2));
  }
  assert.equal(Object.keys(seen).length, 13);
  assert.match(why(card('partsA', { a: 2, b: 3, c: 4, s: -1 })), /כל המונה מתחלק ב-\[\[3\]\], וכאן רק \[\[x\]\]/);
});
test('his cards first, words, the list entry', () => {
  assert.equal(FIRST[0].eq, '{x - 2|3} = 4');
  for (const q of ['x - 2 = 12', 'x - 2 = 4', '{x|3} - 2 = 4', '{x|3} - {2|3} = 4']) assert.ok(FIRST[0].cards.some((c) => c.math === q));
  [TEXT.ask, TEXT.lesson].forEach((t) => lint(t));
  assert.ok(listed('ea-4-2-e', 'SameSolution'));
});
