/* "חמש נקודות, פרבולה אחת" (qtypes pp-2-1-f), chapter "2. הזזות של פרבולה", group "הזזה אנכית" (plan-graph.md G4 + Fable).
     1 mark the five points of y = ax² + k over x = −2..2 (shared graph step); only when all five are right does the parabola go through them
     2 type y at an x far outside the picture
   a ±1, ±2, k ±1..±7 as far as the five points fit a window 10 high; the window slides sideways, its middle is never one of the points.
   Chapter 2 never says "קודקוד" (board #140). Pure logic, no React. Tests: ./five-points.test.mjs */
import { same } from '../../statistics/num-check.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { checkSet, xy } from '../../../components/graph/graph-core.js';
import { deckOf, fq, ltr, pick, readRows } from './pp-kit.js';
import { around, curve, para, roomy, side } from './graph-kit.js';

export const TEXT = {
  title: 'חמש נקודות, פרבולה אחת', label1: 'סימון הנקודות', label2: 'נקודה רחוקה',
  ask1: 'סמנו את הנקודות שבהן ה-[[x]] הוא [[-2, -1, 0, 1, 2]]',
  solved1: 'הפרבולה עוברת דרך כל חמש הנקודות',
  lesson: 'כל [[x]] שמציבים בנוסחה נותן נקודה אחת, והפרבולה עוברת דרך כולן',
};
const XS = [-2, -1, 0, 1, 2];
export function card(a, k, x0, X, key) {
  const f = para({ a, h: 0, k }), pts = XS.map((x) => [x, f(x) + 0]), win = [[x0, x0 + 10], around([k, f(2)], 10, a > 0)];
  return { key, a, h: 0, k, X, Y: f(X), pts, win, still: side(win, [curve({ a, h: 0, k }, win)], pts, x0 + 5 > 0 ? -1 : 1), sig: `${a}|${k}|${x0}|${X}` };
}
const okCard = ({ win, pts, still }) => {
  const [[x0], [y0, y1]] = win;
  return y1 - y0 === 10 && !pts.some(([x, y]) => x === x0 + 5 && y === y0 + 5) && roomy(win, pts, still);
};
export function make(r = Math.random, key = 'f1') {
  for (;;) {
    const it = card(pick(r, [1, -1, 2, -2]), pick(r, [1, 2, 3, 4, 5, 6, 7]) * pick(r, [1, -1]), pick(r, [-7, -6, -5, -4, -3]), pick(r, [5, 6, 7, 8, 9]) * pick(r, [1, -1]), key);
    if (okCard(it)) return it;
  }
}
export const FIXED = [(key) => card(1, -2, -4, 7, key)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 'f'), FIXED);

export const eq = (it) => `y = ${fq(it.a, 0, it.k)}`;
const base = (it) => `y = ${fq(it.a, 0, 0)}`;
/** a wrong value v at x: the one slip that gives exactly v, or null. Two slips that give the same number: the first of the list */
export function slip(it, x, v) {
  const { a, k } = it, q = x * x, sq = x < 0 ? `(${x})^2` : `${x}^2`;
  if (same(v, a * q)) return `[[${v}]] הוא הגובה ב-[[${base(it)}]], לפני ההזזה`;
  if (same(v, k - a * q) && a < 0) return 'לפני [[x^2]] יש מינוס, והוא נשאר גם אחרי ההצבה';
  if (same(v, k - a * q) && x < 0) return `מספר שלילי בריבוע יוצא חיובי: [[${sq} = ${q}]]`;
  if (Math.abs(a) === 2 && (same(v, q + k) || same(v, k - q))) return `לפני [[x^2]] כתוב [[${a}]], ולכן כופלים בו את הריבוע`;
  if (Math.abs(a) === 2 && same(v, 4 * q + k)) return `קודם מעלים בריבוע ורק אחר כך כופלים: [[${sq} = ${q}]]`;
  if (same(v, a * 2 * x + k) && q !== 2 * x) return `[[${sq}]] הוא [[${q}]], לא [[${2 * x}]]`;
  if (same(v, a * q - k)) return k > 0 ? `[[+ ${k}]] מגדיל כל ערך, לא מקטין` : `[[- ${-k}]] מקטין כל ערך, לא מגדיל`;
  return null;
}
/* step 1: val = all the points that were checked */
export function msg1(it, p, val) {
  const [x, y] = p, at = `[[${xy(p)}]]`;
  if (Math.abs(x) > 2) return `ה-[[x]] של ${at} הוא לא אחד מחמשת הערכים`;
  if (val.filter((q) => q[0] === x).length > 1) return `לכל [[x]] יש רק נקודה אחת על הפרבולה, ובבדיקה היו שתי נקודות ב-[[x = ${x}]]`;
  const s = slip(it, x, y);
  return s ? `${at} לא על הפרבולה. ${s}` : `${at} לא על הפרבולה: כשמציבים [[x = ${x}]] לא יוצא [[${y}]]`;
}
export const step1 = (it) => ({
  label: TEXT.label1, ask: TEXT.ask1, look: 'mini', still: it.still, win: it.win, n: 5, clearNote: true, answer: it.pts,
  check: (v) => checkSet(v, it.pts, (p) => msg1(it, p, v)), after: () => [curve(it, it.win, 'ok')], solved: TEXT.solved1,
});
/* step 2 */
export const rows2 = [{ name: ltr('y =') }];
export const ask2 = (it) => `על הפרבולה [[${eq(it)}]] יש נקודה שבה [[x = ${it.X}]], מה ה-[[y]] שלה?`;
export function check2(it, vals) {
  const rd = readRows(vals, [`ה-${ltr('y')}`]);
  if (!rd.nums) return rd;
  const v = rd.nums[0];
  return same(v, it.Y) ? { ok: [true], msgs: [] } : { ok: [false], msgs: [slip(it, it.X, v) || `הציבו [[x = ${it.X}]] בנוסחה: קודם מעלים בריבוע, ואחר כך ממשיכים`] };
}
export function solved2(it) {
  const { a, k, X, Y } = it, q = X * X, first = a === 1 ? `${q}` : a === -1 ? `-${q}` : `${a} * ${q}`;
  return `[[${first} ${k > 0 ? '+' : '-'} ${Math.abs(k)} = ${Y}]], ולכן הנקודה היא [[${xy([X, Y])}]]`;
}
