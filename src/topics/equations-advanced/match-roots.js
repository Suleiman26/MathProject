/* "משוואה ופתרונות" (qtypes ea-6-4-e), chapter 6 "הכל יחד", tab "תרגול נוסף" (batch M1; plan-match.md + Fable's review).
   One number k = 2..9 in the whole round. Boxes: k and −k · only k · 0 and k · no solution. Six equations that look alike;
   always at least one square of a difference that is NOT written as one. Forms per box (sq = k²; a = 2..9):
     PM    x² = sq · x² − sq = 0 · x² + a = sq + a · sq − x² = 0 · (x − k)(x + k) = 0
     ONE   (x − k)² = 0 · x² + sq = 2kx · 2kx − x² = sq · x² − 2kx = −sq
     ZK    x² = kx · x² − kx = 0 · kx − x² = 0 · x(x − k) = 0
     NONE  x² + sq = 0 · x² = −sq · a − x² = sq + a · x² + sq + a = a
   A reason puts one number of the chosen box (or a missing one) into the card's own two sides. Pure logic, no React.
   Tests: node --test src/topics/equations-advanced/match-roots.test.mjs */
import { ri, pick, sidesMsg, valAt } from './more-kit.js';
import { roundOf, matchDeck } from './match-kit.js';
import { splitBoxes, MATCH_NOTE } from '../../components/sort/sort-core.js';

export const TEXT = {
  title: 'משוואה ופתרונות',
  label: 'מיון המשוואות',
  ask: `מה הפתרונות של כל משוואה?`,
  hint: MATCH_NOTE,
  lesson: 'מציבים כל מספר בשני האגפים: אם הם שווים, הוא פתרון. ריבוע של מספר אף פעם לא שלילי',
};
export const IDS = ['PM', 'ONE', 'ZK', 'NONE'];
export const boxesOf = (k) => [
  { id: 'PM', title: `[[${k}]] וגם [[-${k}]]` }, { id: 'ONE', title: `רק [[${k}]]` },
  { id: 'ZK', title: `[[0]] וגם [[${k}]]` }, { id: 'NONE', title: 'אין פתרון' },
];
/** every form of a box: { box, math, l, r (the two sides, coefficients), note } */
export function forms(box, k, a) {
  const sq = k * k, eq = (math, l, r, note) => ({ box, k, math, l, r, note });
  if (box === 'PM') {
    const n = `[[x^2 = ${sq}]]`;
    return [
      eq(`x^2 = ${sq}`, [1, 0, 0], [sq], `[[(-${k})^2 = ${sq}]]`),
      eq(`x^2 - ${sq} = 0`, [1, 0, -sq], [0], n),
      eq(`x^2 + ${a} = ${sq + a}`, [1, 0, a], [sq + a], n),
      eq(`${sq} - x^2 = 0`, [-1, 0, sq], [0], n),
      eq(`(x - ${k})(x + ${k}) = 0`, [1, 0, -sq], [0], n),
    ];
  }
  if (box === 'ONE') {
    const n = `[[(x - ${k})^2 = 0]]`;
    return [
      eq(`(x - ${k})^2 = 0`, [1, -2 * k, sq], [0], `[[x - ${k} = 0]]`),
      eq(`x^2 + ${sq} = ${2 * k}x`, [1, 0, sq], [2 * k, 0], n),
      eq(`${2 * k}x - x^2 = ${sq}`, [-1, 2 * k, 0], [sq], n),
      eq(`x^2 - ${2 * k}x = -${sq}`, [1, -2 * k, 0], [-sq], n),
    ];
  }
  if (box === 'ZK') {
    const n = `[[x(x - ${k}) = 0]]`;
    return [
      eq(`x^2 = ${k}x`, [1, 0, 0], [k, 0], n),
      eq(`x^2 - ${k}x = 0`, [1, -k, 0], [0], n),
      eq(`${k}x - x^2 = 0`, [-1, k, 0], [0], n),
      eq(`x(x - ${k}) = 0`, [1, -k, 0], [0], `[[x = 0]] או [[x = ${k}]]`),
    ];
  }
  const n = `[[x^2 = -${sq}]]`;
  return [
    eq(`x^2 + ${sq} = 0`, [1, 0, sq], [0], n),
    eq(`x^2 = -${sq}`, [1, 0, 0], [-sq], 'ריבוע אף פעם לא שלילי'),
    eq(`${a} - x^2 = ${sq + a}`, [-1, 0, a], [sq + a], n),
    eq(`x^2 + ${sq + a} = ${a}`, [1, 0, sq + a], [a], n),
  ];
}
const draw = (r, arr, n) => { const left = [...arr], out = []; while (out.length < n) out.push(left.splice(Math.floor(r() * left.length), 1)[0]); return out; };
export function make(r = Math.random) {
  const k = ri(r, 2, 9);
  for (;;) {
    const n = splitBoxes(r, IDS, 6);
    if (!n.ONE) continue;
    const cards = IDS.flatMap((b) => draw(r, forms(b, k, pick(r, [2, 3, 5, 6, 7, 8].filter((v) => v !== k))), n[b]));
    if (!cards.some((c) => c.box === 'ONE' && !c.math.startsWith('('))) continue;
    return roundOf(r, { k }, cards);
  }
}
/** Sulaiman's four equations and two more */
const F = (b, i) => forms(b, 4, 5)[i];
export const FIRST = [roundOf(null, { k: 4 }, [F('PM', 1), F('ONE', 1), F('ZK', 1), F('NONE', 0), F('PM', 2), F('ONE', 0)])];

const same = (v, also) => `${also ? 'גם ' : ''}בהצבה של [[x = ${v}]] שני האגפים שווים`;
const sides = (c, v) => sidesMsg(v, valAt(c.l, v), valAt(c.r, v));
export function why(c, said) {
  const { k } = c;
  if (c.box === 'NONE') return `כדי שהאגפים יהיו שווים, [[x^2]] צריך להיות [[-${k * k}]], וריבוע של מספר אף פעם לא שלילי`;
  if (said === 'NONE') return same(k);
  if (said === 'ONE') return same(c.box === 'PM' ? -k : 0, true);
  return sides(c, said === 'PM' ? -k : 0);
}
export const spec = (it) => ({ cards: it.cards, boxes: boxesOf(it.k), why, layout: 'stack' });
export const makeDeck = (r = Math.random) => matchDeck(FIRST, make, r);
