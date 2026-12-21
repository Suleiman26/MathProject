/* "כמה פתרונות?" (qtypes qs-4-1-b), chapter "4. נוסחת השורשים"; UI ./HowMany.jsx.
   ax^2 + bx + c = 0: step 1 type Δ, step 2 choose how many solutions. Nothing is solved.
   a ∈ {1, 2, 3, −1} (ONE also 4), b, c ∈ ±1..9. Kinds (bag): NONE 3 : ONE 2 : TWO 3. In TWO, two of every three have
   a·c > 0 (else "c negative → two" would always win), and most Δ are not squares.
   Sulaiman's own card 3x^2 - 4x + 2 = 0 is dealt once among the first 8.
   Shortcuts: step 2 blind 3/8; the sign of Δ 100% = the rule itself; "a and c with different signs → two, else none":
   printed by the test. Pure logic, no React. Tests: how-many.test.mjs */
import { num, poly, par, bag, deckOf, withFixed, pick, nz, plus, noStop, checkBoxes, readNum, slip, COUNT_OPTS } from './qs-kit.js';

export const TEXT = {
  title: 'כמה פתרונות?', head: 'קובעים כמה פתרונות יש, בלי לפתור',
  label1: '1. הדיסקרימיננטה', rule: 'הנוסחה: [[Δ = b^2 - 4ac]]', label2: '2. כמה פתרונות?',
  ask2: 'לפי [[Δ]], כמה פתרונות יש למשוואה?',
};
export const OPTS2 = COUNT_OPTS;

function build(a, b, c, key) {
  const D = b * b - 4 * a * c, count = D < 0 ? 0 : D === 0 ? 1 : 2;
  return { key, a, b, c, D, count, eq: `${poly([a, b, c])} = 0`, sig: `${a}|${b}|${c}` };
}
const square = (n) => n >= 0 && Number.isInteger(Math.sqrt(n));
export function make(r = Math.random, kind = 'NONE', key = 'h1') {
  for (let t = 0; t < 4000; t++) {
    const a = pick(r, kind === 'ONE' ? [1, 2, 3, -1, 4] : [1, 2, 3, -1]), b = nz(r, -9, 9), c = nz(r, -9, 9);
    const it = build(a, b, c, key);
    if (kind === 'NONE' && it.count === 0) return it;
    if (kind === 'ONE' && it.count === 1) return it;
    if (kind !== 'NONE' && kind !== 'ONE' && it.count === 2 && (kind === 'TWO+' ? a * c > 0 : a * c < 0) && (!square(it.D) || r() < 0.2)) return it;
  }
  return build(3, -4, 2, key);
}
export const FIXED = [(key) => build(3, -4, 2, key)];
export function makeDeck(r = Math.random) {
  const kind = bag(r, ['NONE', 'ONE', 'TWO'], [3, 2, 3]), two = bag(r, ['TWO+', 'TWO-'], [2, 1]);
  return withFixed(r, deckOf(r, () => { const k = kind(); return k === 'TWO' ? two() : k; }, make, 'h'), FIXED);
}

export const rows1 = [{ name: 'Δ =' }];
/** the known slips of Δ and the text of each (also used by qs-4-1-a, ./full-formula.js) */
export function slips1({ a, b, c }) {
  const bb = b * b, f = 4 * a * c;
  return [
    [bb + f, f > 0 ? 'שימו לב לסימן של [[4ac]]: מחסרים אותו' : 'כאן [[4ac]] שלילי, ולכן מחסרים מספר שלילי'],
    ...(b < 0 ? [[-bb - f, '[[b^2]] חיובי גם כאשר [[b]] שלילי']] : []),
    [bb - a * c, 'חסר הכפל ב-[[4]]'],
    ...(a !== 1 ? [[bb - 4 * c, 'כופלים גם ב-[[a]], המקדם של [[x^2]]']] : []),
    [2 * b - f, '[[b^2]] הוא [[b]] כפול עצמו'],
  ];
}
export const abc = ({ a, b, c }) => `כאן [[a = ${num(a)}]] ו-[[b = ${num(b)}]] ו-[[c = ${num(c)}]]`;
export const msg1 = (it, v) => slip(slips1(it), v, abc(it));
export function check1(it, vals) {
  const vs = plus(vals), res = checkBoxes([it.D], vs, () => '', ['דיסקרימיננטה']);
  if (!res.ok || res.ok[0]) return noStop(res);
  return { ok: res.ok, msgs: [msg1(it, readNum(vs[0]))] };
}
export const solved1 = (it) => `[[Δ = ${num(it.b * it.b)} - ${par(4 * it.a * it.c)} = ${num(it.D)}]]`;

export function why2(it) {
  if (it.count === 0) return '[[Δ]] שלילי, ואי אפשר להוציא שורש ממספר שלילי';
  if (it.count === 1) return '[[Δ]] שווה [[0]], ולכן [[±]] לא משנה דבר';
  return '[[Δ]] חיובי, ולכן מחשבים פעם עם [[+]] ופעם עם [[-]]';
}
export const lesson = (it) => (it.count === 0 ? `[[Δ = ${num(it.D)}]], מספר שלילי, ולכן אין פתרון`
  : it.count === 1 ? '[[Δ = 0]], ולכן יש פתרון אחד'
    : `[[Δ = ${num(it.D)}]], מספר חיובי, ולכן יש שני פתרונות`);
