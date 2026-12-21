/* "מהסיכום לפונקציה" (qtypes pp-11-1-b), chapter "11. חקירה מלאה" (plan-parabola-practice-5.md + Fable review 1221-b).
   Given: the vertex (h, k) and the two roots h ± d. h ∈ ±{1…4}, d 1…3, |a| 1 (25%) / 2 / 3, k = −ad^2 with |k| ≤ 18,
   b = −2ah, c = a(h^2 − d^2) ≠ 0 (so no root is 0), |c| ≤ 30.
   Step 1: a, from a(x − x₁)(x − x₂) (the card writes the brackets out) and the vertex. Step 2: b and c.
   Fixed card (Sulaiman's example): (1, −8), −1 and 3 → y = 2x^2 − 4x − 6. Pure logic, no React.
   Tests: ./from-summary.test.mjs */
import { fq, pt, ltr, pick, deckOf, readRows } from './pp-kit.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { same } from '../../statistics/num-check.js';
import { num, factor } from '../../new/core.js';

export const TEXT = {
  title: 'מהסיכום לפונקציה', label1: `המקדם ${ltr('a')}`, label2: `המקדמים ${ltr('b')} ו-${ltr('c')}`,
  head: 'חקרו פונקציה ריבועית, ונשאר רק הסיכום:',
  lesson: 'השורשים נותנים את הסוגריים, הקודקוד נותן את [[a]], ואחרי שפותחים את הסוגריים מקבלים את [[b]] ואת [[c]]',
};
const card = (key, a, h, d) => ({
  key, a, h, d, k: -a * d * d, roots: [h - d, h + d], b: -2 * a * h, c: a * (h * h - d * d), sig: `${a}|${h}|${d}`,
});
const fits = (it) => it.c !== 0 && Math.abs(it.c) <= 30 && Math.abs(it.k) <= 18;
/** every card, by |a| */
export const POOL = Object.fromEntries([1, 2, 3].map((m) => [m, [m, -m].flatMap((a) => [-4, -3, -2, -1, 1, 2, 3, 4]
  .flatMap((h) => [1, 2, 3].map((d) => card('p', a, h, d)))).filter(fits)]));
export function make(r = Math.random, key = 's1') {
  const u = r();
  return { ...pick(r, POOL[u < 0.25 ? 1 : u < 0.65 ? 2 : 3]), key };
}
export const FIXED = [(key) => card(key, 2, 1, 2)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 's'), FIXED);

export const vertex = (it) => `[[${pt(it.h, it.k)}]]`;
export const rootsText = (it) => `[[${num(it.roots[0])}]] וגם [[${num(it.roots[1])}]]`;
export const brackets = (it) => it.roots.map((x) => factor(-x)).join('');
export const tmpl = (it) => `y = ${fq(it.a, 0, 0)} + bx + c`;

export const rows1 = [{ name: ltr('a =') }];
export const ask1 = (it) => `הציבו את הקודקוד בפונקציה [[a${brackets(it)}]], שמתאימה לשורשים. מהו [[a]]?`;
export function msg1(it, t) {
  if (same(t, 0)) return 'אם [[a = 0]] אין פרבולה';
  if (same(t, -it.a)) return `הקודקוד ${it.k < 0 ? 'מתחת לציר' : 'מעל ציר'} [[x]] ויש שורשים, אז לאן הפרבולה פתוחה?`;
  const v = num(-t * it.d * it.d);
  if (v === num(it.k)) return 'כאן [[a]] הוא מספר שלם';
  return `עם [[a = ${num(t)}]] הגובה בקודקוד יוצא [[${v}]], ולא [[${num(it.k)}]]`;
}
export function check1(it, vals) {
  const rd = readRows(vals, [ltr('a')]);
  if (!rd.nums) return rd;
  return same(rd.nums[0], it.a) ? { ok: [true], msgs: [] } : { ok: [false], msgs: [msg1(it, rd.nums[0])] };
}
export const solved1 = (it) => `[[a = ${num(it.a)}]]: הפונקציה היא [[${it.a === 1 ? '' : it.a === -1 ? '-' : num(it.a)}${brackets(it)}]]`;

export const rows2 = [{ name: ltr('b =') }, { name: ltr('c =') }];
export const ask2 = (it) => `פתחו את הסוגריים: מהם [[b]] ו-[[c]] בצורה [[${tmpl(it)}]]?`;
/** the typed b, c fail at a root: the substitution (one root always shows it, no root is 0) */
export function rootLine(it, b, c) {
  for (const x of it.roots) {
    const v = num(it.a * x * x + b * x + c);
    if (v !== '0') return `עם המספרים שכתבתם, בהצבה של [[x = ${num(x)}]] מקבלים [[${v}]] ולא [[0]]`;
  }
  return 'כאן [[b]] ו-[[c]] הם מספרים שלמים';
}
export function check2(it, vals) {
  const rd = readRows(vals, [ltr('b'), ltr('c')]);
  if (!rd.nums) return rd;
  const [b, c] = rd.nums;
  const ok = [same(b, it.b), same(c, it.c)];
  const times = Math.abs(it.a) !== 1;
  const msgs = [];
  const add = (m) => { if (!msgs.includes(m)) msgs.push(m); };
  const mult = (v) => `[[${num(v)}]] הוא המספר לפני הכפל ב-[[a]]: כפלו גם אותו ב-[[${it.a < 0 ? `(${num(it.a)})` : num(it.a)}]]`;
  if (!ok[0]) {
    if (times && same(b, it.b / it.a)) add(mult(b));
    else if (same(b, -it.b)) add('בדקו את הסימן של [[b]]: הציר הוא [[x = {-b|2a}]]');
    else add(rootLine(it, b, c));
  }
  if (!ok[1]) add(times && same(c, it.c / it.a) ? mult(c) : rootLine(it, b, c));
  return { ok, msgs };
}
export const solved2 = (it) => `הפונקציה: [[y = ${fq(it.a, it.b, it.c)}]]`;
