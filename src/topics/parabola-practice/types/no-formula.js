/* "קודקוד בלי נוסחה" (qtypes pp-5-1-f), chapter "5. קודקוד ממשוואה" (plan-graph.md G2 + Fable).
     1 mark the cut with the y axis (0, c)   2 type the x of the other point at that height, 2h (ax² + bx = 0)   3 mark the vertex: x halfway, y by
   putting it in the equation. Then the parabola and the formula, which gives the same x.
   y = x² + bx + c or −x² + bx + c, h ±1..±3; c, k, h, 2h, b: c and k never 0, c ≠ b, h, 2h and k ≠ h. Window: (0, c), the vertex and the x axis 1–3 units
   inside (by chance: "one before the edge" must not be the answer), at most 11 high and 10 wide, its middle never on the axis of symmetry. Pure logic, no React. Tests: ./no-formula.test.mjs */
import { same } from '../../statistics/num-check.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { xy } from '../../../components/graph/graph-core.js';
import { andDist, deckOf, dist, fq, ltr, pick, readRows } from './pp-kit.js';
import { around, axisLine, curve, cutStep, dot, para, roomy, side, xWindow } from './graph-kit.js';

export const TEXT = {
  title: 'קודקוד בלי נוסחה', label2: 'עוד נקודה באותו גובה', label3: 'סימון הקודקוד',
  head: 'מוצאים את הקודקוד של הפרבולה בלי הנוסחה',
  ask3: 'שתי הנקודות באותו גובה. סמנו את הקודקוד של הפרבולה',
  lesson: 'שתי נקודות באותו גובה, ה-[[x]] של הקודקוד באמצע ביניהן, ואת ה-[[y]] מחשבים בהצבה במשוואה',
};
export function card(a, h, c, key, sx = 0, sy = 0) {           // sx, sy: 0–2 more squares past the second point / behind the vertex
  const k = c - a * h * h, win = [9, 10, 11].map((n) => around([c, k, k - Math.sign(a) * sy], n, a > 0)), shows = (y) => (a > 0 ? y[1] - k : k - y[0]) >= 5;   // enough of the parabola to see
  const all = [xWindow(h, [2 * h]).map((v) => v + Math.sign(h) * sx), win.find(shows) || win[2]];
  return { key, a, h, c, k, b: -2 * a * h, win: all, still: side(all, [curve({ a, h, k }, all)], [[0, c], [2 * h, c], [h, k]], h), sig: `${a}|${h}|${c}|${sx}|${sy}` };
}
export const given3 = (it) => [dot([0, it.c]), dot([2 * it.h, it.c])];
export const after3 = (it) => [axisLine(it.h), curve(it, it.win, 'ok')];
export function okCard(it) {
  const { b, c, h, k, win: [[x0, x1], [y0, y1]] } = it;
  if (!c || !k || k === h || [b, h, 2 * h].includes(c) || y1 - y0 > 11 || (it.a > 0 ? y1 - k : k - y0) < 5) return false;
  if (x0 > -1 || x1 < 1 || 2 * h === x0 + x1) return false;
  return roomy(it.win, [[0, c], [2 * h, c], [h, k]], it.still);
}
export function make(r = Math.random, key = 'n1') {
  for (;;) {
    const it = card(pick(r, [1, -1]), pick(r, [1, 2, 3]) * pick(r, [1, -1]), 1 + Math.floor(r() * 9) - (r() < 0.5 ? 10 : 0), key, pick(r, [0, 1, 2]), pick(r, [0, 1, 2]));
    if (okCard(it)) return it;
  }
}
export const FIXED = [(key) => card(1, 3, 5, key)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 'n'), FIXED);

export const eq = (it) => `y = ${fq(it.a, it.b, it.c)}`;
export const step1 = (it) => cutStep(it, it.win);
/* step 2 */
export const rows2 = [{ name: ltr('x =') }];
export const ask2 = (it) => `מה ה-[[x]] של הנקודה הנוספת שנמצאת באותו גובה כמו [[${xy([0, it.c])}]]?`;
export const zero = (it) => `${fq(it.a, it.b, 0)} = 0`;
const show = (v) => Math.round(v * 100) / 100;
/** two lines: what goes wrong at x = v, and the equation to solve. The height near the vertex is never written: step 3 asks for it */
export function msg2(it, v) {
  const x = `[[x = ${show(v)}]]`, y = show(para(it)(v)), end = `הגובה הוא [[${it.c}]] כאשר [[${zero(it)}]]`;
  if (same(v, 0)) return [`${x} הוא ה-[[x]] של [[${xy([0, it.c])}]] עצמה`, end];
  if (y === it.c) return ['ה-[[x]] של הנקודה הזאת הוא מספר שלם', end];
  return [Math.abs(v - it.h) < 1 ? `כשמציבים ${x} במשוואה לא יוצא [[${it.c}]]` : `ב-${x} הגובה הוא [[${y}]], ולא [[${it.c}]]`, end];
}
export function check2(it, vals) {
  const rd = readRows(vals, [`ה-${ltr('x')}`]);
  if (!rd.nums) return rd;
  return same(rd.nums[0], 2 * it.h) ? { ok: [true], msgs: [] } : { ok: [false], msgs: msg2(it, rd.nums[0]) };
}
export const solved2 = (it) => `הנקודה השנייה היא [[${xy([2 * it.h, it.c])}]]`;
/* step 3 */
export function msg3(it, p) {
  const [x, y] = p, at = `[[${xy(p)}]]`, t = 2 * it.h;
  if (x === 0 || x === t) return `${at} נמצאת בדיוק ${y > it.c ? 'מעל' : 'מתחת'} ל-[[${xy([x, it.c])}]], והקודקוד באמצע בין שתי הנקודות`;
  if (x !== it.h) return `הקודקוד באמצע בין שתי הנקודות, אבל ${at} רחוקה לרוחב ${dist(Math.abs(x))} מאחת ${andDist(Math.abs(x - t))} מהשנייה`;
  if (y === it.c) return `${at} באותו גובה כמו שתי הנקודות, והקודקוד ${it.a > 0 ? 'נמוך' : 'גבוה'} מהן`;
  return `ה-[[x]] נכון. הציבו [[x = ${x}]] במשוואה כדי למצוא את הגובה`;
}
/** −b / 2a with its own numbers: "{6|2}" */
export const formula = (it) => `x = {${-it.b}|${2 * it.a}} = ${it.h}`;
export const step3 = (it) => ({
  label: TEXT.label3, ask: TEXT.ask3, look: 'mini', still: it.still, win: it.win, n: 1, given: given3(it), answer: [[it.h, it.k]],
  check: ([p]) => (p[0] === it.h && p[1] === it.k ? { ok: true } : { msg: msg3(it, p), bad: { p, i: 0 } }),
  after: () => after3(it), solved: `הקודקוד הוא [[${xy([it.h, it.k])}]], וגם הנוסחה נותנת [[${formula(it)}]]`,
});
