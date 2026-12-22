/* "שתי נקודות באותו גובה" (qtypes pp-2-2-d), chapter "2. הזזות של פרבולה", group "הזזה אופקית" (plan-graph.md G4 + Fable).
   y = x² or y = −x² was moved sideways and goes through two points at one height.
     1 mark where it touches the x axis (halfway between them). After a wrong check the parabola of the student's OWN point is drawn: it misses the points
     2 which formula   3 the same with points far outside the picture: type p
   Chapter 2 never says "קודקוד" and has no axis of symmetry (board #140). Pure logic, no React. Tests: ./same-height.test.mjs */
import { same } from '../../statistics/num-check.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { num } from '../../new/core.js';
import { xy } from '../../../components/graph/graph-core.js';
import { deckOf, dist, fq, fv, ltr, pick, readRows, shuffle } from './pp-kit.js';
import { around, curve, dot, roomy, side, xWindow } from './graph-kit.js';

export const TEXT = {
  title: 'שתי נקודות באותו גובה', label1: 'איפה היא נוגעת בציר?', label2: 'הנוסחה', label3: 'נקודות רחוקות',
  ask1: 'סמנו את הנקודה שבה הפרבולה אחרי ההזזה נוגעת בציר ה-[[x]]', ask2: 'מה הנוסחה של הפרבולה אחרי ההזזה?', ask3: 'מה המספר [[p]]?',
  lesson: 'הפרבולה נוגעת בציר ה-[[x]] בדיוק באמצע בין שתי נקודות שנמצאות באותו גובה',
};
export function card(a, p, d, P, D, r, key) {
  const y = a * d * d, base = [[p - d, y], [p + d, y]], win = [xWindow(p, [p - d, p + d]), around([y], 10, a > 0), 26], f = (t) => (a < 0 && t[0] === 'x' ? `-${t}` : t);
  const opts = [{ key: 'right', text: fv(a, p, 0) }, { key: 'way', text: fv(a, -p, 0) }, { key: 'down', text: fq(a, 0, -p) }, { key: 'up', text: fq(a, 0, p) }].map((o) => ({ key: o.key, text: `[[y = ${f(o.text)}]]` }));
  return { key, a, h: p, k: 0, p, d, y, base, win, P, D, Y: a * D * D, opts: shuffle(r, opts), still: side(win, [curve({ a, h: p, k: 0 }, win)], [...base, [p, 0]], p), sig: `${a}|${p}|${d}` };
}
const okCard = ({ p, d, win, win: [X, Y], base, still }) => p && Math.abs(p) !== d && X[1] - X[0] <= 10 && Y[1] - Y[0] <= 11 && X[0] + X[1] !== 2 * p && roomy(win, [...base, [p, 0]], still);
const far = (r) => [pick(r, [11, 12, 13, 14, 15, 16, 17, 18]) * pick(r, [1, 1, -1]), pick(r, [3, 4, 5, 6])];
export function make(r = Math.random, key = 's1') {
  for (;;) { const it = card(pick(r, [1, -1]), pick(r, [1, 2, 3, 4, 5]) * pick(r, [1, -1]), pick(r, [2, 3]), ...far(r), r, key); if (okCard(it)) return it; }
}
const hisCard = (key) => card(1, 3, 2, 13, 4, Math.random, key);
export const FIXED = [hisCard];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 's'), [(key) => card(1, 3, 2, 13, 4, r, key)]);

export const from = (it) => `[[y = ${fq(it.a, 0, 0)}]]`;
const two = (l) => `[[${xy(l[0])}]] ו-[[${xy(l[1])}]]`;
export const head = (it) => `הזיזו את ${from(it)} ימינה או שמאלה, ועכשיו היא עוברת דרך ${two(it.base)}`;
/* step 1 */
const gaps = (v, [[l], [r]]) => `המרחק בין [[${num(v)}]] לבין [[${l}]] הוא ${dist(Math.abs(v - l))}, ובין [[${num(v)}]] לבין [[${r}]] הוא ${dist(Math.abs(v - r))}`;
export function msg1(it, p) {
  if (p[1]) return `[[${xy(p)}]] לא נמצאת על ציר ה-[[x]]`;
  const [l, r] = it.base.map((b) => b[0]);
  if (p[0] === l || p[0] === r) return `הפרבולה שבדקתם נוגעת בציר בדיוק ${it.y > 0 ? 'מתחת' : 'מעל'} לנקודה [[${xy([p[0], it.y])}]], ולכן לא עוברת דרכה`;
  return `הפרבולה שבדקתם לא עוברת דרך שתי הנקודות: ${gaps(p[0], it.base)}`;
}
export const step1 = (it) => ({
  label: TEXT.label1, ask: TEXT.ask1, look: 'mini', still: it.still, win: it.win, n: 1, clearNote: true, given: it.base.map(dot), answer: [[it.p, 0]],
  check: ([q]) => (q[0] === it.p && q[1] === 0 ? { ok: true } : { msg: msg1(it, q), bad: { p: q, i: 0 } }),
  missed: ([q]) => (q[1] ? [] : [curve({ a: it.a, h: q[0], k: 0 }, it.win, 'miss')]),
  after: () => [curve(it, it.win, 'ok')], solved: `הפרבולה נוגעת בציר ה-[[x]] בנקודה [[${xy([it.p, 0])}]], באמצע בין שתי הנקודות`,
});
/* step 2 */
export const wrong2 = (it, said) => (said === 'way' ? `ב-${it.opts.find((o) => o.key === said).text} הסוגריים מתאפסים כאשר [[x = ${-it.p}]]` : `בנוסחה ${it.opts.find((o) => o.key === said).text} ההזזה היא למעלה או למטה, לא לצד`);
export const why2 = (it) => `הסוגריים מתאפסים כאשר [[x = ${it.p}]], ושם הפרבולה נוגעת בציר ה-[[x]]`;
/* step 3 */
export const rows3 = [{ name: ltr('p =') }];
export const base3 = (it) => [[it.P - it.D, it.Y], [it.P + it.D, it.Y]];
export const ask3 = (it) => `פרבולה אחרת, [[y = ${it.a < 0 ? '-' : ''}(x - p)^2]], עוברת דרך ${two(base3(it))}`;
export function check3(it, vals) {
  const rd = readRows(vals, [`ה-${ltr('p')}`]);
  if (!rd.nums) return rd;
  const v = rd.nums[0];
  if (same(v, it.P)) return { ok: [true], msgs: [] };
  if (same(v, it.Y)) return { ok: [false], msgs: [`[[${it.Y}]] הוא ה-[[y]] של שתי הנקודות, והמספר [[p]] הוא על ציר ה-[[x]]`] };
  if (same(v, 2 * it.D)) return { ok: [false], msgs: [`[[${2 * it.D}]] הוא המרחק בין שתי הנקודות, ולא המקום שבאמצע ביניהן`] };
  return { ok: [false], msgs: [gaps(Math.round(v * 100) / 100, base3(it))] };
}
export const solved3 = (it) => `[[${it.P}]] נמצא באמצע בין [[${it.P - it.D}]] לבין [[${it.P + it.D}]], ולכן [[p = ${it.P}]]`;
