// qtypes ineq-4-1-f "איזו תשובה תצא?": node --test src/topics/inequalities/answer-shape.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, spec, why, FIXED, TEXT, BOXES } from './answer-shape.js';
import { fx, sat, clean, cardsOf, noRepeat, noDashMinus, pieces, seeded } from './iq-testkit.mjs';
import { checkDeck } from '../../components/sort/sort-testkit.mjs';
const cards = cardsOf(makeDeck);
const XS = Array.from({ length: 121 }, (_, i) => -15 + i / 4);
/* the kind of answer, by putting numbers into the shown text */
function boxOf(t) {
  const f = sat(`[[${t}]]`), s = XS.map(f), n = s.filter(Boolean).length;
  if (n === XS.length) return 'all';
  if (!n) return 'none';
  assert.equal(s[0], s[XS.length - 1], t);
  return s[0] ? 'sides' : 'in';
}
const roots = (t) => { const g = fx(t.split(/ [<>]/)[0]); return XS.filter((x) => Math.abs(g(x)) < 1e-9); };
const guess = (t, a) => { const own = (a > 0) === / >/.test(t); return roots(t).length ? (own ? 'sides' : 'in') : own ? 'all' : 'none'; };

test('3000 rounds: the box by substitution, reasons, shortcuts', () => {
  checkDeck({ grid: true,
    makeDeck: () => makeDeck(seeded(21)), spec, boxOf: (t) => boxOf(t),
    rules: {
      '< → between': (t) => guess(t, 1),
      // the two half-true readings of a minus: right on about two cards in three, never on a whole round
      'any minus → frowning': (t) => guess(t, /-/.test(t) ? -1 : 1),
      'minus in front → frowning': (t) => guess(t, t[0] === '-' ? -1 : 1),
      'a minus → has roots': (t) => (/- \d/.test(t) ? (/</.test(t) ? 'in' : 'sides') : /</.test(t) ? 'none' : 'all'),
    },
    max: 0.7,
  });
});
test('never exactly one root; reasons, notes and lengths', () => {
  const cs = cards(23, 3000); noRepeat(cs);
  let long = 0, lt = 0, ltIn = 0, eq = 0, all = 0;
  for (const it of cs) {
    const L = it.cards.filter((c) => c.long).length; assert.ok(L <= 1); long += L;
    assert.equal(it.cards.length, L ? 5 : 6);
    for (const c of it.cards) {
      const z = roots(c.math); assert.ok(z.length === 0 || z.length === 2, `one root: ${c.math}`);
      assert.ok(c.long || c.math.replace('^', '').length <= 13, c.math);
      all++; if (/=/.test(c.math)) eq++;
      if (z.length && /</.test(c.math)) { lt++; if (c.box === 'in') ltIn++; }
      assert.equal(c.note, z.length ? `השורשים: [[${z.join(', ')}]]` : 'אין שורשים');
      const g = fx(c.expr), curve = g(1) + g(-1) - 2 * g(0);
      for (const b of BOXES) if (b.id !== c.box) {
        const w = why(c, b.id); clean([w]); noDashMinus([w, c.note]);
        if (/שני שורשים/.test(w)) assert.deepEqual(pieces(w)[0].split(', ').map(Number), z);
        else if (/הפרבולה/.test(w)) { assert.equal(/מחייכת/.test(w), curve > 0); assert.equal(/אין מינוס/.test(w), curve > 0); assert.equal(/מתחת/.test(w), /</.test(c.math)); assert.equal(/או עליו/.test(w), /=/.test(c.math)); }
        else if (/אין שורשים/.test(w)) assert.equal(z.length, 0);
        else { assert.equal(Number(pieces(w)[1]), g(0)); assert.equal(!/לא נכון/.test(w), sat(`[[${c.math}]]`)(0)); assert.equal(sat(`[[${pieces(w)[2]}]]`)(0), sat(`[[${c.math}]]`)(0)); }
      }
    }
  }
  console.log(JSON.stringify({ long: long / 3000, 'cards with "<" and roots that are between': ltIn / lt, eq: eq / all }));
  assert.ok(ltIn / lt < 0.6);
});
test('his example comes first', () => {
  const it = FIXED[0]('x');
  assert.deepEqual(it.cards.map((c) => `${c.math} ${c.box}`), ['(x - 2)(x + 3) < 0 in', 'x^2 - 9 > 0 sides', 'x^2 + 1 > 0 all', 'x^2 + 1 < 0 none', '9 - x^2 < 0 sides']);
  assert.equal(cards(2, 1)[0].sig, it.sig); clean([TEXT.ask, TEXT.lesson]); noDashMinus([TEXT.lesson, 'ו-3']); assert.throws(() => noDashMinus(['[[-5]] ו-[[-2]]']));
});
