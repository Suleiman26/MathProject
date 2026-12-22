/* "לינארית או ריבועית?" (qtypes ea-6-5-f, chip "מה יישאר?"), chapter "6 — הכל יחד", unit "פתרון עם פיתוח" (batch S3; plan-sort-ideas.md
   + Fable's review). Five equations with brackets, two boxes, the words of the chapter's own level buttons: לינארית, ריבועית. The
   question is only what happens to x^2: does it cancel, or stay.
   The forms come in pairs that look alike, one of each box (a, b = ±1..±6; n so that x0 = ±1..±5 is a solution):
     SQ    (x + a)^2 = x^2 + n        | (x + a)^2 = n - x^2
     SQ2   (x + a)^2 = x(x + b)       | (x + a)^2 = 2x^2 + n
     OUT   x(x + a) = x^2 + n         | x(x + a) = n - x^2
     OUT2  x(x + a) = n + x^2         | x(x + a) = bx + n
     DIF   (x + a)^2 - x^2 = n        | (x + a)^2 + x^2 = n
     TWO   (x + a)^2 - (x + b)^2 = n  | (x + a)^2 + (x + b)^2 = n   (his own first two cards, the widest: at most one a round after the first round)
     DBL   2x(x + a) = 2x^2 + n       | 2x(x + a) = x^2 + n
   Under a finished card: the opened equation, collected (his "the computer opens it and shows"). Pure logic, no React.
   Tests: node --test src/topics/equations-advanced/what-remains.test.mjs */
import { poly, factor } from '../new/core.js';
import { ri, nz, pick, shuffle, valAt, addPoly, sqStr, sqCoefs } from './more-kit.js';
import { roundOf, matchDeck, looksSolve } from './match-kit.js';

export const TEXT = {
  title: 'לינארית או ריבועית?',
  label: 'מיון המשוואות',
  ask: 'מה תהיה המשוואה אחרי שפותחים סוגריים ומכנסים?',
  lesson: 'מסתכלים על האיברים עם [[x^2]]: אם הם מתבטלים המשוואה לינארית, ואם נשאר [[x^2]] היא ריבועית',
};
export const BOXES = [{ id: 'lin', title: 'לינארית' }, { id: 'quad', title: 'ריבועית' }];
export const PAIRS = { SQ: ['sqSame', 'sqMinus'], SQ2: ['sqOut', 'sqDouble'], OUT: ['outSame', 'outMinus'], OUT2: ['outBack', 'outLine'], DIF: ['dif', 'add'], TWO: ['difTwo', 'addTwo'], DBL: ['dblSame', 'dblOne'] };
export const LINEAR = Object.values(PAIRS).map(([l]) => l);
export const pairOf = (form) => Object.keys(PAIRS).find((k) => PAIRS[k].includes(form));

