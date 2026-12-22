/* "איפה הקודקוד?" (qtypes pp-4-1-a), chapter "4. קודקוד מגרף" (plan-graph.md G2 + Fable). The parabola is drawn, its vertex is not marked:
   the student marks it (shared graph step), then types its coordinates.
   y = a(x − h)² + k: a ±1, ±2, ±½, h and k ±1..±4, h ≠ k (a swapped answer is never right). Window 10 × 10, the vertex never in its middle, at least
   3 units of room at both sides and 6 in front of it. Pure logic, no React. Tests: ./hidden-vertex.test.mjs */
import { same as eq } from '../../statistics/num-check.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { xy } from '../../../components/graph/graph-core.js';
import { deckOf, pick, readRows } from './pp-kit.js';
import { curve, para, roomy, side, XY_NAMES } from './graph-kit.js';

export const TEXT = {
  title: 'איפה הקודקוד?', label1: 'סימון הקודקוד', label2: 'הקודקוד במספרים',
  ask1: 'הקודקוד לא מסומן. סמנו אותו על הפרבולה', ask2: 'מהם ה-[[x]] וה-[[y]] של הקודקוד?',
  lesson: 'בקודקוד הפרבולה מפסיקה לרדת ומתחילה לעלות, או להפך. קוראים קודם את ה-[[x]] ואחר כך את ה-[[y]]',
};
export const card = (a, h, k, win, key) => ({ key, a, h, k, win, up: a > 0, still: side(win, [curve({ a, h, k }, win)], [[h, k]], h), sig: `${a}|${h}|${k}|${win}` });
export const given = (it) => [curve(it, it.win, 'given')];
const ints = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
export function make(r = Math.random, key = 'g1') {
  for (;;) {
    const a = pick(r, [1, -1, 2, -2, 0.5, -0.5]), h = pick(r, [1, 2, 3, 4]) * pick(r, [1, -1]), k = pick(r, [1, 2, 3, 4]) * pick(r, [1, -1]);
    if (h === k) continue;
    const x0 = pick(r, ints(Math.max(h - 7, -9), Math.min(h - 3, -1)).filter((x) => x + 5 !== h));
    const low = pick(r, ints(Math.max(Math.abs(k) * Math.sign(a * k) - 5, -9), Math.min(Math.abs(k) * Math.sign(a * k) - 1, -1)));   // as if it opened upwards
    const win = [[x0, x0 + 10], a > 0 ? [low, low + 10] : [-low - 10, -low]], it = card(a, h, k, win, key);
    if (roomy(win, [[h, k]], it.still)) return it;
  }
}
export const FIXED = [(key) => card(1, 2, -1, [[-2, 8], [-3, 7]], key)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 'g'), FIXED);

/* step 1 */
export function msg1(it, p) {
  const at = `[[${xy(p)}]]`;
  if (!eq(para(it)(p[0]), p[1])) return `${at} לא נמצאת על הפרבולה, והקודקוד נמצא עליה`;
  return `הפרבולה ממשיכה ${it.up ? 'לרדת' : 'לעלות'} גם ${p[0] < it.h ? 'מימין' : 'משמאל'} ל-${at}`;
}
export const step1 = (it) => ({
  label: TEXT.label1, ask: TEXT.ask1, look: 'mini', still: it.still, win: it.win, n: 1, given: given(it), answer: [[it.h, it.k]],
  check: ([p]) => (p[0] === it.h && p[1] === it.k ? { ok: true } : { msg: msg1(it, p), bad: { p, i: 0 } }),
  solved: `זו הנקודה ${it.up ? 'הנמוכה' : 'הגבוהה'} ביותר בפרבולה`,
});
/* step 2 */
export function msg2(it, i, v) {
  const l = i ? 'y' : 'x', own = i ? it.k : it.h;
  if (eq(v, -own)) return i ? `הקודקוד ${own > 0 ? 'מעל' : 'מתחת ל'}ציר [[x]], ולכן ה-[[y]] שלו ${own > 0 ? 'חיובי' : 'שלילי'}` : `הקודקוד ${own > 0 ? 'מימין' : 'משמאל'} לציר [[y]], ולכן ה-[[x]] שלו ${own > 0 ? 'חיובי' : 'שלילי'}`;
  return i ? `ה-[[${l}]] אומר באיזה גובה הקודקוד: קוראים אותו על ציר [[y]]` : `ה-[[${l}]] אומר כמה ימינה או שמאלה: קוראים אותו על ציר [[x]]`;
}
export function check2(it, vals) {
  const rd = readRows(vals, XY_NAMES);
  if (!rd.nums) return rd;
  const want = [it.h, it.k], ok = rd.nums.map((v, i) => eq(v, want[i]));
  if (eq(rd.nums[0], it.k) && eq(rd.nums[1], it.h)) return { ok, msgs: ['המספרים החליפו מקום: ה-[[x]] נקרא על הציר האופקי, וה-[[y]] על הציר האנכי'] };
  return { ok, msgs: ok.map((o, i) => (o ? null : msg2(it, i, rd.nums[i]))).filter(Boolean) };
}
export const solved2 = (it) => `הקודקוד הוא [[${xy([it.h, it.k])}]]`;
