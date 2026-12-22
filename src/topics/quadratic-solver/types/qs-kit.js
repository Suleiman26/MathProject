/* Shared pure helpers of the quadratic-solver "תרגול נוסף" types (qtypes qs-*; list: ../more.jsx). The decks, the
   order-free "x =" rows and the common sentences are those of ../../equations-advanced/more-kit.js (re-exported, not
   copied); here only what this topic adds. Pure, no React. Tests: node --test src/topics/quadratic-solver/types/ */
import { num, poly } from '../../new/core.js';
import { checkBoxes, readNum } from '../../statistics/num-check.js';
import { pairBoxes, noStop, plus, subMsg, rootBoxes, nz, pick } from '../../equations-advanced/more-kit.js';

export { num, poly, checkBoxes, readNum };
export {
  seeded, bag, deckOf, withFixed, ri, nz, pick, shuffle, plus, noStop, pairBoxes, rootBoxes, subMsg, par, gcd,
  MOVE_SIGN, SQ_NEVER_NEG, SIGNED, PRINTED, NOSIGN, LINE_TEXT, lineStep,
} from '../../equations-advanced/more-kit.js';

export const TWICE = 'את אותו ערך כתבתם פעמיים';
export const WHOLE = 'מחפשים מספרים שלמים';
export const NAMES2 = ['פתרון הראשון', 'פתרון השני']; // "השלימו גם את ה…"
export const X2 = [{ name: 'x =' }, { name: 'x =' }];

/** how many solutions (the topic's own words), always in this order */
export const COUNT_OPTS = [
  { key: 0, text: 'אין פתרון' },
  { key: 1, text: 'פתרון אחד' },
  { key: 2, text: 'שני פתרונות' },
];

/** a whole number with a random sign, a ≤ |v| ≤ b */
export const pm = (r, a, b) => nz(r, a, b) * pick(r, [1, -1]);
/** far from every solution of the topic's cards: its square would be a long number, so it is not substituted */
export const isFar = (v) => Math.abs(v) > 999;
export const FAR = 'המספר שכתבתם רחוק מאוד מהפתרון';

/** the message of the ONE slip that gives the typed value: slips = [[value, text], …]. Two different slips that
    give the same value, or none → the neutral text (nobody is told about a mistake they may not have made). */
export function slip(slips, v, neutral) {
  const hit = [...new Set(slips.filter(([x]) => x === v).map(([, t]) => t))];
  return hit.length === 1 ? hit[0] : neutral;
}

/** rootBoxes, with a far number answered in words */
export const roots = (rs, vals, valueAt, want, extra = null) => rootBoxes(rs, vals, valueAt, want, NAMES2, (i, v, nums) => (extra && extra(i, v, nums)) || (isFar(v) ? FAR : null));

/* a number / a value that ends within 2 / 3 decimals (anything longer would be shown rounded, and then not true) */
const ends = (v, d) => Math.abs(v - Number(v.toFixed(d))) < 1e-9;
export const DEC2 = 'הפתרון כאן הוא מספר עם שתי ספרות לכל היותר אחרי הנקודה';
/** what x = v gives, against the card's own equation: right = a number, or a function when x stands on both sides */
export function putMsg(v, left, right) {
  const L = left(v), both = typeof right === 'function', R = both ? right(v) : right;
  if (!ends(L, 3) || !ends(R, 3)) return `בהצבה של [[x = ${num(v)}]] שני האגפים לא שווים`;
  return both ? `עם [[x = ${num(v)}]] אגף שמאל [[${num(L)}]] ואגף ימין [[${num(R)}]]` : subMsg(v, L, R);
}
/** like rootBoxes for solutions that are not all whole (2.5): no "whole numbers" sentence. right as in putMsg */
export function solBoxes(rs, vals, left, right, extra = null) {
  return noStop(pairBoxes(rs, vals, (i, v, nums) => {
    if (rs.some((x) => Math.abs(x - v) < 1e-9) && nums.filter((x) => x === v).length > 1) return TWICE;
    const e = extra && extra(i, v, nums);
    if (e) return e;
    if (!ends(v, 2)) return DEC2;
    return isFar(v) ? FAR : putMsg(v, left, right);
  }, rs.length === 1 ? ['פתרון'] : NAMES2));
}

/** (x + a), (x - 3), x, (2x - 6): a factor mx + q as math text */
export const fac = (q, m = 1) => (q === 0 && m === 1 ? 'x' : `(${poly([m, q])})`);
/** a product of two factors: a plain x comes first */
export const prod = (p, q) => (q === 0 ? `${fac(q)}${fac(p)}` : `${fac(p)}${fac(q)}`);

/** the reduced quadratic of a story, typed in the boxes of x^2 + אx + ב = 0 */
export const PARTS_Q = ['x^2 + ', 'א', 'x + ', 'ב', ' = 0'];
export const NAMES_Q = ['תיבה א', 'תיבה ב'];
/** two ordered boxes: msgs(nums, ok) → the lines */
export function twoBoxes(answers, vals, names, msgs) {
  const vs = plus(vals);
  const res = noStop(checkBoxes(answers, vs, () => '', names));
  if (!res.ok || res.ok.every(Boolean)) return res;
  return { ok: res.ok, msgs: [...new Set(msgs(vs.map(readNum), res.ok))] };
}
