/* "גורם משותף שלילי" (qtypes ea-2-1-a), chapter "2 — פירוק לגורמים", group "הוצאת גורם משותף". The first term is
   negative: (−gp)x² + (−gq)x = −gx(px + q), or (−gp)x + (−gq) = −g(px + q); g ∈ 2..9 (g = 1 in 1 card of 10),
   p ∈ 1..7, q ∈ ±1..9, gcd(p, q) = 1, so −g is the ONLY greatest negative common number. Step 1 (num): the number א.
   Step 2 (num): ב and ג in (בx + ג), typed with their signs (the chapter's rule: a minus is typed with its number).
   Pure logic, no React. UI: ./NegFactor.jsx. Tests: node --test src/topics/equations-advanced/neg-factor.test.mjs */
import { sum, num, term } from '../new/core.js';
import { ri, nz, gcd, bag, deckOf } from './more-kit.js';
import { checkBoxes, readNum } from '../statistics/num-check.js';

export const TEXT = { title: 'גורם משותף שלילי', label1: '1. הגורם המשותף', label2: '2. מה נשאר בסוגריים' };
export const HINT = 'כאן כותבים את הסימן בתוך התיבה: מספר שלילי עם מינוס, למשל [[-4]]';

export function make(r = Math.random, withX = true, key = 'n1') {
  let g, p, q;
  do { g = r() < 0.1 ? 1 : ri(r, 2, 9); p = ri(r, 1, 7); q = nz(r, -9, 9); } while (gcd(p, q) !== 1);
  const E = [-g * p, -g * q];
  const expr = withX ? sum([[E[0], 'x^2'], [E[1], 'x']]) : sum([[E[0], 'x'], [E[1], '']]);
  const G = withX ? term(-g, 'x') : (g === 1 ? '-' : num(-g));        // the factor as written before "(": "-2x", "-x", "-2", "-"
  const Gd = withX ? term(-g, 'x') : num(-g);                           // the factor alone: "-2x", "-x", "-2", "-1"
  const inner = sum([[p, 'x'], [q, '']]);
  return { key, g, p, q, withX, E, expr, G, Gd, inner, k: -g, sig: `${g}|${p}|${q}|${withX}` };
}
export function makeDeck(r = Math.random) { return deckOf(r, bag(r, [true, false], [2, 2]), make, 'n'); }

export const head = (it) => `הוציאו את הגורם המשותף הגדול ביותר, עם מינוס, כך שהאיבר הראשון בסוגריים יהיה חיובי: [[${it.expr}]]`;
export const terms = (it) => (it.withX ? [term(it.E[0], 'x^2'), term(it.E[1], 'x')] : [term(it.E[0], 'x'), num(it.E[1])]);
export const result = (it) => `${it.expr} = ${it.G}(${it.inner})`;

/* step 1: the number א */
export const rows1 = [{ name: 'א' }];
export function msg1(it, v) {
  const [A, B] = [Math.abs(it.E[0]), Math.abs(it.E[1])];
  if (!Number.isInteger(v) || v === 0) return 'כתבו מספר שלם שלילי';
  if (v > 0 && it.g % v === 0) return 'הגורם צריך להיות שלילי, כדי שהאיבר הראשון בסוגריים יהיה חיובי';
  if (v < 0 && it.g % -v === 0) return `בסוגריים עוד יישאר גורם משותף. חפשו את המספר הגדול ביותר שמחלק את [[${A}]] ואת [[${B}]]`;
  const bad = A % Math.abs(v) !== 0 ? it.E[0] : it.E[1];
  return `[[${num(v)}]] לא מחלק את [[${num(bad)}]] בלי שארית`;
}
export const check1 = (it, vals) => checkBoxes([it.k], vals, (i, v) => msg1(it, v), ['גורם']);
export const solved1 = (it) => `הגורם המשותף: [[${it.Gd}]]`;

/* step 2: ב and ג */
export const rows2 = [{ name: 'ב' }, { name: 'ג' }];
const dv = (it) => `(${it.Gd})`;
export function msg2(it, i, v) {
  const [t0, t1] = terms(it);
  if (i === 0) {
    if (v === -it.p) return `מינוס חלקי מינוס הוא פלוס: [[${t0} : ${dv(it)}]]`;
    return `חלקו את [[${t0}]] ב-[[${dv(it)}]]`;
  }
  if (v === -it.q) return 'כשמוציאים גורם שלילי, הסימן של כל איבר בסוגריים מתהפך';
  return `כפלו בחזרה: [[${it.Gd}]] כפול המספר צריך לתת [[${t1}]]`;
}
const plus = (vals) => vals.map((v) => String(v ?? '').trim().replace(/^\+/, '')); // "+5" = 5 (the sign is typed in the box)
export const check2 = (it, vals) => checkBoxes([it.p, it.q], plus(vals), (i, v) => msg2(it, i, v), ['מקדם של x', 'מספר']);
export const lesson = (it) => `הוצאת מינוס הופכת את הסימן של כל איבר בסוגריים: [[${result(it)}]]`;
export { readNum };
