/* "תמיד, לפעמים, אף פעם" (qtypes ea-6-2-b), chapter "1 — חוק הפילוג המורחב", group "מקרים מיוחדים". An equality of
   two expressions in x (both sides x² + …): always true, true for exactly one x, or never. Step 1 (choice of 3). Step 2
   (num) only on "לפעמים" cards: that one x. Answers 1/3 each (bag); forms weighted so that no surface feature (three-term
   right side, both sides squares, "x² + a²", "x² − a²") gives one answer more than 55%; at most 1/3 of the "לפעמים"
   answers are 0. Messages come from the coefficients (the sides after the x² cancels, in natural form).
   Pure logic, no React. UI: ./AlwaysSome.jsx. Tests: node --test src/topics/equations-advanced/always-some.test.mjs */
import { sum, num, term, poly } from '../new/core.js';
import { ri, nz, wpick, bag, deckOf, valAt, mulPoly } from './more-kit.js';
import { readNum } from '../statistics/num-check.js';

export const TEXT = { title: 'תמיד, לפעמים, אף פעם', label1: '1. תמיד, לפעמים או אף פעם?', label2: '2. מתי זה נכון?' };
export const OPTS = [{ key: 'always', text: 'תמיד' }, { key: 'some', text: 'לפעמים' }, { key: 'never', text: 'אף פעם' }];

