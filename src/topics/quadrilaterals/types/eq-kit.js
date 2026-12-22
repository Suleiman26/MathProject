/* Shared by the quadrilaterals "equation" types (qtypes batch E1: qd-0-1-a, 2-2-c, 3-4-g, 5-1-g, 6-1-g). Pure: no React.
   Every type: expressions in x in the drawing → 1. pick the equation (four options), solve it in the shared EqBox → 2. put x back and
   answer what the question asked. Screen parts: ./eq-ui.jsx, src/styles/qt-qd-eq.css (prefix qde-). Kit: ./qd-kit.js.

   THE FOUR OPTIONS are a 2 × 2 table, never "the right one and three changes of it": two left sides (the right one and one real
   mistake) times two right sides (or two ways to join them). So each part of the right equation stands in exactly two options, and
   "take the option that looks most like the others" is worth nothing. In half the cards the wrong left side has the bigger numbers. */
import { shuffle } from '../../equations-advanced/more-kit.js';
import { textBox, SIZE } from '../../../components/geo/geo-core.js';
import { issues, fitH } from './qd-kit.js';

/** 2, -30 → "2x - 30" (for [[ ]] and for EqBox) */
export const lin = (k, c = 0) => `${k === 1 ? '' : k}x${c > 0 ? ` + ${c}` : c < 0 ? ` - ${-c}` : ''}`;
/** A place in the drawing that holds an expression at first and its number at the end. The drawing is laid out ONCE, with the wider of the
    two (the kit's "x" is much narrower than "120°"), and the veil shows the other one in the same place.
    → { say: the expression with a real minus, spec for withAngles / withSides, start and end for the veil (null = nothing to say) } */
export function cell(expr, end) {
  const say = expr.replace(/-/g, '−'), wide = textBox(end, SIZE.value).w > textBox(say, SIZE.expr).w;
  return { say, spec: wide ? { value: end } : { expr: say }, start: wide ? { show: say } : null, end: wide ? 'found' : { show: end } };
}
/** cells by the name of the kit → the map for withAngles / withSides */
export const specs = (cells) => Object.fromEntries(Object.entries(cells).map(([n, c]) => [n, c.spec]));
/** idOf = angId or sideId; which = 'start' | 'end' → the veil */
export const veilOf = (cells, idOf, which) => Object.fromEntries(Object.entries(cells).filter(([, c]) => c[which]).map(([n, c]) => [idOf(n), c[which]]));
/** the height to draw at (the lowest up to max), or 0 when the drawing is not clean at max */
export const heightFor = (fig, max) => (issues(fig, max).length ? 0 : fitH(fig, max));
/** right: the right equation; wrong: { equation: its message } × 3 → { opts (shuffled), right, msg(equation) } */
export function pickOf(r, right, wrong) {
  return { opts: shuffle(r, [right, ...Object.keys(wrong)]), right, msg: (e) => wrong[e] };
}
/** lefts [right, wrong], rights [right, wrong], the message of the wrong left side, the message of the wrong right side */
export function grid(r, [L, L2], [R, R2], sayL, sayR) {
  return pickOf(r, `${L} = ${R}`, { [`${L2} = ${R}`]: sayL, [`${L} = ${R2}`]: sayR, [`${L2} = ${R2}`]: sayR });
}
export const ASK = 'איזו משוואה מתאימה לנתונים?';
/** an angle that may be drawn without a mark: not (nearly) right */
export const calm = (v, lo, hi) => v >= lo && v <= hi && (v <= 80 || v >= 100);
/** a wrong value that comes from the expression kx + c itself: x alone, kx without the number, the number with the other sign; else null */
export function fromExpr(v, x, k, c, what) {
  if (v === x && !(k === 1 && c === 0)) return `זה הערך של [[x]] בלבד. הציבו אותו בביטוי של ${what}`;
  if (c && k > 1 && v === k * x) return `זה רק [[${k}x]], אבל בביטוי של ${what} יש גם מספר`;
  if (c && v === k * x - c) return `שימו לב לסימן שלפני המספר בביטוי של ${what}`;
  return null;
}
