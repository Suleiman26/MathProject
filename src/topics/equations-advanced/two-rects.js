/* "שני מלבנים" (qtypes ea-7-3-b), chapter "6 — הכל יחד", level "גורם משותף"; UI ./TwoRects.jsx.
   Two rectangles with the same area; the other one has the sides x and k. Step 1 the equation (choice of 4), step 2
   everything on the left (Slots, one signed box), step 3 the solutions in two named rows (fits / rejected: always 0).
   Kinds (bag LONG 2 : TIMES 2 : SHORT 1):
     LONG  the length is d more than the width x:   x(x + d) = kx, x = k - d (his card d = 4, k = 6)
     TIMES the length is m times the width x:       mx * x = kx,   x = k/m
     SHORT the width is d less than the length x:   x(x - d) = kx, x = k + d
   d 2..9 (TIMES 2..5), k 3..15 (TIMES ≤ 30), x 2..15 (TIMES ≤ 10); never "1 ס״מ".
   Options, balanced 2 × 2 and shuffled: the right or the wrong left side × kx or x + k; a card where a wrong option also
   holds at x is dropped. Shortcuts (test): blind 25%. Row "נפסל" is always 0 (the maths); the other row needs the work.
   Pure logic. Tests: node --test src/topics/equations-advanced/two-rects.test.mjs */
import { poly, term } from '../new/core.js';
import { ri, bag, deckOf, withFixed, shuffle, slotBoxes, fitBoxes, subMsg, valAt, MOVE_SIGN, SIDE_POS } from './more-kit.js';

export const TEXT = {
  title: 'שני מלבנים', label1: '1. המשוואה', ask1: 'איזו משוואה מתאימה לסיפור?', why1: 'שטח של מלבן הוא אורך כפול רוחב, והשטחים שווים',
  label2: '2. מעבירים אגף', label3: '3. הפתרונות', gen: 'פותחים סוגריים ומכנסים את איברי [[x]]',
};
export const KINDS = ['LONG', 'TIMES', 'SHORT'];
export const WEIGHTS = [2, 2, 1];
const STORY = {
  LONG: (d) => `הרוחב של מלבן הוא [[x]] ס״מ, והאורך שלו גדול מהרוחב ב-[[${d}]] ס״מ.`,
  TIMES: (d) => `הרוחב של מלבן הוא [[x]] ס״מ, והאורך שלו גדול פי [[${d}]] מהרוחב.`,
  SHORT: (d) => `האורך של מלבן הוא [[x]] ס״מ, והרוחב שלו קטן מהאורך ב-[[${d}]] ס״מ.`,
};
export const solve = { LONG: (d, k) => k - d, TIMES: (d, k) => k / d, SHORT: (d, k) => k + d };

function build(kind, d, k, order, key) {
  const x = solve[kind](d, k), times = `${d}x * x`, sum = `x(x + ${d})`;
  const L = kind === 'LONG' ? [sum, times] : kind === 'TIMES' ? [times, sum] : [`x(x - ${d})`, sum]; // right, wrong
  const o = { RR: `${L[0]} = ${k}x`, RW: `${L[0]} = x + ${k}`, WR: `${L[1]} = ${k}x`, WW: `${L[1]} = x + ${k}` };
  const a = kind === 'TIMES' ? d : 1, B = kind === 'LONG' ? d - k : kind === 'TIMES' ? -k : -d - k;
  return {
    key, kind, d, k, x, a, B, sig: `${kind}|${d}|${k}`,
    text: `${STORY[kind](d)} השטח שלו שווה לשטח של מלבן אחר, שצלעותיו [[x]] ס״מ ו-[[${k}]] ס״מ. מהו [[x]]?`,
    opts: order.map((q) => ({ key: q, text: `[[${o[q]}]]` })),
    parts2: [`${term(a, 'x^2')} + `, 'א', 'x = 0'], quad: poly([a, B, 0]),
  };
}
const ORDER = ['RR', 'RW', 'WR', 'WW'];
/** which wrong options are also true at x (such a card is not dealt) */
export function alsoTrue({ kind, d, k }) {
  const x = solve[kind](d, k), right = kind === 'LONG' ? x * (x + d) : kind === 'TIMES' ? d * x * x : x * (x - d);
  const wrong = kind === 'LONG' ? d * x * x : x * (x + d);
  return [right === x + k, wrong === k * x, wrong === x + k].some(Boolean);
}
export const CARDS = Object.fromEntries(KINDS.map((kind) => {
  const out = [], T = kind === 'TIMES'; // "3 times": few whole cards, so a wider k
  for (let d = 2; d <= (T ? 5 : 9); d++) for (let k = 3; k <= (T ? 30 : 15); k++) {
    const x = solve[kind](d, k);
    if (Number.isInteger(x) && x >= 2 && x <= (T ? 10 : 15) && !alsoTrue({ kind, d, k })) out.push([d, k]);
  }
  return [kind, out];
}));
export function make(r = Math.random, kind = 'LONG', key = 't1') {
  const [d, k] = CARDS[kind][ri(r, 0, CARDS[kind].length - 1)];
  return build(kind, d, k, shuffle(r, ORDER), key);
}
export const FIXED = [(key) => build('LONG', 4, 6, ['WR', 'RR', 'RW', 'WW'], key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, KINDS, WEIGHTS), make, 't'), FIXED); }

/* step 1 */
export function wrong1(it, said) {
  if (said[0] === 'W') {
    if (it.kind === 'LONG') return `בסיפור האורך גדול ב-[[${it.d}]], לא פי [[${it.d}]]`;
    if (it.kind === 'TIMES') return `בסיפור האורך גדול פי [[${it.d}]], לא ב-[[${it.d}]]`;
    return 'בסיפור הרוחב קטן מהאורך, ולכן מחסרים';
  }
  return `[[x + ${it.k}]] הוא סכום של צלעות, לא שטח`;
}
/* step 2 */
export const line2 = (it) => (it.kind === 'TIMES' ? 'כופלים ומעבירים הכול לאגף שמאל:' : 'פותחים סוגריים ומעבירים הכול לאגף שמאל:');
export function msg2(it, v) {
  const { kind, d, k, B } = it, own = kind === 'LONG' ? d : kind === 'SHORT' ? -d : 0; // own: the x term the left side had
  if (own && v === own) return `חסר האיבר [[${k}x]] מאגף ימין`;
  if (v === -B || v === own + k) return MOVE_SIGN;
  if (own && v === -k) return `חסר האיבר [[${own}x]] מפתיחת הסוגריים`;
  return own ? TEXT.gen : `מעבירים את [[${k}x]] לאגף שמאל`;
}
export const check2 = (it, vals) => slotBoxes([it.B], vals, ([v]) => [msg2(it, v)]);
export const solved2 = (it) => `[[${it.quad} = 0]]`;
/* step 3 */
export const valueAt = (it, x) => valAt([it.a, it.B, 0], x);
export const check3 = (it, vals) => fitBoxes(it.x, 0, vals, SIDE_POS, (v) => subMsg(v, valueAt(it, v), 0));
export const solved3 = (it) => `[[x = ${it.x}]] מתאים, ו-[[x = 0]] נפסל`;
export const lesson = (it) => `מוציאים גורם משותף: [[${term(it.a, 'x')}(x - ${it.x}) = 0]], ולכן [[x = 0]] או [[x = ${it.x}]], ורק [[x = ${it.x}]] מתאים, כי ${SIDE_POS}`;