const lin = (c, k) => `(${sum([[c, 'x'], [k, '']])})`;                 // (x + 3), (-x - 3)
const linR = (k, c) => `(${sum([[k, ''], [c, 'x']])})`;                // (3 - x), (3 + x)
const sq = (s) => `${s}^2`;
const L = (c, k) => [c, k];                                             // c·x + k
/* each form: (r, a, b) → { lt, rt, lp, rp } (text + coefficients [x², x, 1]) */
const F = {
  // always
  T1: (a) => ({ lt: sq(lin(1, -a)), rt: sq(linR(a, -1)), lp: mulPoly(L(1, -a), L(1, -a)), rp: mulPoly(L(-1, a), L(-1, a)) }),
  T2: (a) => ({ lt: lin(1, a) + lin(1, -a), rt: poly([1, 0, -a * a]), lp: mulPoly(L(1, a), L(1, -a)), rp: [1, 0, -a * a] }),
  T3: (a) => ({ lt: sq(lin(1, -a)), rt: poly([1, -2 * a, a * a]), lp: mulPoly(L(1, -a), L(1, -a)), rp: [1, -2 * a, a * a] }),
  T4: (a) => ({ lt: sq(linR(a, 1)), rt: poly([1, 2 * a, a * a]), lp: mulPoly(L(1, a), L(1, a)), rp: [1, 2 * a, a * a] }),
  T5: (a) => ({ lt: sq(lin(-1, -a)), rt: sq(lin(1, a)), lp: mulPoly(L(-1, -a), L(-1, -a)), rp: mulPoly(L(1, a), L(1, a)) }),
  T6: (a, b) => ({ lt: lin(1, a) + lin(1, -b), rt: poly([1, a - b, -a * b]), lp: mulPoly(L(1, a), L(1, -b)), rp: [1, a - b, -a * b] }),
  // sometimes (exactly one x)
  S1: (a) => ({ lt: sq(lin(1, a)), rt: poly([1, 0, a * a]), lp: mulPoly(L(1, a), L(1, a)), rp: [1, 0, a * a] }),
  S2: (a) => ({ lt: sq(lin(1, -a)), rt: poly([1, 0, -a * a]), lp: mulPoly(L(1, -a), L(1, -a)), rp: [1, 0, -a * a] }),
  S3: (a) => ({ lt: sq(lin(1, a)), rt: poly([1, 2, a * a]), lp: mulPoly(L(1, a), L(1, a)), rp: [1, 2, a * a] }),
  S4: (a) => ({ lt: lin(1, -a) + lin(1, a), rt: sq(lin(1, -a)), lp: mulPoly(L(1, -a), L(1, a)), rp: mulPoly(L(1, -a), L(1, -a)) }),
  S5: (a) => ({ lt: lin(1, a) + lin(1, -a), rt: sq(lin(1, a)), lp: mulPoly(L(1, a), L(1, -a)), rp: mulPoly(L(1, a), L(1, a)) }),
  S6: (a, b) => ({ lt: sq(lin(1, a)), rt: sq(lin(1, b)), lp: mulPoly(L(1, a), L(1, a)), rp: mulPoly(L(1, b), L(1, b)) }),
  S7: (a) => ({ lt: sq(lin(1, a)), rt: poly([1, a, a * a]), lp: mulPoly(L(1, a), L(1, a)), rp: [1, a, a * a] }),            // forgot the 2
  S8: (a) => ({ lt: lin(1, a) + lin(1, -a), rt: poly([1, 2 * a, -a * a]), lp: mulPoly(L(1, a), L(1, -a)), rp: [1, 2 * a, -a * a] }),
  // never
  N1: (a) => ({ lt: sq(lin(1, a)), rt: poly([1, 2 * a, 0]), lp: mulPoly(L(1, a), L(1, a)), rp: [1, 2 * a, 0] }),
  N2: (a) => ({ lt: lin(1, a) + lin(1, -a), rt: poly([1, 0, a * a]), lp: mulPoly(L(1, a), L(1, -a)), rp: [1, 0, a * a] }),
  N3: (a) => ({ lt: sq(lin(1, -a)), rt: poly([1, -2 * a, -a * a]), lp: mulPoly(L(1, -a), L(1, -a)), rp: [1, -2 * a, -a * a] }),
  N4: (a) => ({ lt: sq(lin(1, a)), rt: poly([1, 2 * a, -a * a]), lp: mulPoly(L(1, a), L(1, a)), rp: [1, 2 * a, -a * a] }),
  N5: (a) => ({ lt: sq(lin(1, a)), rt: poly([1, 2 * a, 2 * a]), lp: mulPoly(L(1, a), L(1, a)), rp: [1, 2 * a, 2 * a] }),      // the "3² = 6" slip (a ≥ 3)
  N6: (a, b) => ({ lt: lin(1, a) + lin(1, -b), rt: poly([1, a - b, a * b]), lp: mulPoly(L(1, a), L(1, -b)), rp: [1, a - b, a * b] }),  // constant sign
};
export const POOLS = {
  // 12 per answer; features balanced: + / − ending trinomial, product on the left, both sides squares, x² ± a² (test)
  always: [['T1', 2], ['T2', 3], ['T3', 2], ['T4', 1], ['T5', 1], ['T6', 3]],
  some: [['S1', 1], ['S2', 3], ['S3', 1], ['S4', 1], ['S5', 1], ['S6', 3], ['S7', 1], ['S8', 1]],   // x = 0 in 4 of 12
  never: [['N1', 3], ['N2', 1], ['N3', 2], ['N4', 2], ['N5', 2], ['N6', 2]],
};

/** after the x² cancels: L − R = u·x + w → the kind and (for "some") the one x */
export function solve(lp, rp) {
  const u = lp[1] - rp[1], w = lp[2] - rp[2];
  if (lp[0] !== rp[0]) throw new Error('x² must cancel');
  if (u === 0) return w === 0 ? { kind: 'always' } : { kind: 'never' };
  return { kind: 'some', x: -w / u + 0 };
}

export function make(r = Math.random, ans = 'always', key = 'a1') {
  const form = wpick(r, POOLS[ans]);                                       // picked once: the weights hold exactly
  for (let t = 0; t < 400; t++) {
    let a = ri(r, 1, 9), b = 0;
    if (form === 'S3' && a < 2) continue;
    if (form === 'N5' && a < 3) continue;
    if (form === 'T6' || form === 'N6') { b = ri(r, 1, 9); if (b === a) continue; }
    if (form === 'S6') { a = nz(r, -9, 9); b = nz(r, -9, 9, [a, -a]); if ((a + b) % 2 !== 0) continue; }
    const f = F[form](a, b);
    const s = solve(f.lp, f.rp);
    if (s.kind !== ans) throw new Error(`form ${form} gave ${s.kind}`);
    return { key, ans, form, a, b, ...f, x: s.x, sig: `${form}|${a}|${b}` };
  }
  throw new Error('always-some: no card');
}
export function makeDeck(r = Math.random) { return deckOf(r, bag(r, ['always', 'some', 'never'], [2, 2, 2]), make, 'a'); }

