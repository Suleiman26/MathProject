/* "סוגריים בריבוע" (qtypes qs-3-1-b), chapter "3. בידוד x²"; UI ./SquareBracket.jsx.
   The square of a whole bracket equals a number, solved without opening it: step 1 the two values of the bracket,
   step 2 the two solutions. p ∈ ±1..9 (the bracket is x − p), t ∈ 2..9. Kinds (bag):
     PLAIN 2  (x - 1)^2 = 16      MOVE 1  (x + 3)^2 - 25 = 0      COEF 1  2(x - 4)^2 = 18  (k ∈ 2..5, k·t² ≤ 100)
   Roots p ± t. Cards with 2t = |p| are redrawn (there one box of step 2 would be a copy of step 1).
   Sulaiman's own card (x - 1)^2 = 16 is dealt once among the first 8.
   Shortcuts: none blind; "copy step 1 into step 2" is never right (p ≠ 0, 2t ≠ |p|).
   COEF messages (Fable 2026-12-21): the shown number is not the square of the bracket, so the last message is always
   the card's own left side. Pure logic, no React. Tests: square-bracket.test.mjs */
import { num, bag, deckOf, withFixed, ri, pm, noStop, pairBoxes, roots, slip, fac, isFar, FAR, TWICE, WHOLE, NAMES2, X2 } from './qs-kit.js';

export const TEXT = {
  title: 'סוגריים בריבוע', head: 'פתרו בלי לפתוח סוגריים',
  label1: '1. מה שווה הסוגריים?', label2: '2. הפתרונות',
};
function build(kind, p, t, k, key) {
  const inner = fac(-p).slice(1, -1), br = `${fac(-p)}^2`, sq = t * t;
  const eq = kind === 'MOVE' ? `${br} - ${sq} = 0` : kind === 'COEF' ? `${k}${br} = ${k * sq}` : `${br} = ${sq}`;
  return { key, kind, p, t, k: kind === 'COEF' ? k : 1, inner, eq, want: kind === 'MOVE' ? 0 : (kind === 'COEF' ? k : 1) * sq, roots: [p + t, p - t], sig: eq };
}
export function make(r = Math.random, kind = 'PLAIN', key = 'q1') {
  for (let n = 0; n < 400; n++) {
    const p = pm(r, 1, 9), t = ri(r, 2, 9), k = ri(r, 2, 5);
    if (2 * t === Math.abs(p) || (kind === 'COEF' && k * t * t > 100)) continue;
    return build(kind, p, t, k, key);
  }
  return build('PLAIN', 1, 4, 1, key);
}
export const FIXED = [(key) => build('PLAIN', 1, 4, 1, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, ['PLAIN', 'MOVE', 'COEF'], [2, 1, 1]), make, 'q'), FIXED); }

/** the card's own left side when the bracket equals v */
export const leftOf = (it, v) => it.k * v * v - (it.kind === 'MOVE' ? it.t * it.t : 0);
export const intro1 = (it) => `כתבו את שני הערכים של [[${it.inner}]]`;
export const rows1 = (it) => { const name = `${it.inner.replace('-', '−')} =`; return [{ name }, { name }]; };
export function msg1(it, v, nums) {
  const { t, k, kind } = it, sq = t * t;
  if (Math.abs(v) === t && nums.filter((x) => x === v).length > 1) return TWICE;
  if (!Number.isInteger(v)) return WHOLE;
  if (isFar(v)) return FAR;
  const own = `כשהסוגריים שווים [[${num(v)}]], אגף שמאל שווה [[${num(leftOf(it, v))}]], לא [[${it.want}]]`;
  const divide = `קודם מחלקים את שני האגפים ב-[[${k}]]`;
  return slip([
    [sq, 'זה הריבוע של הסוגריים, לא הסוגריים'],
    ...(kind === 'COEF' ? [[k * sq, divide], ...(v * v === k * sq ? [[v, divide]] : [])] : []),
  ], v, own);
}
export const check1 = (it, vals) => noStop(pairBoxes([it.t, -it.t], vals, (i, v, nums) => msg1(it, v, nums), ['ערך הראשון', 'ערך השני']));
export const solved1 = (it) => `[[${it.inner} = ${it.t}]] או [[${it.inner} = -${it.t}]]`;

export const rows2 = X2;
export const valueAt = (it, x) => leftOf(it, x - it.p);
export const check2 = (it, vals) => roots(it.roots, vals, (x) => valueAt(it, x), it.want,
  (i, v) => (Math.abs(v) === it.t && !it.roots.includes(v) ? `זה הערך של [[${it.inner}]], לא של [[x]]` : null));
export const solved2 = (it) => `[[x = ${num(it.roots[0])}]] או [[x = ${num(it.roots[1])}]]`;
export const lesson = (it) => `[[${it.t}^2 = ${it.t * it.t}]] וגם [[(-${it.t})^2 = ${it.t * it.t}]], ולכן לסוגריים יש שני ערכים, ולמשוואה שני פתרונות`;
