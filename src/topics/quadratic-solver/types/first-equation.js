/* "קודם המשוואה" (qtypes qs-6-1-b), chapter "6. שאלות מילוליות"; UI ./FirstEquation.jsx.
   Two numbers, the bigger one larger by d (d = 1: consecutive), x = the smaller one. Step 1 the equation (choice of 4,
   shuffled), step 2 its two solutions, step 3 which pairs of numbers answer the question (choice).
   Kinds 1 : 1: PROD their product is N, SQ the sum of their squares is N. Half of the cards ask for positive numbers,
   half for whole numbers (independent of the kind). s ∈ 2..12, d ∈ {1, 1, 1, 2, 3, 4}, N ≤ 200; a card where a root of
   the right equation also solves a wrong option is redrawn.
   Sulaiman's own card (consecutive whole numbers, product 72) is dealt once among the first 8.
   Shortcuts: step 1 blind 25%, "always the product" 50%; step 3 blind 50% (the third option is never right).
   Pure logic, no React. Tests: first-equation.test.mjs */
import { num, bag, deckOf, withFixed, ri, pick, shuffle, roots, X2 } from './qs-kit.js';

export const TEXT = {
  title: 'קודם המשוואה', mark: 'נסמן ב-[[x]] את המספר הקטן',
  label1: '1. המשוואה', ask1: 'איזו משוואה מתאימה לסיפור?', label2: '2. פותרים', label3: '3. מהם המספרים?', ask3: 'מה התשובה לשאלה?',
};
const lefts = (d) => ({ PROD: `x(x + ${d})`, SQ: `x^2 + (x + ${d})^2`, SUM: `x + (x + ${d})`, ONE: `x^2 + ${d}` });
const VAL = { PROD: (x, d) => x * (x + d), SQ: (x, d) => x * x + (x + d) ** 2, SUM: (x, d) => 2 * x + d, ONE: (x, d) => x * x + d };

function build(kind, pos, s, d, order, key) {
  const N = VAL[kind](s, d), L = lefts(d), w = pos ? 'חיוביים' : 'שלמים';
  const text = d === 1
    ? (kind === 'PROD' ? `המכפלה של שני מספרים ${w} עוקבים היא [[${N}]]` : `סכום הריבועים של שני מספרים ${w} עוקבים הוא [[${N}]]`)
    : `שני מספרים ${w}: האחד גדול מהשני ב-[[${d}]], ו${kind === 'PROD' ? 'המכפלה שלהם היא' : 'סכום הריבועים שלהם הוא'} [[${N}]]`;
  return {
    key, kind, pos, s, d, N, roots: [s, -(s + d)], left: L[kind], text, mark: `מהם המספרים? ${TEXT.mark}`,
    opts: order.map((k) => ({ key: k, text: `[[${L[k]} = ${N}]]` })), sig: `${kind}|${s}|${d}`,
  };
}
export function make(r = Math.random, kind = 'PROD|POS', key = 'e1') {
  const [k, w] = kind.split('|');
  for (let t = 0; t < 400; t++) {
    const s = ri(r, 2, 12), d = pick(r, [1, 1, 1, 2, 3, 4]), N = VAL[k](s, d);
    if (N > 200) continue;
    if (['PROD', 'SQ', 'SUM', 'ONE'].some((o) => o !== k && [s, -(s + d)].some((x) => VAL[o](x, d) === N))) continue;
    return build(k, w === 'POS', s, d, shuffle(r, ['PROD', 'SQ', 'SUM', 'ONE']), key);
  }
  return build('PROD', false, 8, 1, ['SUM', 'PROD', 'SQ', 'ONE'], key);
}
export const FIXED = [(key) => build('PROD', false, 8, 1, ['SUM', 'PROD', 'SQ', 'ONE'], key)];
export function makeDeck(r = Math.random) {
  const k = bag(r, ['PROD', 'SQ']), w = bag(r, ['POS', 'WHOLE']);
  return withFixed(r, deckOf(r, () => `${k()}|${w()}`, make, 'e'), FIXED);
}

/* step 1 */
const SAID = { PROD: 'כאן מכפילים את המספרים', SQ: 'כאן מחברים את הריבועים', SUM: 'כאן מחברים את המספרים', ONE: 'כאן הריבוע הוא רק של המספר הקטן' };
export const wrong1 = (it, said) => `${SAID[said]}, ובסיפור ${it.kind === 'PROD' ? 'מכפילים את שני המספרים' : 'מחברים את הריבועים של שני המספרים'}`;
export const why1 = (it) => `[[x]] הוא המספר הקטן, ו-[[x + ${it.d}]] הוא המספר הגדול`;

/* step 2 */
export const rows2 = X2;
export const valueAt = (it, x) => VAL[it.kind](x, it.d);
export const check2 = (it, vals) => roots(it.roots, vals, (x) => valueAt(it, x), it.N,
  (i, v) => (v === it.s + it.d || v === -it.s ? 'זה המספר הגדול מבין השניים, ו-[[x]] הוא המספר הקטן' : null));
export const solved2 = (it) => `[[x = ${it.roots[0]}]] או [[x = ${it.roots[1]}]]`;

/* step 3 */
export function opts3(it) {
  const { s, d } = it, b = s + d, two = `[[${s}]] ו-[[${b}]]`;
  return [
    { key: 'ONE', text: `רק ${two}` },
    { key: 'BOTH', text: `${two}, וגם [[-${b}]] ו-[[-${s}]]` },
    { key: 'OFF', text: `${two}, וגם [[-${b}]] ו-[[-${b + d}]]` },
  ];
}
export const right3 = (it) => (it.pos ? 'ONE' : 'BOTH');
export const why3 = (it) => (it.pos ? 'השאלה מבקשת מספרים חיוביים' : 'גם מספרים שליליים הם מספרים שלמים');
export function wrong3(it, said) {
  if (it.pos) return why3(it);
  if (said !== 'OFF') return why3(it);
  return it.d === 1 ? `[[x]] הוא המספר הקטן: אחרי [[-${it.s + 1}]] בא [[-${it.s}]]` : `[[x]] הוא המספר הקטן, והמספר שגדול מ-[[-${it.s + it.d}]] ב-[[${it.d}]] הוא [[-${it.s}]]`;
}
export const lesson = (it) => (it.pos
  ? `הפתרון [[x = ${num(it.roots[1])}]] נפסל, כי השאלה מבקשת מספרים חיוביים`
  : `לשני הפתרונות יש זוג מספרים, כי השאלה מבקשת מספרים שלמים, לא רק חיוביים`);
