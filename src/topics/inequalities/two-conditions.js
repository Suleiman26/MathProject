/* "שני תנאים" (qtypes ineq-3-1-f "מי מקיים את שניהם?"), chapter "3. מערכת אי-שוויונות" (sort plan 2026-12-21). Two solved
   inequalities on two numbered lines and six whole numbers, two of them the ends. Four boxes: only condition 1, only condition 2,
   both, neither. Three kinds 2 : 1 : 1, so another box stays empty each time (never "always the same one"):
     MEET   x < 4 and -1 <= x     the two ranges meet (no number is in neither)
     SAME   x < 4 and x <= -1     the same direction (one "only" box stays empty)
     APART  x < -1 and 4 <= x     nothing is in both
   Ends −9…9, 3…7 apart; exactly one of them is included (one "<", one "<="), so "an end always counts" and "an end never counts"
   both fail in every round. A reason puts the number into one condition and never says the box.
   Pure logic, no React. Tests: node --test src/topics/inequalities/two-conditions.test.mjs */
import { ri, pick, shuffle, bag, deckOf, firstFixed, num, relStr, relOf, holds, isLeft, isClosed, dblStr } from './iq-kit.js';

export const TEXT = {
  title: 'שני תנאים', label: 'מיון המספרים', ask: 'אילו תנאים מקיים כל מספר? בדקו כל תנאי בנפרד, ומיינו',
};
export const BOXES = [{ id: 'one', title: 'רק תנאי 1' }, { id: 'two', title: 'רק תנאי 2' }, { id: 'both', title: 'שניהם' }, { id: 'none', title: 'אף אחד' }];
export const boxAt = (a, b) => (a ? (b ? 'both' : 'one') : b ? 'two' : 'none');
const meets = (q, x) => holds(q.rel, q.n, x);
const yes = (v) => (v ? 'כן' : 'לא');

/** conds: two { rel, n } */
export function build(key, kind, conds, xs) {
  const cards = xs.map((x, i) => {
    const [a, b] = conds.map((q) => meets(q, x));
    return { id: `k${i}`, x, math: num(x), box: boxAt(a, b), note: `1: ${yes(a)}, 2: ${yes(b)}` };
  });
  return { key, kind, conds, cards, lines: conds.map((q, i) => `תנאי ${i + 1}: [[${relStr(q.rel, q.n)}]]`), sig: `${conds.map((q) => relStr(q.rel, q.n)).join('|')}|${[...xs].sort((p, q) => p - q).join()}` };
}
export function make(r = Math.random, kind = 'MEET', key = 'c1') {
  const gap = ri(r, 3, 7), lo = ri(r, -8, 8 - gap), hi = lo + gap, c = r() < 0.5;       // c: the lower end is the included one
  const side = r() < 0.5, dirs = { MEET: [false, true], APART: [true, false], SAME: [side, side] }[kind];   // true = to the left of the end
  const conds = shuffle(r, [{ n: lo, rel: relOf(dirs[0], c) }, { n: hi, rel: relOf(dirs[1], !c) }]);
  const zone = [() => lo - ri(r, 1, 4), () => ri(r, lo + 1, hi - 1), () => hi + ri(r, 1, 4)];
  const xs = [lo, hi, zone[0](), zone[1](), zone[2]()];
  while (xs.length < 6) { const x = pick(r, zone)(); if (!xs.includes(x)) xs.push(x); }
  return build(key, kind, conds, shuffle(r, xs));
}
/** Sulaiman's example, plus 0 */
export const FIXED = [(key) => build(key, 'MEET', [{ rel: 'lt', n: 4 }, { rel: 'ge', n: -1 }], [-3, -1, 2, 4, 6, 0])];
export const makeDeck = (r = Math.random) => firstFixed(deckOf(r, bag(r, ['MEET', 'SAME', 'APART'], [2, 1, 1]), make, 'c'), FIXED);

const BITS = { one: [true, false], two: [false, true], both: [true, true], none: [false, false] };
export function why(it, c, said) {
  const i = BITS[said][0] !== BITS[c.box][0] ? 0 : 1, q = it.conds[i], ok = meets(q, c.x);
  const tail = c.x !== q.n ? '' : `: הסימן [[${isClosed(q.rel) ? '<=' : '<'}]] ${ok ? 'כולל' : 'לא כולל'} שוויון`;
  return `בתנאי ${i + 1} מקבלים [[${relStr(q.rel, q.n).replace('x', num(c.x))}]], וזה ${ok ? 'נכון' : 'לא נכון'}${tail}`;
}
export const spec = (it) => ({ cards: it.cards, boxes: BOXES, why: (c, said) => why(it, c, said) });
/** what the round says about the system */
export function lesson(it) {
  const [a, b] = it.conds, [lo, hi] = a.n < b.n ? [a, b] : [b, a];
  if (it.kind === 'APART') return 'אין מספר שמקיים את שני התנאים, ולכן למערכת אין פתרון';
  const s = it.kind === 'MEET' ? dblStr(lo.n, isClosed(lo.rel), isClosed(hi.rel), hi.n) : isLeft(lo.rel) ? relStr(lo.rel, lo.n) : relStr(hi.rel, hi.n);
  return `פתרון המערכת הוא כל המספרים שמקיימים את שני התנאים: [[${s}]]`;
}
