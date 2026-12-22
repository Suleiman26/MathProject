/* "הפרבולה הנסתרת" (qtypes pp-11-1-f), chapter "11. חקירה מלאה" (plan-graph.md G4 + Fable). A parabola is hidden; the student opens findings one by one
   (which way it opens, axis of symmetry, cut with the y axis, one root, height of the vertex) and builds it: vertex + one more point (`parabola` mode of the
   shared graph step). A parabola that breaks an open finding is wrong (the first such finding, in the order they were opened, is named); one that fits
   them all but is not the hidden one is NOT a try: a yellow note, because more parabolas fit. Three findings can be enough, two never are.
   y = a(x − h)² + k, a ±1, ±2, two whole roots; h, k, c never 0, so the root is not on the y axis. Vertex, roots and (0, c) are crossings of the window,
   always 11 high; the free rows beyond the vertex (1–3) are dealt per card, so its edge says nothing about the height of the vertex.
   Pure logic, no React. Tests: ./hidden-parabola.test.mjs */
import { withFixed } from '../../equations-advanced/more-kit.js';
import { badLine, paraAt } from '../../../components/graph/graph-core.js';
import { deckOf, fq, ltr, pick } from './pp-kit.js';
import { axisLine, curve, roomy, slid, xWindow } from './graph-kit.js';

export const TEXT = {
  title: 'הפרבולה הנסתרת', label: 'בניית הפרבולה', menu: 'הממצאים',
  head: 'פרבולה מסתתרת כאן. חשפו כמה שפחות ממצאים, וגלו אותה',
  ask: 'סמנו את הקודקוד ועוד נקודה אחת על הפרבולה', none: 'חשפו קודם ממצא אחד לפחות',
  more: 'הפרבולה שלכם מתאימה לכל מה שנחשף, אבל יש עוד כאלה. חשפו עוד ממצא',
  lesson: 'כל ממצא מצמצם את האפשרויות. קודקוד ועוד נקודה אחת כבר קובעים פרבולה אחת',
};
export const KEYS = ['dir', 'axis', 'cut', 'root', 'top'];
export const NAMES = { dir: 'לאן פתוחה', axis: 'ציר הסימטריה', cut: `חיתוך עם ציר ${ltr('y')}`, root: 'שורש אחד', top: 'גובה הקודקוד' };

/** e: which root is the finding, −1 the left one, 1 the right one · w: from the axis to a root · s: free rows beyond the vertex */
export function card(a, h, w, e, s, key) {
  const k = -a * w * w, c = a * h * h + k, win = [xWindow(h, [h - w, h + w]), slid([k, c], s, 11, a > 0), 26], p = { a, h, k };
  const far = [0, 2 * h].find((x) => x > win[0][0] && x < win[0][1]);
  return { key, ...p, w, b: -2 * a * h, c, root: h + e * w, win, answer: [[h, k], c === k ? [h + w, 0] : [far, c]], still: h < 0 ? 'right' : 'left', s, sig: `${a}|${h}|${w}|${e}|${s}` };
}
export const okCard = ({ a, h, k, c, w, win, win: [X, Y], still }) => h && c && Y && X[1] - X[0] <= 10 && X[0] + X[1] !== 2 * h && !(Math.abs(a) === 2 && w > 2) && roomy(win, [[h, k], [h - w, 0], [h + w, 0], [0, c]], still);
export const POOL = [1, -1, 2, -2].flatMap((a) => [1, 2, 3].flatMap((w) => [-4, -3, -2, -1, 1, 2, 3, 4].flatMap((h) => [-1, 1].flatMap((e) => [1, 2, 3].map((s) => card(a, h, w, e, s, 'p')))))).filter(okCard);
/* half of the parabolas fill the window and leave only 1 row beyond the vertex: they come once in five; where there is a choice, 2 rows come twice as often */
const ways = (q) => [1, 2, 2, 3].flatMap((s) => POOL.filter((p) => p.sig === q.sig.slice(0, -1) + s));
const CARDS = POOL.filter((q) => q.s === 1).map(ways), TIGHT = CARDS.filter((l) => l.length === 1), LOOSE = CARDS.filter((l) => l.length > 1);
export const make = (r = Math.random, key = 'h1') => ({ ...pick(r, pick(r, pick(r, [TIGHT, LOOSE, LOOSE, LOOSE, LOOSE]))), key });
export const FIXED = [(key) => card(-1, 1, 2, 1, 2, key)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 'h'), FIXED);

/** the finding as maths (dir: true = opens up, drawn as ∪ / ∩) */
export const value = (it, k) => ({ dir: it.a > 0, axis: `x = ${it.h}`, cut: `y = ${it.c}`, root: `x = ${it.root}`, top: `y = ${it.k}` })[k];
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const frac = ([n, d]) => { const g = gcd(n, d) || 1, p = n / g, q = d / g; return q === 1 ? `${p}` : `${p < 0 ? '-' : ''}{${Math.abs(p)}|${q}}`; };
const MINE = 'בפרבולה שבדקתם';
/** f = the student's parabola: null when it has the finding, else what is wrong */
export const BREAKS = {
  dir: (it, f) => (f.a > 0 === it.a > 0 ? null : `הפרבולה שבדקתם פתוחה ${f.a > 0 ? 'למעלה' : 'למטה'}, והפרבולה הנסתרת פתוחה ${it.a > 0 ? 'למעלה' : 'למטה'}`),
  axis: (it, f) => (f.h === it.h ? null : `${MINE} ציר הסימטריה הוא [[x = ${f.h}]], ולא [[x = ${it.h}]]`),
  cut: (it, f) => { const v = paraAt(f, 0); return v[0] === it.c * v[1] ? null : `${MINE} החיתוך עם ציר [[y]] הוא בגובה [[${frac(v)}]], ולא בגובה [[${it.c}]]`; },
  root: (it, f) => { const v = paraAt(f, it.root); return v[0] ? `${MINE}, כאשר [[x = ${it.root}]] יוצא [[y = ${frac(v)}]], ולא [[y = 0]]` : null; },
  top: (it, f) => (f.k === it.k ? null : `${MINE} הקודקוד בגובה [[${f.k}]], ולא בגובה [[${it.k}]]`),
};
/** open: the findings the student opened, in order */
export function check(it, open, f) {
  if (!open.length) return { empty: true, note: TEXT.none };
  const msg = open.map((k) => BREAKS[k](it, f)).find(Boolean);
  if (msg) return badLine(msg);
  return f.h === it.h && f.k === it.k && f.a === it.a ? { ok: true } : { empty: true, note: TEXT.more };
}
export const eq = (it) => `y = ${fq(it.a, it.b, it.c)}`;
export function solved(it, n, shown) {
  const its = `הנוסחה שלה היא [[${eq(it)}]]`;
  if (shown) return its;
  if (n < 3) return `${its}, ומצאתם אותה בניחוש מוצלח: ל${n === 1 ? 'ממצא אחד' : 'שני ממצאים'} מתאימות עוד פרבולות`;
  return n === 3 ? `${its}, ומצאתם אותה עם [[3]] ממצאים בלבד` : `${its}, וחשפתם [[${n}]] ממצאים. אפשר גם עם [[3]]`;
}
export const step = (it, open) => ({
  label: TEXT.label, ask: TEXT.ask, look: 'mini', still: it.still, win: it.win, parabola: true, answer: it.answer,
  check: (pts, f) => check(it, open, f), after: () => [axisLine(it.h), curve(it, it.win, 'ok')], solved: (pts, shown) => solved(it, open.length, shown),
});
