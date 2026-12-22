/* "טבלה ואז ציור" (qtypes pp-6-1-b), chapter "6. שרטוט חופשי" (plan-graph.md G4 + Fable).
     1 type y at five x in a row   2 mark the five points of the table (it stands above the grid)   3 without computing: one more point of the
   parabola on the short side of the table (the vertex is its 2nd or 4th point, so two of the points have no mirror image yet; both answers count)
   y = x² + bx + c or −x² + bx + c, axis ±1..±3. Pure logic, no React. Tests: ./table-draw.test.mjs */
import { same } from '../../statistics/num-check.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { checkSet, xy } from '../../../components/graph/graph-core.js';
import { deckOf, dist, fq, ltr, pick, readRows } from './pp-kit.js';
import { around, axisLine, curve, dot, para, roomy, side, xWindow } from './graph-kit.js';

export const TEXT = {
  title: 'טבלה ואז ציור', label1: 'הערכים בטבלה', label2: 'מהטבלה לגרף', label3: 'נקודה בלי לחשב',
  ask1: 'השלימו את ערכי ה-[[y]] של הטבלה:', ask2: 'סמנו את חמש הנקודות של הטבלה', solved2: 'חמש הנקודות של הטבלה מסומנות',
  lesson: 'ציר הסימטריה חוסך חישובים: לכל נקודה בצד אחד יש נקודה באותו גובה בצד השני, ובאותו מרחק מהציר',
};
/** way 1: the table goes on to the right of the axis (x = h − 1 … h + 3), the missing points are on the left; −1: the other way round */
export function card(a, h, k, way, key) {
  const f = para({ a, h, k }), xs = [-1, 0, 1, 2, 3].map((e) => h + way * e).sort((p, q) => p - q), pts = xs.map((x) => [x, f(x) + 0]);
  const answer = [2, 3].map((e) => [h - way * e, f(h + e) + 0]), win = [xWindow(h, [h - 3, h + 3]), around([k, f(h + 3)], 10, a > 0), 26];
  return { key, a, h, k, way, b: -2 * a * h, c: a * h * h + k, xs, ys: pts.map((p) => p[1]), pts, answer, win, still: side(win, [curve({ a, h, k }, win)], [...pts, ...answer], h), sig: `${a}|${h}|${k}|${way}` };
}
const okCard = ({ c, k, h, win, win: [X, Y], pts, answer, still }) => c && k && Y[1] - Y[0] <= 11 && X[1] - X[0] <= 10 && X[0] + X[1] !== 2 * h && roomy(win, [...pts, ...answer], still);
export function make(r = Math.random, key = 't1') {
  for (;;) {
    const a = pick(r, [1, -1]), it = card(a, pick(r, [1, 2, 3]) * pick(r, [1, -1]), -a * pick(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]), pick(r, [1, -1]), key);
    if (okCard(it)) return it;
  }
}
export const FIXED = [(key) => card(1, 1, -4, 1, key)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 't'), FIXED);
export const eq = (it) => `y = ${fq(it.a, it.b, it.c)}`;

