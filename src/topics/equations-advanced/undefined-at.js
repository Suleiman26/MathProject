/* "מתי השבר לא מוגדר?" (qtypes ea-3-1-c), chapter "3 — שברים אלגבריים", unit "תרגול"; UI ./UndefinedAt.jsx.
   A fraction {x + a | D}: step 1 how many x make it undefined (choice: none / one / two), step 2 those values
   (order-free boxes "x ="; no step 2 when there are none).
   Denominator kinds (bag L 3 : L2 2 : PS 3 : D 4 : T 3 : CF 2 : P 1 : S 3, total 21):
     L  x − r (r ∈ ±1..9) → r           L2 kx − kr (k ∈ 2..5) → r        PS x² − 2rx + r² (r ∈ ±1..6) → r
     D  x² − b² (b ∈ 2..9) → ±b          T  x² + sx + c = (x − r1)(x − r2), r1, r2 ∈ ±1..7, r1 ≠ ±r2 → r1, r2
     CF x² − kx (k ∈ ±1..9) → 0, k       P  printed (x − r1)(x − r2), r1 ≠ r2 → r1, r2
     S  x² + c (c ∈ 1..20, half of them 1, 4, 9, 16) → none
   Numerator x + a (a ∈ ±1..9): −a is not a root, except SHARED (20% of D and T cards): the numerator is one factor of
   the denominator ({x - 3|x^2 - 9}: still undefined at 3 AND −3). Answers: none 3/21, one 8/21, two 10/21.
   Shortcuts (test): "x² in the denominator → two" 60% (PS and S break it); "no x² → one" is the rule itself (first
   degree; only the printed product P breaks it); blind "two" 48%. Sulaiman's own card {x + 2|x^2 - 9} is dealt once
   among the first 8. Pure logic, no React. Tests: node --test src/topics/equations-advanced/undefined-at.test.mjs */
import { num, poly, sum, factor } from '../new/core.js';
import { ri, nz, pick, bag, deckOf, withFixed, pairBoxes, noStop, valAt, mulPoly } from './more-kit.js';

export const TEXT = {
  title: 'מתי השבר לא מוגדר?', label1: '1. כמה ערכים?', ask1: 'בכמה ערכים של [[x]] השבר לא מוגדר?', label2: '2. הערכים',
};
export const OPTS = [{ key: 0, text: 'אין כאלה' }, { key: 1, text: 'ערך אחד' }, { key: 2, text: 'שני ערכים' }];
export const KINDS = ['L', 'L2', 'PS', 'D', 'T', 'CF', 'P', 'S'];
export const WEIGHTS = [3, 2, 3, 4, 3, 2, 1, 3];
export const SHARED = 0.2;

function build(kind, o, key) {
  const it = { key, kind, ...o };
  it.roots = [...new Set(o.roots)].sort((a, b) => a - b);
  it.count = it.roots.length;
  it.num = sum([[1, 'x'], [o.a, '']]);
  it.frac = `{${it.num}|${o.den}}`;
  it.sig = `${kind}|${o.den}|${o.a}`;
  return it;
}
function draw(r, kind) {
  let den, coefs = null, roots, factored = null;
  if (kind === 'L') { const q = nz(r, -9, 9); coefs = [1, -q]; roots = [q]; }
  if (kind === 'L2') { const k = ri(r, 2, 5), q = nz(r, -9, 9); coefs = [k, -k * q]; roots = [q]; factored = `${k}${factor(-q)}`; }
  if (kind === 'PS') { const q = nz(r, -6, 6); coefs = [1, -2 * q, q * q]; roots = [q]; factored = `${factor(-q)}^2`; }
  if (kind === 'D') { const b = ri(r, 2, 9); coefs = [1, 0, -b * b]; roots = [b, -b]; factored = `(x - ${b})(x + ${b})`; }
  if (kind === 'T') {
    const r1 = nz(r, -7, 7), r2 = nz(r, -7, 7, [r1, -r1]);
    coefs = mulPoly([1, -r1], [1, -r2]); roots = [r1, r2]; factored = `${factor(-Math.min(r1, r2))}${factor(-Math.max(r1, r2))}`;
  }
  if (kind === 'CF') { const k = nz(r, -9, 9); coefs = [1, -k, 0]; roots = [0, k]; factored = `x${factor(-k)}`; }
  if (kind === 'P') { const r1 = nz(r, -7, 7), r2 = nz(r, -7, 7, [r1]); den = `${factor(-r1)}${factor(-r2)}`; roots = [r1, r2]; coefs = mulPoly([1, -r1], [1, -r2]); }
  if (kind === 'S') { const c = r() < 0.5 ? pick(r, [1, 4, 9, 16]) : ri(r, 1, 20); coefs = [1, 0, c]; roots = []; }
  if (!den) den = poly(coefs);
  // the numerator x + a
  let a;
  if ((kind === 'D' || kind === 'T') && r() < SHARED) a = -pick(r, roots);
  else a = nz(r, -9, 9, roots.map((v) => -v));
  return { den, coefs, roots, factored, a, shared: roots.includes(-a) };
}
export function make(r = Math.random, kind = 'D', key = 'u1') { return build(kind, draw(r, kind), key); }
export const FIXED = [(key) => build('D', { den: 'x^2 - 9', coefs: [1, 0, -9], roots: [3, -3], factored: '(x - 3)(x + 3)', a: 2, shared: false }, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, KINDS, WEIGHTS), make, 'u'), FIXED); }

