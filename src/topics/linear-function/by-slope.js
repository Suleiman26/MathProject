/* "מיינו לפי שיפוע" (qtypes lf-7-1-e), tab "תרגול נוסף" of chapter "7. סידור וזיהוי" (sort plan 2026-12-21, batch 2).
   Six equations that are not in the form y = mx + b, three boxes: slope k, -k, 1/k (k = 2, 3, 4). Pure logic, no React.
   Tests: node --test src/topics/linear-function/by-slope.test.mjs
     slope k     left  y - 2x = 1     mul  2y = 4x - 6      neg  2x - y = 5   (y with a minus)
     slope -k    left  y + 2x = 5     all  4x + 2y = 1      flip 2y = 6 - 4x
     slope 1/k   mul   2y = x + 4     neg  x - 2y = 3       all  4y - 2x = 8
   b is never needed, so it may be a fraction. Every message names the FIRST missing move. The "neg" cards have their own
   (Fable MUST: "move x, its sign turns" alone would send 2x - y = 5 to the box -2: y has a minus too).
   Every round: a card where the number next to x as written is the slope of another box, and k seen on a card whose
   slope is not k. A box is empty on about 1 round in 10. */
import { ri, pick, shuffle, sumStr, fracStr } from './more-kit.js';
import { firstThen } from '../../components/sort/sort-core.js';

export const TEXT = {
  title: 'מיינו לפי שיפוע',
  label: 'מיון לפי השיפוע',
  ask: 'מה השיפוע של כל ישר?',
  lesson: 'את השיפוע קוראים רק אחרי שמגיעים לצורה [[y = mx + b]]: קודם מעבירים, אחר כך מחלקים',
};
export const boxesOf = (k) => [
  { id: 'pos', title: `[[m = ${k}]]` }, { id: 'neg', title: `[[m = -${k}]]` }, { id: 'part', title: `[[m = {1|${k}}]]` },
];
const FORMS = { pos: ['left', 'mul', 'neg'], neg: ['left', 'all', 'flip'], part: ['mul', 'neg', 'all'] };
const side = (...t) => sumStr(t);

/** box, form, k, j (the number the equation was multiplied by), c (the free number) */
export function card(box, form, k, j, c) {
  const note = `[[m = ${box === 'part' ? fracStr(1, k) : box === 'neg' ? -k : k}]]`;
  const eq = {
    'pos left': [`${side([1, 'y'], [-k, 'x'])} = ${c}`, { move: `${-k}x` }],
    'pos mul': [`${j}y = ${side([j * k, 'x'], [c, ''])}`, { by: j, x: `${j * k}x` }],
    'pos neg': [`${side([k, 'x'], [-1, 'y'])} = ${c}`, { move: `${k}x`, minus: -1 }],
    'neg left': [`${side([1, 'y'], [k, 'x'])} = ${c}`, { move: `${k}x` }],
    'neg all': [`${side([j * k, 'x'], [j, 'y'])} = ${c}`, { move: `${j * k}x`, by: j }],
    'neg flip': [`${j}y = ${side([c, ''], [-j * k, 'x'])}`, { by: j, x: `${-j * k}x` }],
    'part mul': [`${k}y = ${side([1, 'x'], [c, ''])}`, { by: k, x: 'x' }],
    'part neg': [`${side([1, 'x'], [-k, 'y'])} = ${c}`, { move: 'x', minus: -k }],
    'part all': [`${side([j * k, 'y'], [-j, 'x'])} = ${c}`, { move: `${-j}x`, by: j * k }],
  }[`${box} ${form}`];
  return { math: eq[0], ...eq[1], box, form, note };
}
const round = (k, cards) => ({ k, cards: cards.map((c, i) => ({ ...c, id: `k${i}` })), sig: `${k}:${cards.map((c) => c.math).sort().join('|')}` });
const SPLITS = [[2, 2, 2], [2, 2, 2], [1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1], [0, 3, 3], [3, 0, 3], [3, 3, 0]];

export function make(r = Math.random) {
  for (;;) {
    const k = pick(r, [2, 2, 3, 3, 4]);
    let split = pick(r, SPLITS);
    if (split.includes(0) && r() < 0.6) split = [2, 2, 2];
    const out = Object.keys(FORMS).flatMap((box, b) => shuffle(r, FORMS[box]).slice(0, split[b]).map((form) => {
      const j = k < 4 && box !== 'part' && r() < 0.35 ? 3 : 2;
      const c = ri(r, 1, 9) * (form === 'flip' || r() < 0.55 ? 1 : -1);
      return card(box, form, k, j, c);
    }));
    if (out.some((c) => c.math.length > 12) || new Set(out.map((c) => c.math)).size < 6 || !out.some((c) => c.form === 'left')) continue;
    return round(k, shuffle(r, out));
  }
}
/** Sulaiman's example */
export const FIRST = [round(2, [
  card('pos', 'left', 2, 2, 1), card('neg', 'all', 2, 2, 1), card('part', 'mul', 2, 2, 4),
  card('pos', 'mul', 2, 2, -6), card('part', 'neg', 2, 2, 3), card('neg', 'left', 2, 2, 5),
])];

/** the first missing move of the card, whatever box it is in */
export function why(c) {
  if (c.minus) return `לפני [[y]] יש ${c.minus === -1 ? 'מינוס' : `[[${c.minus}]]`}: אחרי שמעבירים את [[${c.move}]], מחלקים את כל האיברים במספר [[${c.minus}]]`;
  if (c.move && c.by) return `קודם מעבירים את [[${c.move}]] לאגף השני, והסימן שלו מתהפך. אחר כך מחלקים את כל האיברים ב-[[${c.by}]]`;
  if (c.move) return `האיבר [[${c.move}]] עוד באותו אגף עם [[y]], וכשמעבירים אותו הסימן שלו מתהפך`;
  return `ליד [[y]] יש [[${c.by}]]: מחלקים ב-[[${c.by}]] את כל האיברים, גם את [[${c.x}]]`;
}
export const spec = (it) => ({ cards: it.cards, boxes: boxesOf(it.k), why });
export const deck = (deal) => firstThen(FIRST, deal);
