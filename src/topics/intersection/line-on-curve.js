/* "ישר דרך שתי נקודות" (qtypes ix-2-1-d), tab "תרגול נוסף" of chapter "2. ישר–פרבולה"; UI ./LineOnCurve.jsx.
   A drawn parabola y = ±x^2 + c and two values of x: step 1 mark the two points on it, the line through the student's two points is drawn ·
   step 2 m and b of that line · the end: line = parabola gives the same two x again.
   Pure logic, no React. Tests: node --test src/topics/intersection/line-on-curve.test.mjs
   Card: x1 < x2 in ±1..±3 (never 0: that point hands b over; never opposite: m = 0), b ≠ 0, |c| ≤ 6; the window is 8 wide and 10 or 11
   high, never below -9 (a "-10" is too wide beside a point),
   with the vertex and both points ≥ 1 inside. b = c - a·x1·x2 may be outside the picture, so nothing says "read it". */
import { poly } from '../new/core.js';
import { ri, pick, minus, fracStr, lineStr, slopeTrap, checkNums } from '../linear-function/more-kit.js';
import { checkSet, inside, lineOf, tidy, xy } from '../../components/graph/graph-core.js';
import { makeDeckOf } from './more-kit.js';

const BLUE = '#2563eb';                                          // the topic's own colour of a parabola (BLUE in ./lessons.jsx)
export const TEXT = {
  title: 'ישר דרך שתי נקודות על הפרבולה',
  label1: 'הנקודות והישר',
  label2: 'משוואת הישר',
  lesson: 'ישר דרך שתי נקודות של הפרבולה חותך אותה בדיוק בהן, ולכן המשוואה מחזירה את אותם ערכי [[x]]',
};
export function card(a, c, x1, x2, win, key) {
  const f = (x) => a * x * x + c, pts = [[x1, f(x1)], [x2, f(x2)]], m = a * (x1 + x2), b = c - a * x1 * x2;
  return { key, a, c, x1, x2, pts, m, b, win, dy: pts[1][1] - pts[0][1], dx: x2 - x1, eq: `y = ${poly([a, 0, c])}`, line: lineStr(m, b), sig: `${a}|${c}|${x1}|${x2}` };
}
const curve = (it) => ({ kind: 'curve', f: (x) => it.a * x * x + it.c, color: BLUE });
const X = [-3, -2, -1, 1, 2, 3];
export function make(r = Math.random, kind = 'up', key = 'lc') {
  const a = kind === 'up' ? 1 : -1;
  for (;;) {
    const x1 = pick(r, X), x2 = pick(r, X), c = ri(r, -6, 6); if (x1 >= x2 || x1 === -x2) continue;
    const high = Math.max(Math.abs(x1), Math.abs(x2)) === 3 ? 11 : 10, y0 = ri(r, -9, -1), win = [[-4, 4], [y0, y0 + high], 26], it = card(a, c, x1, x2, win, key);
    if (!it.b || ![[0, c], ...it.pts].every((p) => inside(win, p, 1))) continue;
    if (!tidy(win, [curve(it)]) || !tidy(win, [curve(it), lineOf(...it.pts)], it.pts)) continue;
    return it;
  }
}
export const FIXED = [(key) => card(1, 0, -1, 2, [[-4, 4], [-2, 8], 26], key)];
export const makeDeck = (r = Math.random) => makeDeckOf(r, ['up', 'down'], [3, 3], make, 'lc', FIXED);

export const head = (it) => `לפניכם הפרבולה [[${it.eq}]]`;
/* step 1 */
export const ask1 = (it) => `סמנו על הפרבולה את הנקודות שבהן [[x = ${it.x1}]] ו-[[x = ${it.x2}]]`;
export function msg1(it, p) {
  if (p[0] !== it.x1 && p[0] !== it.x2) return `ה-[[x]] של הנקודה [[${xy(p)}]] הוא לא אחד מהשניים שבשאלה`;
  return `הנקודה [[${xy(p)}]] לא נמצאת על הפרבולה`;
}
export const step1 = (it) => ({
  label: TEXT.label1, ask: ask1(it), win: it.win, look: 'ix', still: 'left', line: true, given: [curve(it)], answer: it.pts,
  check: (v) => checkSet(v, it.pts, (p) => msg1(it, p)), after: () => [{ ...lineOf(...it.pts), tone: 'ok' }],
  solved: `הישר עובר דרך [[${xy(it.pts[0])}]] ו-[[${xy(it.pts[1])}]]`,
});
/* step 2 */
export const INTRO2 = 'מצאו את [[m]] ואת [[b]] במשוואת הישר [[y = mx + b]]';
export const rows2 = () => [{ name: 'm =', unit: '' }, { name: 'b =', unit: '' }];
export function msgM(it, v) {
  switch (slopeTrap(it.dy, it.dx, v)) {
    case 'flip': return 'הפכתם: הפרש ה-[[y]] במונה והפרש ה-[[x]] במכנה';
    case 'sign': return 'בדקו את הסימן: מחסרים באותו סדר במונה ובמכנה';
    case 'nodiv': return 'זה רק הפרש ה-[[y]], וצריך לחלק אותו בהפרש ה-[[x]]';
    default: return 'השיפוע: הפרש ה-[[y]] חלקי הפרש ה-[[x]] בין שתי הנקודות';
  }
}
export function msgB(it, v, mOk) {
  if (v === it.c) return 'שם הפרבולה חותכת את ציר ה-[[y]], ואנחנו מחפשים את הישר';
  if (mOk && v === -it.b) return 'בדקו את הסימן של [[b]]';
  if (mOk) return `הציבו את [[${xy(it.pts[0])}]] במשוואה [[${lineStr(it.m, 0)} + b]] ומצאו את [[b]]`;
  return 'קודם מצאו את [[m]], ואז הציבו נקודה במשוואה';
}
export function check2(it, vals) {
  const r = checkNums([it.m, it.b], vals, () => '', ['[[m]]', '[[b]]']);
  if (!r.ok) return r;
  const msgs = [];
  if (!r.ok[0]) msgs.push(msgM(it, r.read[0]));
  if (!r.ok[1]) msgs.push(msgB(it, r.read[1], r.ok[0]));
  return { ...r, msgs };
}
export const solved2 = (it) => {
  const [p, q] = it.pts, sum = it.x1 + it.x2;
  return [
    `[[m = {${minus(q[1], p[1])}|${minus(q[0], p[0])}} = ${fracStr(it.dy, it.dx)}]]`,
    `משוואת הישר: [[${it.line}]]`,
    `בדיקה: [[${it.eq.slice(4)} = ${it.line.slice(4)}]]`,
    `מעבירים אגף: [[${poly([1, -sum, it.x1 * it.x2])} = 0]]`,
    `ושוב יוצא [[x = ${it.x1}]] או [[x = ${it.x2}]]`,
  ];
};