export const D = (it, x) => valAt(it.coefs, x);
const sWhy = (it) => `[[x^2]] אף פעם לא שלילי, ולכן [[${it.den}]] תמיד לפחות [[${it.coefs[2]}]]`;
/* step 1 */
export const why1 = (it) => (it.count === 0 ? sWhy(it) : null);
export function wrong1(it, said) {
  if (it.count === 0) return sWhy(it);
  if (said === 0) return `יש [[x]] שבו המכנה [[${it.den}]] שווה [[0]]: חפשו אותו`;
  if (said === 1) {
    const base = it.kind === 'P' ? 'כל גורם מתאפס ב-[[x]] אחר' : 'פרקו את המכנה לגורמים: כל גורם מתאפס ב-[[x]] אחר';
    return it.shared ? `${base}. גם אם אפשר לצמצם, השבר לא מוגדר בכל [[x]] שמאפס את המכנה` : base;
  }
  if (it.kind === 'PS') return 'המכנה הוא ריבוע של ביטוי אחד: שני הגורמים שלו שווים';
  return `במכנה [[${it.den}]] אין [[x^2]]: הוא מתאפס בערך אחד בלבד`;
}
/* step 2 */
export const rows2 = (it) => it.roots.map(() => ({ name: 'x =' }));
const names2 = (it) => (it.count === 1 ? ['ערך'] : ['ערך הראשון', 'ערך השני']);
export function msg2(it, i, v, nums) {
  if (!Number.isInteger(v)) return 'הציבו ובדקו: המכנה צריך לצאת [[0]]';
  if (it.roots.includes(v) && nums.filter((x) => x === v).length > 1) return 'את אותו ערך כתבתם פעמיים';
  if (v === -it.a && D(it, v) !== 0) return `ב-[[x = ${num(v)}]] המונה שווה [[0]], וזה מותר: אסור רק שהמכנה יהיה [[0]]`;
  return `בהצבה של [[x = ${num(v)}]] המכנה שווה [[${num(D(it, v))}]], לא [[0]]`;
}
export const check2 = (it, vals) => noStop(pairBoxes(it.roots, vals, (i, v, nums) => msg2(it, i, v, nums), names2(it)));
export const solved2 = (it) => it.roots.map((v) => `[[x != ${num(v)}]]`).join(' וגם ');
export function lesson(it) {
  if (it.count === 0) return `[[${it.den}]] אף פעם לא [[0]], ולכן השבר מוגדר לכל [[x]]`;
  const not = it.roots.map((v) => `[[x != ${num(v)}]]`).join(' וגם ');
  if (it.kind === 'L') return `השבר לא מוגדר כשהמכנה [[0]]: [[${it.den} = 0]] כאשר [[x = ${num(it.roots[0])}]], ולכן ${not}`;
  if (it.kind === 'P') return `השבר לא מוגדר כשהמכנה [[0]]: כל גורם מתאפס פעם אחת, ולכן ${not}`;
  return `השבר לא מוגדר כשהמכנה [[0]]: [[${it.den} = ${it.factored}]], ולכן ${not}`;
}
