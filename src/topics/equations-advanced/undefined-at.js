/* "מתי השבר לא מוגדר?" (qtypes ea-3-1-c), chapter "3 — שברים אלגבריים", unit "תרגול"; UI ./UndefinedAt.jsx.
   A fraction {x + a | D}: step 1 how many x make it undefined (choice: none / one / two), step 2 those values
   (order-free boxes "x ="; no step 2 when there are none).
   Step 3, "שווים, חוץ ממקום אחד" (qtypes ea-3-1-e, approved 23.12.2026 as one more step here, not a type of its own): only on cards
   where a factor really cancels (it.hole): the value of the reduced form at the x where the fraction itself is undefined.
   Such cards: SHARED (the reduced form is {1|x - q}) and the kind Q, added for this step (without it one card in 15 had the step).
   Denominator kinds (bag L 3 : L2 2 : PS 3 : D 4 : T 3 : CF 2 : P 1 : S 3 : Q 4, total 25; the step comes in about 1 card of 5):
     L  x − r (r ∈ ±1..9) → r           L2 kx − kr (k ∈ 2..5) → r        PS x² − 2rx + r² (r ∈ ±1..6) → r
     D  x² − b² (b ∈ 2..9) → ±b          T  x² + sx + c = (x − r1)(x − r2), r1, r2 ∈ ±1..7, r1 ≠ ±r2 → r1, r2
     CF x² − kx (k ∈ ±1..9) → 0, k       P  printed (x − r1)(x − r2), r1 ≠ r2 → r1, r2
     S  x² + c (c ∈ 1..20, half of them 1, 4, 9, 16) → none
     Q  x − r under (x − r)(x − q) written out (half x² − r², half a trinomial; r, q ∈ ±1..7, q ≠ r) → r; reduced x − q
   Numerator x + a (a ∈ ±1..9): −a is not a root, except SHARED (20% of D and T cards): the numerator is one factor of
   the denominator ({x - 3|x^2 - 9}: still undefined at 3 AND −3). Answers: none 3/25, one 12/25, two 10/25.
   Shortcuts (test): "x² in the denominator → two" 60% (PS and S break it); "no x² → one" is the rule itself (first
   degree; only the printed product P breaks it); blind "one" 48%. Sulaiman's own card {x + 2|x^2 - 9} and the card of
   ea-3-1-e {x^2 - 9|x - 3} are dealt once each among the first 8. Pure logic, no React. Tests: node --test src/topics/equations-advanced/undefined-at.test.mjs */
import { num, poly, sum, factor } from '../new/core.js';
import { checkMixed } from '../statistics/num-check.js';
import { onceCheck } from '../statistics/once-check.js';
import { ri, nz, pick, bag, deckOf, withFixed, pairBoxes, noStop, valAt, mulPoly } from './more-kit.js';

export const TEXT = {
  title: 'מתי השבר לא מוגדר?', label1: '1. כמה ערכים?', ask1: 'בכמה ערכים של [[x]] השבר לא מוגדר?', label2: '2. הערכים',
  label3: '3. אחרי הצמצום', row3: 'הערך',
};
export const OPTS = [{ key: 0, text: 'אין כאלה' }, { key: 1, text: 'ערך אחד' }, { key: 2, text: 'שני ערכים' }];
export const KINDS = ['L', 'L2', 'PS', 'D', 'T', 'CF', 'P', 'S', 'Q'];
export const WEIGHTS = [3, 2, 3, 4, 3, 2, 1, 3, 4];
export const SHARED = 0.2;

function build(kind, o, key) {
  const it = { key, kind, ...o };
  it.roots = [...new Set(o.roots)].sort((a, b) => a - b);
  it.count = it.roots.length;
  it.num = o.num || sum([[1, 'x'], [o.a, '']]);
  it.frac = `{${it.num}|${o.den}}`;
  it.sig = `${kind}|${o.den}|${o.a}`;
  it.hole = holeOf(it);
  return it;
}
/** a factor x − at that cancels → { at, q, red: the reduced form (text), d: x − q at `at`, over: d stands under 1 }; else null */
function holeOf({ kind, shared, a, roots }) {
  if (kind !== 'Q' && !shared) return null;
  const at = shared ? -a : roots[0], q = shared ? roots.find((v) => v !== at) : -a, lin = sum([[1, 'x'], [-q, '']]);
  return { at, q, lin, red: shared ? `{1|${lin}}` : lin, d: at - q, over: !!shared };
}
/** x² + … = (x − at)(x − q) over x − at; a = −q, so that −a is the zero of the numerator that is not a value, as in the other kinds */
const under = (at, q) => ({ den: poly([1, -at]), coefs: [1, -at], roots: [at], factored: null, num: poly(mulPoly([1, -at], [1, -q])), a: -q, shared: false });
function draw(r, kind) {
  if (kind === 'Q') { const at = nz(r, -7, 7); return under(at, r() < 0.5 ? -at : nz(r, -7, 7, [at, -at])); }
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
export const FIXED = [(key) => build('D', { den: 'x^2 - 9', coefs: [1, 0, -9], roots: [3, -3], factored: '(x - 3)(x + 3)', a: 2, shared: false }, key), (key) => build('Q', under(3, -3), key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, KINDS, WEIGHTS), make, 'u'), FIXED); }

