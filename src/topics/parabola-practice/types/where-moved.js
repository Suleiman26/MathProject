/* "לאן היא זזה?" (qtypes pp-2-2-e), chapter "2. הזזות של פרבולה", group "הזזה אופקית" (sort plan 2026-12-21, batch 2).
   y = x^2 moved in ONE direction; six formulas, four boxes: right / left / up / down.
   Cards: (x - p)^2, (x + p)^2, x^2 + k, x^2 - k, k + x^2; p, k in 1..9. 2–4 of the six have the number in the brackets, and
   in every round the same number stands once inside and once outside. Then "minus → left or down, plus → right or up"
   fails on every card with brackets. Chapter 2 never says "קודקוד" (board #140): the messages talk about the lowest point.
   Pure logic, no React. Tests: ./where-moved.test.mjs */
import { pick, shuffle, deckOf } from './pp-kit.js';
import { firstThen } from '../../../components/sort/sort-core.js';

export const TEXT = {
  title: 'לאן היא זזה?',
  label: 'כיוון ההזזה',
  ask: 'לאן זזה הפרבולה [[y = x^2]]? מיינו בלי לצייר',
  lesson: 'מספר בתוך הסוגריים מזיז לצדדים, למקום שבו הסוגריים מתאפסים. מספר מחוץ לריבוע מזיז למעלה או למטה',
};
/** on the screen (right to left): right | left over up | down, so the first two stand on their own sides */
export const BOXES = [{ id: 'right', title: 'ימינה' }, { id: 'left', title: 'שמאלה' }, { id: 'up', title: 'למעלה' }, { id: 'down', title: 'למטה' }];

/** dir, n = 1..9; flip: k + x^2 */
export function card(dir, n, flip) {
  const math = { right: `y = (x - ${n})^2`, left: `y = (x + ${n})^2`, up: flip ? `y = ${n} + x^2` : `y = x^2 + ${n}`, down: `y = x^2 - ${n}` }[dir];
  const v = { right: [n, 0], left: [-n, 0], up: [0, n], down: [0, -n] }[dir];
  return { math, box: dir, n, v, inside: v[1] === 0, note: `[[(${v[0]}, ${v[1]})]]` };
}
const round = (key, cards) => ({ key, cards: cards.map((c, i) => ({ ...c, id: `k${i}` })), sig: cards.map((c) => c.math).sort().join('|') });
const num9 = (r) => 1 + Math.floor(r() * 9);

export function make(r = Math.random, key = 'wm1') {
  for (;;) {
    const twin = num9(r), ins = pick(r, [2, 3, 3, 4]);
    const inn = () => pick(r, ['right', 'left']), out = () => pick(r, ['up', 'down']);
    const list = [];
    for (let i = 0; i < 6; i++) {
      const inside = i < ins, n = i === 0 || i === ins ? twin : num9(r);
      list.push(card(inside ? inn() : out(), n, r() < 0.4));
    }
    // no card twice, also not as x^2 + 3 and 3 + x^2
    if (new Set(list.map((c) => String(c.v))).size < 6) continue;
    return round(key, shuffle(r, list));
  }
}
/** Sulaiman's example */
export const FIRST = [round('first', [card('right', 4), card('left', 1), card('down', 4), card('left', 5), card('right', 2), card('up', 1)])];
export const makeDeck = (r = Math.random) => firstThen(FIRST, deckOf(make, r, 'wm'));

export function why(c, said) {
  const side = said === 'right' || said === 'left';
  if (c.inside) {
    if (!side) return 'המספר נמצא בתוך הסוגריים, ולכן הוא מזיז לצדדים ולא משנה את הגובה';
    return `הנקודה הנמוכה נמצאת במקום שבו הסוגריים מתאפסים: [[x ${c.v[0] > 0 ? '-' : '+'} ${c.n} = 0]]`;
  }
  if (side) return 'המספר נמצא מחוץ לריבוע, ולכן הוא משנה את הגובה ולא מזיז לצדדים';
  return `הנקודה הנמוכה היא כש-[[x = 0]], ושם [[y = ${c.v[1]}]]`;
}
export const spec = (it) => ({ cards: it.cards, boxes: BOXES, why });
