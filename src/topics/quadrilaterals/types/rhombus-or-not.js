/* qtype qd-3-1-e "מעוין או לא?": six cards, each the four angles of a quadrilateral. Can it be a rhombus? In a rhombus opposite angles are
   equal, and four such angles always make one (four right angles: a square, which is a rhombus too). Every card adds up to 360°, and every round
   holds the same four numbers in two orders, one that can and one that cannot. Pure, no React. Screen: ./RhombusOrNot.jsx */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { card, deg, SHARP } from './four-angles.js';

export const TEXT = {
  title: 'מעוין או לא?', label: 'מיון הכרטיסים',
  text: 'בכל כרטיס ארבע הזוויות של מרובע אחר. כל זווית כתובה בפינה שלה, כמו האותיות בציור הקטן.',
  ask: 'האם מרובע עם הזוויות האלה יכול להיות מעוין?',
  lesson: 'במעוין כל שתי זוויות נגדיות שוות, ולכן חשוב איזו זווית נמצאת מול איזו',
};
export const BOXES = [{ id: 'yes', title: 'יכול להיות מעוין' }, { id: 'no', title: 'לא יכול' }];
const turn = (r, x) => (r() < 0.5 ? [x, 180 - x] : [180 - x, x]);
const SQUARE = 'זה ריבוע, וגם ריבוע הוא מעוין';
export const MAKE = {
  yes: ([x, y]) => card([x, y, x, y], 'yes', { kind: 'yes' }),
  square: () => card([90, 90, 90, 90], 'yes', { kind: 'square', note: SQUARE }),
  near: ([x, y]) => card([x, x, y, y], 'no', { kind: 'near' }),                 // equal neighbours
  mirror: ([x, y]) => card([x, y, y, x], 'no', { kind: 'mirror' }),
  one: ([x, y], r, i = 1) => {                                                         // one opposite pair is equal, the other is not
    const d = pick(r, [10, 15, 20, 25, 30].filter((k) => y + k < 165 && y - k > 25 && y - k !== x && y + k !== x)), s = r() < 0.5 ? d : -d;
    return card(i || r() < 0.5 ? [x, y + s, x, y - s] : [y + s, x, y - s, x], 'no', { kind: 'one' });
  },
};
const SPLITS = ['2', '3', '3', '4'];
export function makeCard(r, split, key) {
  const nYes = Number(split), xs = shuffle(r, SHARP).map((x) => turn(r, x)), out = [];
  // always one card with only ∢A = ∢C and one with ∢A + ∢B = 180°: checking a single pair never solves a round
  const twin = nYes === 4 ? 'mirror' : pick(r, ['near', 'mirror']), ones = [1, 0];
  out.push(MAKE.yes(xs[0]), MAKE[twin](r() < 0.5 ? xs[0] : [xs[0][1], xs[0][0]]));   // the same four numbers, two orders
  let i = 1;
  if (r() < 0.4) out.push(MAKE.square());
  while (out.filter((c) => c.box === 'yes').length < nYes) out.push(MAKE.yes(xs[i++]));
  const rest = ['one', twin === 'near' ? 'mirror' : 'near']; rest.push(pick(r, ['one', 'near', 'mirror']));
  while (out.length < 6) { const m = rest.shift(); out.push(MAKE[m](xs[i++], r, m === 'one' ? ones.shift() : 0)); }
  const cards = shuffle(r, out).map((c, k) => ({ id: `c${k}`, ...c }));
  return { key, split, cards, sig: cards.map((c) => c.v.join()).sort().join('/') };
}
/** a true reason: which opposite angles differ, or that both pairs are equal */
export function why(c) {
  const [A, B, C, D] = c.v;
  if (c.kind === 'square') return `כל הזוויות ישרות. ${SQUARE}`;
  if (c.box === 'yes') return 'שני הזוגות של הזוויות הנגדיות שווים: [[∢A = ∢C]] וגם [[∢B = ∢D]]';
  return A !== C ? `[[∢A]] ו-[[∢C]] נגדיות, והן שונות: ${deg(A)} ו-${deg(C)}` : `[[∢B]] ו-[[∢D]] נגדיות, והן שונות: ${deg(B)} ו-${deg(D)}`;
}
/** Sulaiman's three cards first, with three more */
const HIS = [card([70, 110, 70, 110], 'yes', { kind: 'yes' }), card([70, 70, 110, 110], 'no', { kind: 'near' }), card([60, 100, 60, 140], 'no', { kind: 'one' }),
  card([90, 90, 90, 90], 'yes', { kind: 'square', note: SQUARE }), card([80, 100, 100, 80], 'no', { kind: 'mirror' }), card([125, 55, 125, 55], 'yes', { kind: 'yes' })];
export function makeDeck(r = Math.random) {
  const deal = deckOf(r, bag(r, SPLITS), makeCard, 'rn'); let first = true;
  return () => { if (!first) return deal(); first = false; return { key: 'rn-his', split: '3', cards: HIS.map((c, i) => ({ id: `c${i}`, ...c })), sig: 'his' }; };
}
/** 'stack': the first name is too long for half a phone */
export const spec = (it) => ({ cards: it.cards, boxes: BOXES, why, layout: 'stack' });