export const D = (it, x) => valAt(it.coefs, x);
const sWhy = (it) => `[[x^2]] אף פעם לא שלילי, ולכן [[${it.den}]] תמיד לפחות [[${it.coefs[2]}]]`;
/* step 1 */
export const why1 = (it) => (it.count === 0 ? sWhy(it) : null);
export function wrong1(it, said) {
  if (it.count === 0) return sWhy(it);
  if (said === 0) return `יש [[x]] שבו המכנה [[${it.den}]] שווה [[0]]: חפשו אותו${it.kind === 'Q' ? ', גם אם אפשר לצמצם' : ''}`;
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
/* step 3 (it.hole only). The box is a fraction when the reduced form is one; {1|1} and {1|-1} are plain numbers */
const frac3 = ({ over, d }) => over && Math.abs(d) > 1;
export const why3 = ({ kind, num: top, den, hole: h }) => `מפרקים: [[${kind === 'Q' ? top : den} = ${factor(-h.at)}${factor(-h.q)}]]`;
export const ask3 = ({ hole: h }) => `אחרי הצמצום נשאר [[${h.red}]]: מה הערך של הביטוי הזה כאשר [[x = ${num(h.at)}]]?`;
export const rows3 = ({ hole: h }) => [{ name: TEXT.row3, frac: frac3(h) }];
/** v = { n, d } as typed (a plain number: d = 1) */
export function msg3({ hole: h }, v) {
  const is = (n, d = 1) => d !== 0 && v.n * d === n * v.d, put = `[[x = ${num(h.at)}]]`, m = -h.q;
  if (v.n === 0) return `[[0]] יוצא במונה של השבר המקורי, אבל שם גם המכנה מתאפס. הציבו ${put} ב-[[${h.red}]]`;
  if (h.over) {
    if (is(h.d)) return `זה הערך של [[${h.lin}]] לבדו. מה כתוב מעליו?`;
    if (is(-1, h.d)) return `בדקו את הסימן: כמה יוצא [[${h.lin}]] כאשר ${put}?`;
    if (is(1, h.at)) return `המכנה הוא [[${h.lin}]], לא רק [[x]]`;
    if (is(1, m)) return `המכנה הוא [[${h.lin}]]: הציבו גם את ה-[[x]]`;
    if (is(1, -h.at + m)) return `בדקו את הסימן של ה-[[x]] שהצבתם: ${put}`;
    return `הציבו ${put} ב-[[${h.red}]]: קודם חשבו כמה יוצא במכנה`;
  }
  if (is(h.at)) return `זה ה-[[x]] עצמו. הציבו אותו ב-[[${h.red}]]`;
  if (is(m)) return `זה רק המספר שבביטוי [[${h.red}]]: הציבו גם את ה-[[x]]`;
  if (is(-h.d)) return 'בדקו את הסימן של התוצאה';
  if (is(-h.at + m)) return `בדקו את הסימן של ה-[[x]] שהצבתם: ${put}`;
  if (is(h.at - m)) return `בדקו את הסימן שבתוך [[${h.red}]]`;
  if (is(h.at * m)) return `ב-[[${h.red}]] ${m > 0 ? 'מחברים' : 'מחסרים'}, לא כופלים`;
  return `הציבו ${put} ב-[[${h.red}]], ולא בשבר המקורי`;
}
export const EMPTY3 = 'עוד לא כתבתם תשובה: כתבו אותה, ואז לחצו על בדיקה';
export const HALF3 = 'כתבו מספר שלם בכל אחת משתי התיבות';
export function check3(it, vals) {
  const h = it.hole, f = frac3(h), r = checkMixed([f ? [1, h.d] : h.d], vals, (i, v) => msg3(it, f ? v : { n: v, d: 1 }), [TEXT.row3]);
  if (r.empty) return { missing: [0], note: EMPTY3 };
  if (f && r.missing && vals[0].some((s) => !String(s ?? '').trim())) return { missing: r.missing, note: HALF3 };
  return noStop(r);
}
/** the same wrong value again: a yellow note, not a new try */
export const once3 = (it, vals) => onceCheck(it, 'after', vals.map((v) => (Array.isArray(v) ? v.map((s) => String(s).trim()).join('/') : v)), () => check3(it, vals));
const val3 = (h) => (!h.over || Math.abs(h.d) === 1 ? num(h.d) : `${h.d < 0 ? '-' : ''}{1|${Math.abs(h.d)}}`);
export function solved3({ hole: h }) {
  const put = `${num(h.at)} ${h.q < 0 ? '+' : '-'} ${Math.abs(h.q)}`;
  return `[[${h.over ? `{1|${put}}` : put} = ${val3(h)}]]`;
}
export function lesson(it) {
  if (it.hole) {
    const h = it.hole, both = `השבר ו-[[${h.red}]] שווים בכל [[x]]`, at = `[[x = ${num(h.at)}]]`, but = `השבר לא מוגדר, אבל [[${h.red} = ${val3(h)}]]`;
    return h.over ? `${both} שבו השבר מוגדר. כאשר ${at} ${but}` : `${both} חוץ מ-${at}: כאן ${but}`;
  }
  if (it.count === 0) return `[[${it.den}]] אף פעם לא [[0]], ולכן השבר מוגדר לכל [[x]]`;
  const not = it.roots.map((v) => `[[x != ${num(v)}]]`).join(' וגם ');
  if (it.kind === 'L') return `השבר לא מוגדר כשהמכנה [[0]]: [[${it.den} = 0]] כאשר [[x = ${num(it.roots[0])}]], ולכן ${not}`;
  if (it.kind === 'P') return `השבר לא מוגדר כשהמכנה [[0]]: כל גורם מתאפס פעם אחת, ולכן ${not}`;
  return `השבר לא מוגדר כשהמכנה [[0]]: [[${it.den} = ${it.factored}]], ולכן ${not}`;
}