const plusN = (n) => (n < 0 ? `- ${-n}` : `+ ${n}`);
/** left, right without n (coefficients); how the right side is written; the reason */
const FORM = {
  sqSame: (a) => [sqStr(a), sqCoefs(a), [1, 0, 0], (n) => `x^2 ${plusN(n)}`],
  sqMinus: (a) => [sqStr(a), sqCoefs(a), [-1, 0, 0], (n) => `${n} - x^2`],
  sqOut: (a, b) => [sqStr(a), sqCoefs(a), [1, b, 0], () => `x${factor(b)}`],
  sqDouble: (a) => [sqStr(a), sqCoefs(a), [2, 0, 0], (n) => `2x^2 ${plusN(n)}`],
  outSame: (a) => [`x${factor(a)}`, [1, a, 0], [1, 0, 0], (n) => `x^2 ${plusN(n)}`],
  outMinus: (a) => [`x${factor(a)}`, [1, a, 0], [-1, 0, 0], (n) => `${n} - x^2`],
  outBack: (a) => [`x${factor(a)}`, [1, a, 0], [1, 0, 0], (n) => `${n} + x^2`],
  outLine: (a, b) => [`x${factor(a)}`, [1, a, 0], [b, 0], (n) => `${poly([b, 0])} ${plusN(n)}`],
  dif: (a) => [`${sqStr(a)} - x^2`, addPoly(sqCoefs(a), [1, 0, 0], -1), [0], String],
  add: (a) => [`${sqStr(a)} + x^2`, addPoly(sqCoefs(a), [1, 0, 0]), [0], String],
  difTwo: (a, b) => [`${sqStr(a)} - ${sqStr(b)}`, addPoly(sqCoefs(a), sqCoefs(b), -1), [0], String],
  addTwo: (a, b) => [`${sqStr(a)} + ${sqStr(b)}`, addPoly(sqCoefs(a), sqCoefs(b)), [0], String],
  dblSame: (a) => [`2x${factor(a)}`, [2, 2 * a, 0], [2, 0, 0], (n) => `2x^2 ${plusN(n)}`],
  dblOne: (a) => [`2x${factor(a)}`, [2, 2 * a, 0], [1, 0, 0], (n) => `x^2 ${plusN(n)}`],
};
const trim = (p) => { const q = [...p]; while (q.length > 1 && q[0] === 0) q.shift(); return q; };
/** n = left - right at the solution x0; null when the numbers are not nice */
export function card(form, a, b, x0) {
  const [l, L, R, right] = FORM[form](a, b), n = valAt(L, x0) - valAt(R, x0), own = form === 'sqOut';
  if (own ? n !== 0 : n === 0 || Math.abs(n) > 60 || (pairOf(form) === 'TWO' && n < -9)) return null;                                                 // x(x + b) has no free number
  if (['sqMinus', 'outMinus', 'outBack', 'add', 'addTwo'].includes(form) && n < 0) return null;
  const all = trim(addPoly(L, R, -1));                                                                         // without n
  if (all.length < 2 || (all.length === 3) === LINEAR.includes(form)) return null;                              // x itself must stay
  const quad = all.length === 3;
  let note;
  if (quad) { const p = addPoly(all, [n], -1), s = p[0] < 0 ? -1 : 1; note = `${poly(p.map((v) => v * s))} = 0`; }
  else { const s = all[0] < 0 ? -1 : 1; note = `${poly([all[0] * s, 0])} = ${s * (n - all[1])}`; }
  return { form, a, b, x0, box: quad ? 'quad' : 'lin', math: `${l} = ${right(n)}`, note: `[[${note}]]` };
}
function draw(r, form) {
  for (;;) {
    const a = nz(r, -6, 6), b = nz(r, -6, 6, [a]);
    if (form === 'sqOut') { for (const x0 of shuffle(r, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5])) { const c = card(form, a, b, x0); if (c) return c; } continue; }
    const c = card(form, a, b, nz(r, -5, 5));
    if (c) return c;
  }
}
const sees = (s) => /x\^2|\)\^2|x\(/.test(s);
const LOOK_ALONE = [(t) => t.split(' = ').every(sees), (t) => /x\^2/.test(t), (t) => /\)\^2/.test(t), (t) => /x\(/.test(t), (t) => /-/.test(t), (t) => / - x\^2/.test(t), (t) => /2x\^2|2x\(/.test(t), (t) => t.length > 18];
const SPLITS = [2, 3, 2, 3, 2, 3, 1, 4];                                 // linear cards of five
export function make(r = Math.random) {
  for (;;) {
    const n = pick(r, SPLITS), two = r() < 0.4 ? pick(r, PAIRS.TWO) : null;
    const some = (all, k) => { const own = all.includes(two); return [...(own ? [two] : []), ...shuffle(r, all.filter((f) => pairOf(f) !== 'TWO')).slice(0, k - own)]; };
    const forms = [...some(LINEAR, n), ...some(Object.values(PAIRS).map(([, q]) => q), 5 - n)];
    // two cards that look alike and go to different boxes, in every round
    if (!Object.values(PAIRS).some((p) => p.every((f) => forms.includes(f)))) continue;
    const cards = forms.map((f) => draw(r, f));
    if (new Set(cards.map((c) => c.math)).size < 5) continue;
    if (looksSolve(LOOK_ALONE, cards, 'lin')) continue;
    return roundOf(r, {}, cards);
  }
}
/** three of Sulaiman's own cards first (his fourth, (x + 2)(x - 2) = 2x^2 - 13, is too wide for a phone) */
export const FIRST = [roundOf(null, {}, [card('difTwo', 2, -1, 1), card('sqMinus', 2, 0, 1), card('sqSame', 2, 0, 1), card('addTwo', 2, -1, 1), card('outMinus', 2, 0, 2)])];

export function why(c) {
  const both = 'אחרי שפותחים סוגריים יש [[x^2]] בכל אגף, והם מתבטלים';
  return {
    sqSame: both, sqOut: both, outSame: both, outBack: both,
    dblSame: 'אחרי שפותחים סוגריים יש [[2x^2]] בכל אגף, והם מתבטלים',
    dif: 'מהריבוע מקבלים [[x^2]], ומחסרים ממנו [[x^2]]: הם מתבטלים',
    difTwo: 'בכל אחד מהריבועים יש [[x^2]], ומחסרים אותם זה מזה: הם מתבטלים',
    sqMinus: 'לפני [[x^2]] שבאגף ימין יש מינוס. כשמעבירים אותו הוא מתחבר ל-[[x^2]] שבאגף שמאל, ולא מתבטל',
    outMinus: 'לפני [[x^2]] שבאגף ימין יש מינוס. כשמעבירים אותו הוא מתחבר ל-[[x^2]] שבאגף שמאל, ולא מתבטל',
    sqDouble: 'אחרי שפותחים סוגריים יש [[x^2]] באגף שמאל ו-[[2x^2]] באגף ימין: הם לא מתבטלים',
    dblOne: 'אחרי שפותחים סוגריים יש [[2x^2]] באגף שמאל ו-[[x^2]] באגף ימין: הם לא מתבטלים',
    outLine: 'באגף שמאל יש [[x^2]] אחרי שפותחים סוגריים, ובאגף ימין אין [[x^2]] שיבטל אותו',
    add: 'יש כאן [[x^2]] ועוד [[x^2]]: הם מתחברים, ולא מתבטלים',
    addTwo: 'בכל אחד מהריבועים יש [[x^2]], ומחברים אותם: הם לא מתבטלים',
  }[c.form];
}
export const spec = (it) => ({ cards: it.cards, boxes: BOXES, why, layout: 'stack' });
export const makeDeck = (r = Math.random) => matchDeck(FIRST, make, r);