export const eqText = (it) => `${it.lt} = ${it.rt}`;
export const head = (it) => `מתי השוויון נכון? [[${eqText(it)}]]`;
const at = (it, x) => [valAt(it.lp, x), valAt(it.rp, x)];
/** after opening and collecting (x² gone): "6x = 18" (x coefficient positive) or, for "never", the sides as they come: "9 = -9" */
export function leftover(it) {
  let u = it.lp[1] - it.rp[1], w = it.rp[2] - it.lp[2];
  if (u === 0) return `${num(it.lp[2])} = ${num(it.rp[2])}`;
  if (u < 0) { u = -u; w = -w; }
  return `${term(u, 'x')} = ${num(w)}`;
}
const cx = (it) => (it.ans === 'some' && it.x === 1 ? 2 : it.ans === 'never' ? 0 : 1);
export function wrong1(it, said) {
  if (it.ans === 'always') return `פתחו את שני האגפים: בשניהם יוצא [[${poly(it.lp)}]], לכל [[x]]`;
  if (said === 'always') { const x = cx(it), [l, rr] = at(it, x); return `לא תמיד: בהצבה של [[x = ${x}]] יוצא [[${num(l)} != ${num(rr)}]]`; }
  if (it.ans === 'some') return `אחרי פתיחה וכינוס נשאר [[${leftover(it)}]], ולמשוואה הזאת יש פתרון`;
  return `אחרי פתיחה וכינוס נשאר [[${leftover(it)}]], וזה לא נכון לאף [[x]]`;
}
export function why1(it) {
  if (it.ans === 'always') return `בשני האגפים יוצא [[${poly(it.lp)}]]`;
  if (it.ans === 'never') return `אחרי פתיחה וכינוס נשאר [[${leftover(it)}]], וזה לא נכון לאף [[x]]`;
  return 'יש [[x]] אחד שבו השוויון נכון, מצאו אותו';
}
export const rows2 = [{ name: 'x =' }];
/** step 2 (only "some"): vals [text] → { empty } | { missing, note } | { ok: [bool], msgs } */
export function check2(it, vals) {
  const s = String(vals[0] || '').trim();
  if (!s) return { empty: true };
  const v = readNum(s);
  if (v === null) return { missing: [0], note: 'בתיבה של הערך של x כתבו מספר בלבד.' };
  if (v === it.x) return { ok: [true], msgs: [] };
  if (!Number.isInteger(v) || Math.abs(v) > 999) return { ok: [false], msgs: ['הציבו ובדקו: צריך לצאת אותו מספר בשני האגפים'] };
  const [l, rr] = at(it, v);
  return { ok: [false], msgs: [`בהצבה של [[x = ${num(v)}]] יוצא [[${num(l)} != ${num(rr)}]]`] };
}
export const solved2 = (it) => { const [l] = at(it, it.x); return `[[x = ${num(it.x)}]]: בשני האגפים יוצא [[${num(l)}]]`; };
export function lesson(it) {
  if (it.ans === 'always') return `נכון לכל [[x]]: בשני האגפים יוצא [[${poly(it.lp)}]]`;
  if (it.ans === 'never') return `לא נכון אף פעם: אחרי פתיחה וכינוס נשאר [[${leftover(it)}]]`;
  const [l] = at(it, it.x);
  return `נכון רק כש-[[x = ${num(it.x)}]]: שם בשני האגפים יוצא [[${num(l)}]]`;
}
