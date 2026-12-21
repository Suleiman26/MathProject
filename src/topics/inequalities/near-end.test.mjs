// qtypes ineq-2-3-e (+ 2-1-f) "ליד הקצה": node --test src/topics/inequalities/near-end.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, spec, why, ends, TEXT, FIXED } from './near-end.js';
import { sat, clean, cardsOf, near, noRepeat, noDashMinus, pieces, seeded } from './iq-testkit.mjs';
import { checkDeck } from '../../components/sort/sort-testkit.mjs';
const cards = cardsOf(makeDeck);

/* the range read back: from the written text, or from what is drawn (circles and side) */
function inside(it) {
  if (it.kind === 'DBL') return sat(`[[${it.text}]]`);
  return (x) => (it.lo === null || x > it.lo || (it.cl && x === it.lo)) && (it.hi === null || x < it.hi || (it.ch && x === it.hi));
}
const val = (t) => Number(t);
/* "-3.5 is bigger than -3": two negative numbers compared without the minus */
const cmp = (x, e) => (x < 0 && e < 0 ? Math.abs(x) - Math.abs(e) : x - e);
const range = (it, f) => (it.lo === null || f(it.lo) > 0 || (it.cl && f(it.lo) === 0)) && (it.hi === null || f(it.hi) < 0 || (it.ch && f(it.hi) === 0));
const box = (b) => (b ? 'in' : 'out');
const boxOf = (t, it) => box(inside(it)(val(t)));

test('3000 rounds: the box from the shown text, reasons, shortcuts', () => {
  checkDeck({
    makeDeck: () => makeDeck(seeded(7)), spec, boxOf,
    rules: {
      'minus ignored': (t, it) => box(range(it, (e) => cmp(val(t), e))),
      'always in': () => 'in', 'always out': () => 'out',
      'whole = in': (t) => box(Number.isInteger(val(t))), 'whole = out': (t) => box(!Number.isInteger(val(t))),
    },
  });
  // rounding is right on the ends and the far cards, so it is high on single cards; it never solves a whole round
  checkDeck({ makeDeck: () => makeDeck(seeded(8)), spec, boxOf, max: 0.85, rules: { rounding: (t, it) => boxOf(String(Math.round(val(t))), it) } });
});
test('kinds, numbers next to the ends, every reason true for its card', () => {
  const cs = cards(3, 3000), kinds = {}, both = { cc: 0, oo: 0 }; noRepeat(cs);
  for (const it of cs) {
    kinds[it.kind] = (kinds[it.kind] || 0) + 1;
    if (it.kind !== 'RAY') { if (it.cl && it.ch) both.cc++; if (!it.cl && !it.ch) both.oo++; assert.ok(it.hi - it.lo >= 2 && it.hi - it.lo <= 6); }
    const xs = it.cards.map((c) => c.x), es = ends(it), f = inside(it);
    assert.equal(xs.length, 6);
    assert.ok(es.every((e) => xs.includes(e) && Number.isInteger(e)));
    assert.ok(xs.filter((x) => es.some((e) => x !== e && Math.abs(x - e) <= 0.5)).length >= 2);
    const n = xs.filter(f).length; assert.ok(n >= 2 && n <= 4);
    for (const c of it.cards) {
      const w = why(it, c), p = pieces(w).map(Number); clean([w]); noDashMinus([w]);
      if (/עצמו/.test(w)) { assert.equal(p[0], c.x); assert.equal(!/לא נכלל/.test(w), f(c.x)); assert.equal(/מלא|<=/.test(w), f(c.x)); }
      else if (/ומשמאל/.test(w)) assert.ok(p[0] < c.x && c.x < p[1] && f(c.x));
      else { assert.ok(/מימין/.test(w) ? c.x > p[0] : c.x < p[0], w); assert.equal(/של הקו הצבוע/.test(w), f(c.x)); }
    }
  }
  near(kinds.DBL / 3000, 0.5, 0.02, 'DBL'); near(kinds.RAY / 3000, 0.25, 0.02, 'RAY');
  console.log('both ends in / out', both.cc / 3000, both.oo / 3000);
});
test('his two examples come first', () => {
  const [a, b] = FIXED.map((f) => f('x'));
  assert.deepEqual(a.cards.filter((c) => c.box === 'in').map((c) => c.math), ['-3', '1.9', '0', '-2.99']); assert.equal(a.text, '-3 <= x < 2');
  assert.deepEqual(b.cards.filter((c) => c.box === 'out').map((c) => c.math), ['-1.5', '-2']);
  assert.deepEqual(cards(9, 2).map((c) => c.sig), [a.sig, b.sig]);
  clean([TEXT.ask, TEXT.lesson, ...Object.values(TEXT.head)]); noDashMinus([TEXT.lesson]);
});
