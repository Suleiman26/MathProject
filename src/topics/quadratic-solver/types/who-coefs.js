/* "מי המקדמים?" (qtypes qs-4-1-d), chapter "4. נוסחת השורשים"; UI ./WhoCoefs.jsx (batch M2, plan-match.md + Fable's review).
   Typed, not dragged (three numbers into three places are one of 6 by chance). Two equations, a, b and c of each:
     step 1  5 - 3x + 2x^2 = 0   the terms are never in the usual order
     step 2  x^2 = 4x - 1        terms on both sides; the ask fixes the side ("a חיובי"), gcd(a, b, c) = 1, so one answer
   Numbers ±1…9. ZERO (1 card in 4): b or c is 0 in one of the two equations. In step 2 the x^2 may be printed on the right,
   or with a minus (5 = 3x - 2x^2), so "what stands on the left keeps its sign" fails too.
   Shortcuts: reading the numbers from left to right (or copying the printed signs in step 2) never solves a step.
   One message, for the first wrong box; it names the letter. Pure logic, no React. Tests: who-coefs.test.mjs */
import { num, poly, gcd, bag, deckOf, withFixed, pick, nz, shuffle, plus, noStop, checkBoxes, readNum } from './qs-kit.js';
import { inOrder } from '../../equations-advanced/match-kit.js';

export const TEXT = {
  title: 'מי המקדמים?', label1: '1. האיברים לא בסדר הרגיל', label2: '2. איברים בשני האגפים',
  ask1: 'מהם המקדמים של המשוואה?',
  ask2: 'העבירו את כל האיברים לאגף אחד, כך ש-[[a]] יהיה חיובי. מהם המקדמים?',
  lesson: 'המקדם נקבע לפי החזקה של [[x]], לא לפי המקום בשורה, והסימן שייך למספר. איבר שעובר אגף משנה סימן',
};
export const ROWS = ['a', 'b', 'c'].map((k) => ({ name: `⁦${k} =⁩` }));
const NAMES = ['מקדם [[a]]', 'מקדם [[b]]', 'מקדם [[c]]'];
const L = ['a', 'b', 'c'], POW = ['x^2', 'x'], degsOf = (co) => [2, 1, 0].filter((d) => co[2 - d]);

/** co = [a, b, c], order = the powers as printed */
export const first = (co, order) => ({ co, order, eq: `${inOrder(co, order)} = 0` });
/** left / right = the powers on each side as printed; the side of `keep` keeps its signs, the other one moves */
export function second(co, left, right, keep) {
  const flip = co.map((v) => -v), eq = `${inOrder(keep === 'left' ? co : flip, left)} = ${inOrder(keep === 'left' ? flip : co, right)}`;
  return { co, left, right, keep, eq };
}
const card = (key, one, two) => ({ key, one, two, sig: `${one.eq}|${two.eq}` });

const sorted = (o) => o.every((d, i) => !i || o[i - 1] > d);
/** the numbers read from left to right are a, b, c by luck (x + x^2 …) */
const inRow = (co, o) => o.length === 3 && o.every((d, i) => co[2 - d] === co[i]);
const coefs = (r, zero, pos) => {
  for (;;) {
    const co = [pos ? Math.abs(nz(r, -9, 9)) : nz(r, -9, 9), nz(r, -9, 9), nz(r, -9, 9)];
    if (zero) co[pick(r, [1, 2])] = 0;
    if (gcd(gcd(co[0], co[1]), co[2]) === 1) return co;
  }
};
export function make(r = Math.random, kind = 'FULL', key = 'w1') {
  const zero = kind === 'ZERO' ? pick(r, [1, 2]) : 0;
  const co2 = coefs(r, zero === 2, true);
  let co1, o1; do { co1 = coefs(r, zero === 1, false); o1 = shuffle(r, degsOf(co1)); } while (sorted(o1) || inRow(co1, o1));
  const all = shuffle(r, degsOf(co2)), cut = all.length === 2 ? 1 : pick(r, [1, 2]);
  return card(key, first(co1, o1), second(co2, all.slice(0, cut), all.slice(cut), pick(r, ['left', 'right'])));
}
/** Sulaiman's two equations */
export const FIXED = [(key) => card(key, first([2, -3, 5], [0, 1, 2]), second([1, -4, 1], [2], [1, 0], 'left'))];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, ['FULL', 'ZERO'], [3, 1]), make, 'w'), FIXED);

const ROLE = ['[[a]] הוא המקדם של [[x^2]], בכל מקום שבו הוא כתוב', '[[b]] הוא המקדם של [[x]], בכל מקום שבו הוא כתוב', '[[c]] הוא המספר החופשי, בלי [[x]], בכל מקום שבו הוא כתוב'];
const NONE = [null, '[[b]] הוא המקדם של [[x]], ובמשוואה אין איבר כזה', '[[c]] הוא המספר החופשי, ובמשוואה אין מספר כזה'];
export const POS_A = 'כאן [[a]] צריך להיות חיובי';
/** the message for box i with the wrong value v; q = the equation of the step (first / second) */
export function msg(q, i, v) {
  const right = q.co[i];
  if (q.keep && i === 0 && v < 0) return POS_A;
  if (right === 0) return NONE[i];
  if (v === -right && !q.co.some((c, k) => k !== i && c === v)) {
    if (!q.keep) return `[[${L[i]}]]: הסימן שלפני המספר שייך לו`;
    const d = 2 - i, moves = !q[q.keep].includes(d), printed = inOrder(q.co.map((c) => (moves ? -c : c)), [d]);
    return `[[${L[i]}]]: האיבר [[${printed}]] ${moves ? 'עובר לאגף השני, ולכן הסימן שלו מתהפך' : 'נשאר באגף שלו, ולכן הסימן שלו לא משתנה'}`;
  }
  if (v === 0 && i < 2 && Math.abs(right) === 1) return `[[${L[i]}]]: האיבר עם [[${POW[i]}]] נמצא במשוואה, גם אם לא כתוב לידו מספר`;
  return ROLE[i];
}
export function check(q, vals) {
  const vs = plus(vals), res = noStop(checkBoxes(q.co, vs, () => '', NAMES));
  if (!res.ok || res.ok.every(Boolean)) return res;
  const i = res.ok.indexOf(false);
  return { ok: res.ok, msgs: [msg(q, i, readNum(vs[i]))] };
}
export const usual = (q) => `[[${poly(q.co)} = 0]]`;
export const abc = ({ co: [a, b, c] }) => `[[a = ${num(a)}]] ו-[[b = ${num(b)}]] ו-[[c = ${num(c)}]]`;
