/* "איזה ערך יש לה?" (qtypes pp-4-1-e), chapter "4. קודקוד מגרף" (sort plan 2026-12-21, batch 2). Six untidy formulas, two
   boxes: the function has a smallest value / a biggest value, by the sign of the number before x^2 alone (no small graph
   cards: a smile gives itself away). The forms, with a in ±1, ±2, ±3, ±0.5:
     free   -3 + 2x^2, 4 - x^2        (the free number first)     tidy   0.5x^2 - 3, -2x^2 + 1
     bx     x^2 - 6x, -x^2 + 6x       flip  6x - x^2, -4x + x^2   sq     (x + 2)^2 - 5, -(x - 1)^2 + 4, 4 - (x - 1)^2
   Every round: a smallest-value card with a minus in it ("a minus → biggest" fails) and a card whose first sign is not the
   sign of a ("the first sign" fails); the same for the last sign. Pure logic, no React. Tests: ./min-or-max.test.mjs */
import { pick, shuffle, deckOf } from './pp-kit.js';
import { signed } from '../../new/core.js';
import { firstThen } from '../../../components/sort/sort-core.js';

export const TEXT = {
  title: 'ערך קטן ביותר או גדול ביותר',
  label: 'איזה ערך יש לה',
  ask: 'איזה ערך יש לכל פונקציה? מיינו בלי לצייר',
  lesson: 'קובע רק הסימן של המקדם של [[x^2]]: חיובי נותן ערך קטן ביותר, ושלילי נותן ערך גדול ביותר',
};
export const BOXES = [{ id: 'min', title: 'ערך קטן ביותר' }, { id: 'max', title: 'ערך גדול ביותר' }];
const co = (a, v) => `${a === 1 ? '' : a === -1 ? '-' : a}${v}`;
const plus = (a, v) => `${a < 0 ? '-' : '+'} ${co(Math.abs(a), v)}`;

/** form, a, n = the free number or b, p = the number in the brackets */
export function card(form, a, n, p = 0) {
  const sq = `(x ${signed(-p)})^2`;
  const right = {
    tidy: () => `${co(a, 'x^2')} ${signed(n)}`, free: () => `${n} ${plus(a, 'x^2')}`,
    bx: () => `${co(a, 'x^2')} ${plus(n, 'x')}`, flip: () => `${co(n, 'x')} ${plus(a, 'x^2')}`,
    sq: () => `${co(a, sq)} ${signed(n)}`, sqFree: () => `${n} ${plus(a, sq)}`,
  }[form]();
  return { math: `y = ${right}`, form, a, box: a > 0 ? 'min' : 'max', note: `[[a = ${a}]]` };
}
const round = (key, cards) => ({ key, cards: cards.map((c, i) => ({ ...c, id: `k${i}` })), sig: cards.map((c) => c.math).sort().join('|') });
const FORMS = ['tidy', 'tidy', 'free', 'free', 'bx', 'flip', 'sq', 'sqFree'];
const firstSign = (c) => (/^y = -/.test(c.math) ? 'max' : 'min');
const lastSign = (c) => (/ - [^-+]*$/.test(c.math.replace(/\([^)]*\)/, 'q')) ? 'max' : 'min');
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));

export function make(r = Math.random, key = 'mm1') {
  const ups = pick(r, [2, 3, 3, 4]);
  for (;;) {
    const forms = shuffle(r, FORMS).slice(0, 6);
    const list = forms.map((form, i) => {
      const s = i < ups ? 1 : -1, vertex = form === 'sq' || form === 'sqFree';
      const a = s * (vertex ? 1 : pick(r, [1, 1, 2, 3, 0.5]));
      // the other number mostly has the other sign, so "its" sign misleads
      const n = (r() < 0.72 ? -s : s) * (form === 'bx' || form === 'flip' ? 2 * ri(r, 1, 4) : ri(r, 1, 8));
      return card(form, a, n, vertex ? pick(r, [-1, 1]) * ri(r, 1, 5) : 0);
    });
    if (new Set(list.map((c) => c.math)).size < 6) continue;
    if (!list.some((c) => c.box === 'min' && /-/.test(c.math)) || [firstSign, lastSign].some((f) => list.every((c) => f(c) === c.box))) continue;
    if (list.filter((c) => c.form.startsWith('sq') && c.math.length > 16).length > 1) continue;      // one long card at most
    return round(key, shuffle(r, list));
  }
}
/** the plan's six (two of Sulaiman's formulas are in it: y = -2x^2 + 1, y = 0.5x^2 - 3) */
export const FIRST = [round('first', [
  card('tidy', 0.5, -3), card('free', -1, 4), card('bx', 1, -6), card('tidy', -2, 1), card('sq', -1, 4, 1), card('free', 2, -3),
])];
export const makeDeck = (r = Math.random) => firstThen(FIRST, deckOf(make, r, 'mm'));

export function why(c) {
  const vertex = c.form.startsWith('sq'), where = vertex ? 'הסוגריים' : '[[x^2]]';
  const sign = Math.abs(c.a) === 1 ? `לפני ${where} ${c.a > 0 ? 'אין' : 'יש'} מינוס` : `המקדם של [[x^2]] הוא [[${c.a}]], ${c.a > 0 ? 'חיובי' : 'שלילי'}`;
  return `${sign}: הפרבולה פתוחה ${c.a > 0 ? 'למעלה, ולכן יש לה נקודה נמוכה ביותר' : 'למטה, ולכן יש לה נקודה גבוהה ביותר'}`;
}
export const spec = (it) => ({ cards: it.cards, boxes: BOXES, why, layout: 'rows' });