/* step 1 */
const tm = (v) => String(v).replace('-', '−'), par = (x) => (x < 0 ? `(${x})` : `${x}`);
const NAMES = (it) => it.xs.map((x) => `ב-${ltr(`x = ${tm(x)}`)}`);
export const rows1 = (it) => NAMES(it).map((name) => ({ name }));
/** the one slip that gives exactly v at x, or null */
export function slip(it, x, v) {
  const { a, b, c } = it, q = x * x;
  if (x && same(v, a * q - b * x + c)) return `בדקו את הסימן: [[${b} * ${par(x)} = ${b * x}]]`;
  if (x < 0 && same(v, -a * q + b * x + c)) return `מספר שלילי בריבוע יוצא חיובי: [[(${x})^2 = ${q}]]`;
  if (a < 0 && x && same(v, q + b * x + c)) return 'לפני [[x^2]] יש מינוס';
  if (same(v, a * q + b * x)) return `אל תשכחו את [[${c}]] שבסוף המשוואה`;
  if (x && same(v, a * q + c)) return `אל תשכחו את [[${fq(0, b, 0)}]] שבאמצע המשוואה`;
  if (q !== 2 * x && same(v, a * 2 * x + b * x + c)) return `[[${par(x)}^2]] הוא [[${q}]], לא [[${2 * x}]]`;
  return null;
}
export function check1(it, vals) {
  const rd = readRows(vals, NAMES(it).map((n) => `הערך ${n}`));
  if (!rd.nums) return rd;
  const ok = rd.nums.map((v, i) => same(v, it.ys[i])), i = ok.indexOf(false);
  if (i < 0) return { ok, msgs: [] };
  const s = slip(it, it.xs[i], rd.nums[i]);
  return { ok, msgs: [`הציבו [[x = ${it.xs[i]}]] במשוואה`, ...(s ? [s] : [])] };
}
export const solved1 = (it) => `הערכים: [[${it.ys.join(', ')}]]`;

/* step 2 */
export function msg2(it, p) {
  if (it.pts.some((q) => q[0] === p[1] && q[1] === p[0])) return `ב-[[${xy(p)}]] המספרים החליפו מקום: קודם [[x]], ואחר כך [[y]]`;
  if (it.pts.some((q) => q[0] === p[0])) return `בטבלה, כאשר [[x = ${p[0]}]] ה-[[y]] הוא לא [[${p[1]}]]`;
  return `אין בטבלה עמודה שבה [[x = ${p[0]}]]`;
}
const pad = (it) => ({ look: 'mini', still: it.still, win: it.win, clearNote: true });
export const step2 = (it) => ({ ...pad(it), label: TEXT.label2, ask: TEXT.ask2, n: 5, answer: it.pts, check: (v) => checkSet(v, it.pts, (p) => msg2(it, p)), solved: TEXT.solved2 });

/* step 3 */
const where = (it) => (it.way > 0 ? 'משמאל' : 'מימין');
export function msg3(it, p) {
  const at = `[[${xy(p)}]]`, far = it.pts.filter((q) => (q[0] - it.h) * it.way >= 2), g = far.find((q) => q[1] === p[1]);
  if (it.pts.some((q) => (q[0] - p[0]) * it.way <= 0)) return `${at} לא נמצאת ${where(it)} לכל הנקודות שבטבלה`;
  if (g) return `${at} באותו גובה כמו [[${xy(g)}]], אבל המרחקים מציר הסימטריה שונים: ${dist(Math.abs(p[0] - it.h))} מול ${dist(Math.abs(g[0] - it.h))}`;
  if (p[1] === it.k) return `בגובה [[${p[1]}]] יש לפרבולה רק נקודה אחת, הקודקוד`;
  if (it.pts.some((q) => q[1] === p[1])) return `בגובה [[${p[1]}]] כבר מסומנות שתי נקודות, אחת בכל צד של ציר הסימטריה`;
  return `אף נקודה בטבלה לא נמצאת בגובה [[${p[1]}]], הגובה של ${at}`;
}
export const step3 = (it) => ({
  ...pad(it), label: TEXT.label3, ask: `בלי לחשב: סמנו עוד נקודה על הפרבולה, ${where(it)} לכל הנקודות`, n: 1, given: it.pts.map(dot), answer: [it.answer[0]],
  check: ([p]) => (it.answer.some((q) => q[0] === p[0] && q[1] === p[1]) ? { ok: true } : { msg: msg3(it, p), bad: { p, i: 0 } }),
  after: () => [axisLine(it.h), curve(it, it.win, 'ok')],
  solved: ([p]) => `[[${xy(p)}]] היא השיקוף של [[${xy([2 * it.h - p[0], p[1]])}]]: אותו גובה, ואותו מרחק מציר הסימטריה`,
});
