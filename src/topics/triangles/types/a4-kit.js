/* Shared by the triangles "equation" types (qtypes batch A4: tri-2-1-h, 3-8-g, 3-10-i, 3-11-h) and tri-3-11-g. Pure: no React.
   Every type: expressions in x → 1. pick the equation (four options), solve it in the shared EqBox → 2. put x back and answer what the
   question asked. The same order, words and look as the quadrilaterals' equation types (batch E1: quadrilaterals/types/eq-kit.js).
   THE FOUR OPTIONS are a 2 × 2 table of real mistakes, never "the right one and three changes of it": each part of the right equation
   stands in exactly two options, so "the one that looks most like the others" is worth nothing. Screen parts: ./a4-kit.jsx */
import { shuffle, noStop } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';

export const LABEL1 = '1. בונים משוואה ופותרים';
export const ASK = 'איזו משוואה מתאימה לנתונים?';
export const CM = 'ס"מ';
export const cm = (n) => `[[${n}]]\u00a0${CM}`;
/** 2, -30 → "2x - 30" (for [[ ]] and for EqBox) */
export const lin = (k, c = 0) => `${k === 1 ? '' : k}x${c > 0 ? ` + ${c}` : c < 0 ? ` - ${-c}` : ''}`;
/** the same expression inside the drawing (a real minus sign) */
export const inFig = (s) => ({ expr: s.replace(/-/g, '−') });
/** right: the right equation; wrong: { equation: its message } × 3 */
export function pickOf(r, right, wrong) { return { opts: shuffle(r, [right, ...Object.keys(wrong)]), right, msg: (e) => wrong[e] }; }
/** lefts [right, wrong] × rights [right, wrong]; sayL = why the wrong left side is wrong, sayR = the wrong right side */
export function grid(r, [L, L2], [R, R2], sayL, sayR) {
  return pickOf(r, `${L} = ${R}`, { [`${L2} = ${R}`]: sayL, [`${L} = ${R2}`]: sayR, [`${L2} = ${R2}`]: sayR });
}
/** One text a check: the first wrong box is explained, the others are only red (two or three texts ran under the keypad of a small phone).
    Typed lengths; names without ה ('צלע [[AB]]'); msg(i, v) → text of a wrong box */
export function boxes(answers, vals, msg, names) {
  const r = noStop(checkBoxes(answers, vals, msg, names));
  return r.msgs ? { ...r, msgs: r.msgs.slice(0, 1) } : r;
}
export const POSITIVE = 'אורך הוא מספר גדול מ-[[0]]';
/** a wrong length v that comes from the expression kx + c itself (x is known): the text, or null */
export function fromExpr(v, x, k, c) {
  const e = lin(k, c);
  if (v <= 0) return POSITIVE;
  if (v === x) return `[[${x}]] הוא [[x]], ומציבים אותו בביטוי [[${e}]]`;
  if (c && k > 1 && v === k * x) return `זה רק [[${k}x]], ובביטוי [[${e}]] יש גם מספר`;
  if (c && v === k * x - c) return `בדקו את הסימן בביטוי [[${e}]]`;
  return null;
}
