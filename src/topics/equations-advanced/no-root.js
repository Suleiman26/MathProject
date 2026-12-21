/* "לפעמים אין" (qtypes ea-5-1-a), chapter "5 — ריבועית עם מכנה", unit "מכנה x"; UI ./NoRoot.jsx.
   x + {a|x} = b → x^2 − bx + a = 0. Step 1 the quadratic (Slots), step 2 what comes out under the root (b² − 4a, the word
   "דיסקרימיננטה" is not used: it is not a word of this topic), step 3 how many solutions, step 4 (not NONE) the solutions.
   Kinds (bag NONE 3 : TWO 2 : ONE 1):
     NONE a 1..12, b ±1..6, b² < 4a (100 cards);   ONE a = r², b = 2r, r ±2..6;
     TWO  roots ±1..8, r1 + r2 ≠ 0, |a| ≤ 40, half of them with a > 0 (else "a > 0 → none").
   His own card x + {4|x} = 1 is dealt once among the first 8. Shortcuts (test): blind "אין פתרון" 50%; "a < 0 → two" is
   the maths itself. Pure logic. Tests: node --test src/topics/equations-advanced/no-root.test.mjs */
import { num, poly } from '../new/core.js';
import { nz, ri, bag, deckOf, withFixed, fracTerm, slotBoxes, oneX, rootBoxes, valAt, MOVE_SIGN, quadMsg } from './more-kit.js';

export const TEXT = {
  title: 'לפעמים אין', head: 'פתרו את המשוואה',
  label1: '1. המשוואה הריבועית', line1: 'כופלים ב-[[x]] ומעבירים הכול לאגף שמאל:',
  label2: '2. מתחת לשורש', ask2: 'מה יוצא מתחת לשורש בנוסחת השורשים?', hint2: 'מתחת לשורש כתוב [[b^2 - 4ac]]',
  label3: '3. כמה פתרונות?', ask3: 'כמה פתרונות יש למשוואה?', label4: '4. פותרים',
  coefX: 'המקדם של [[x]] בא מאגף ימין', num: 'גם השבר נכפל ב-[[x]], והמכנה מצטמצם', sign: 'הסימן שלפני השבר נשאר',
};
export const KINDS = ['NONE', 'TWO', 'ONE'];
export const WEIGHTS = [3, 2, 1];

function build(a, b, key) {
  const D = b * b - 4 * a, q = Math.sqrt(Math.max(D, 0));
  return {
    key, kind: D < 0 ? 'NONE' : D === 0 ? 'ONE' : 'TWO', a, b, A: -b, B: a, D, sig: `${a}|${b}`,
    roots: D < 0 ? [] : D === 0 ? [b / 2] : [(b - q) / 2, (b + q) / 2],
    eq: `x ${fracTerm(a, 'x')} = ${num(b)}`, quad: poly([1, -b, a]),
  };
}
export function make(r = Math.random, kind = 'NONE', key = 'n1') {
  for (let t = 0; t < 900; t++) {
    if (kind === 'NONE') { const a = ri(r, 1, 12), b = nz(r, -6, 6); if (b * b < 4 * a) return build(a, b, key); continue; }
    if (kind === 'ONE') { const q = nz(r, -6, 6, [1, -1]); return build(q * q, 2 * q, key); }
    const pos = r() < 0.5, u = nz(r, -8, 8), v = nz(r, -8, 8, [u, -u]);
    if ((u * v > 0) !== pos) { for (let k = 0; k < 60; k++) { const w = nz(r, -8, 8, [u, -u]); if ((u * w > 0) === pos && Math.abs(u * w) <= 40) return build(u * w, u + w, key); } continue; }
    if (Math.abs(u * v) <= 40) return build(u * v, u + v, key);
  }
  return FIXED[0](key);
}
export const FIXED = [(key) => build(4, 1, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, KINDS, WEIGHTS), make, 'n'), FIXED); }

/* step 1: x^2 + אx + ב = 0 */
export const PARTS1 = ['x^2 + ', 'א', 'x + ', 'ב', ' = 0'];
export function msgs1(it, [va, vb]) {
  const out = [];
  if (va !== it.A) out.push(va === it.b ? MOVE_SIGN : TEXT.coefX);
  if (vb !== it.B) out.push(vb === -it.a ? TEXT.sign : TEXT.num);
  return out;
}
export const check1 = (it, vals) => slotBoxes([it.A, it.B], vals, (vs) => msgs1(it, vs));
export const solved1 = (it) => `[[${it.quad} = 0]]`;
/* step 2: b² − 4ac (here a = 1, b = −b, c = a) */
export function msg2(it, v) {
  const bb = it.b * it.b;
  if (it.a > 0 && v === bb + 4 * it.a) return 'מחסרים את [[4ac]], לא מוסיפים';
  if (it.a < 0 && v === bb + 4 * it.a) return 'כאן [[c]] שלילי, ולכן מחסרים מספר שלילי';
  if (it.b > 0 && v === -bb - 4 * it.a) return 'הריבוע של מספר שלילי הוא חיובי'; // only when the x coefficient is negative
  return `כאן [[a = 1]] וגם [[b = ${num(it.A)}]] וגם [[c = ${num(it.B)}]]`;
}
export const check2 = (it, vals) => oneX(it.D, vals, (v) => msg2(it, v), 'מספר');
export const solved2 = (it) => `מתחת לשורש יוצא [[${num(it.D)}]]`;
/* step 3 */
export const OPTS3 = [{ key: 'NONE', text: 'אין פתרון' }, { key: 'ONE', text: 'פתרון אחד' }, { key: 'TWO', text: 'שני פתרונות' }];
export function reason3(it) {
  if (it.kind === 'NONE') return `מתחת לשורש יוצא [[${num(it.D)}]], מספר שלילי, ואין לו שורש. לכן אין פתרון`;
  if (it.kind === 'ONE') return 'מתחת לשורש יוצא [[0]], ולכן יש פתרון אחד';
  return `מתחת לשורש יוצא [[${num(it.D)}]], מספר חיובי, ולכן יש שני פתרונות`;
}
/* step 4 (ONE, TWO) */
export const Q = (it, x) => valAt([1, it.A, it.B], x);
export const rows4 = (it) => it.roots.map(() => ({ name: 'x =' }));
export const check4 = (it, vals) => (it.kind === 'ONE'
  ? oneX(it.roots[0], vals, (v) => (Number.isInteger(v) ? quadMsg(v, Q(it, v)) : 'מחפשים מספר שלם'))
  : rootBoxes(it.roots, vals, (x) => Q(it, x), 0, ['פתרון הראשון', 'פתרון השני'], (i, v) => quadMsg(v, Q(it, v))));
export const solved4 = (it) => it.roots.map((v) => `[[x = ${num(v)}]]`).join(' או ');
export function lesson(it) {
  const head = `מתחת לשורש יוצא [[${num(it.D)}]]`;
  if (it.kind === 'NONE') return `${head}, ולמספר שלילי אין שורש, ולכן למשוואה אין פתרון`;
  return `${head}, ולכן יש ${it.kind === 'ONE' ? 'פתרון אחד' : 'שני פתרונות'}: ${solved4(it)}`;
}
