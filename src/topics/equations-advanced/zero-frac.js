/* "מתי יוצא אפס?" (qtypes ea-4-3-a), chapter "4 — לינארית עם מכנה", unit "נעלם במכנה"; UI ./ZeroFrac.jsx.
   {numerator|x - q} = 0, q ∈ ±1..9. Step 1 which x makes the denominator 0, step 2 one solution / the numerator is never 0 /
   both are 0 together, step 3 (LIN only) the solution.
   Kinds (bag LIN 3 : CONST 2 : SAME 2):
     LIN   numerator kx − kr (k = 1 in 2/3, else 2, 3; r ∈ −9..9, r ≠ q; r = −q in 1/4, so it looks like SAME) → x = r;
     CONST ±1..9 → no solution;   SAME k(x − q) opened (k = 1 in half, else 2, 3) → no solution.
   His three cards ({x − 3|x + 1}, {5|x − 2}, {x − 2|x − 2}) are dealt once each among the first 8.
   Shortcuts (test): blind "one solution" 43%; "no x above" = CONST is the rule itself.
   Pure logic. Tests: node --test src/topics/equations-advanced/zero-frac.test.mjs */
import { num, poly } from '../new/core.js';
import { nz, pick, bag, deckOf, withFixed, oneX, subMsg, lin } from './more-kit.js';

export const TEXT = {
  title: 'מתי יוצא אפס?', head: 'פתרו את המשוואה',
  label1: '1. מתי המכנה מתאפס?', label2: '2. מה התשובה?', label3: '3. הפתרון',
  ask2: 'בודקים מתי המונה מתאפס. מה נכון?',
};
export const KINDS = ['LIN', 'CONST', 'SAME'];
export const WEIGHTS = [3, 2, 2];

/** n = [coefficient of x, number] of the numerator */
function build(kind, q, n, key) {
  const [k, m] = n, top = k ? poly([k, m]) : num(m);
  return { key, kind, q, k, m, r: kind === 'LIN' ? -m / k : null, top, den: lin(-q), eq: `{${top}|${lin(-q)}} = 0`, sig: `${k}|${m}|${q}` };
}
export function make(r = Math.random, kind = 'LIN', key = 'f1') {
  const q = nz(r, -9, 9);
  if (kind === 'CONST') return build(kind, q, [0, nz(r, -9, 9)], key);
  if (kind === 'SAME') { const k = r() < 0.5 ? 1 : pick(r, [2, 3]); return build(kind, q, [k, -k * q], key); }
  const k = r() < 2 / 3 ? 1 : pick(r, [2, 3]);
  let x = -q;
  if (r() >= 0.25) do { x = Math.floor(r() * 19) - 9; } while (x === q || x === -q);
  return build(kind, q, [k, x === 0 ? 0 : -k * x], key); // x = 0: "2x" alone, never "2x - 0"
}
export const FIXED = [
  (key) => build('LIN', -1, [1, -3], key),
  (key) => build('CONST', 2, [0, 5], key),
  (key) => build('SAME', 2, [1, -2], key),
];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, KINDS, WEIGHTS), make, 'f'), FIXED); }

/* step 1 */
export const check1 = (it, vals) => oneX(it.q, vals, (v) => subMsg(v, v - it.q, 0, 'המכנה'));
export const solved1 = (it) => `המכנה [[${it.den}]] מתאפס ב-[[x = ${num(it.q)}]]`;
/* step 2 */
export const OPTS2 = [
  { key: 'LIN', text: 'יש פתרון אחד' },
  { key: 'CONST', text: 'אין פתרון: המונה אף פעם לא [[0]]' },
  { key: 'SAME', text: 'אין פתרון: המונה והמכנה מתאפסים יחד' },
];
export function reason2(it) {
  if (it.kind === 'LIN') return 'יש [[x]] שמאפס את המונה בלי לאפס את המכנה';
  if (it.kind === 'CONST') return `המונה הוא תמיד [[${it.top}]], ולכן השבר אף פעם לא [[0]]`;
  return `המונה מתאפס רק ב-[[x = ${num(it.q)}]], וגם המכנה שם [[0]]`;
}
/* step 3 (LIN) */
export const check3 = (it, vals) => oneX(it.r, vals, (v) => (v === it.q
  ? `[[x = ${num(v)}]] מאפס את המכנה, והשבר לא מוגדר`
  : subMsg(v, it.k * v + it.m, 0, 'המונה')));
export const solved3 = (it) => `[[x = ${num(it.r)}]]`;
export function lesson(it) {
  const rule = 'שבר שווה [[0]] רק כשהמונה מתאפס והמכנה לא';
  if (it.kind === 'LIN') return `${rule}, וכאן זה קורה ב-[[x = ${num(it.r)}]]`;
  if (it.kind === 'CONST') return `${rule}. כאן המונה הוא תמיד [[${it.top}]], ולכן אין פתרון`;
  return `${rule}. כאן שניהם מתאפסים יחד, ב-[[x = ${num(it.q)}]], ולכן אין פתרון`;
}
