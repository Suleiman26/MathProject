/* "ארבעה ציורים" (qtypes ineq-2-1-d with ineq-2-2-f), chapter "2. ציר מספרים" (batch M2; plan-match.md + Fable's review).
   Boxes = four small rays from the same number n (1..20): left / right, empty / full circle. Six cards:
     2 or 4 inequalities, exactly half of them with the number first (x < 2, 2 > x, 2 <= x …), so "the sign is an arrow" and its
       mirror are right on half of them, never on a round;
     the rest words, from the sentences of live ineq-2-1-b (./words-sign.js PHRASES), about three quarters of them with n itself.
   A reason is a witness: a number that fits the card and is not coloured in the chosen drawing, or n itself and the circle.
   Pure logic, no React. Tests: ./four-rays.test.mjs */
import { ri, shuffle, pick, relStr, isLeft, isClosed, holds, RELS } from './iq-kit.js';
import { PHRASES } from './words-sign.js';
import { splitBoxes, firstThen, MATCH_NOTE } from '../../components/sort/sort-core.js';

export const TEXT = {
  title: 'ארבעה ציורים', label: 'מיון הכרטיסים', ask: 'איזה ציור מתאים לכל כרטיס?', hint: MATCH_NOTE,
  lesson: 'קודם הכיוון: אילו מספרים מתאימים, הקטנים או הגדולים. אחר כך העיגול: מלא כשהמספר עצמו מתאים, וריק כשהוא לא מתאים',
};
/** the boxes as they lie: left rays on the left, empty circles above */
export const ORDER = ['lt', 'gt', 'le', 'ge'];
const FLIPPED = { lt: (n) => `${n} > x`, le: (n) => `${n} >= x`, gt: (n) => `x > ${n}`, ge: (n) => `x >= ${n}` };
/** every card of a ray: { math, first: the number comes first } or { text } */
export const forms = (rel, n) => [
  { math: relStr(rel, n), first: !isLeft(rel) }, { math: FLIPPED[rel](n), first: isLeft(rel) },
  ...PHRASES[rel].map((f) => ({ text: f(n).replace(/^הוא /, '') })),
].map((c) => ({ ...c, box: rel, n, ...(c.math === relStr(rel, n) ? {} : { note: `[[${relStr(rel, n)}]]` }) }));

const round = (n, cards) => ({ n, cards: cards.map((c, i) => ({ ...c, id: `k${i}` })), sig: `${n}|${cards.map((c) => c.math || c.text).sort().join()}` });
export function make(r = Math.random) {
  const n = ri(r, 1, 20), signs = pick(r, [2, 4]);
  // how many of the word cards are strict: 1 in 4 on average
  const strict = signs === 4 ? pick(r, [0, 0, 0, 1, 1]) : pick(r, [0, 1, 1, 2]);
  for (;;) {
    const k = splitBoxes(r, RELS, 6), cards = RELS.flatMap((b) => shuffle(r, forms(b, n)).slice(0, k[b]));
    const s = cards.filter((c) => c.math), w = cards.filter((c) => c.text);
    if (cards.length !== 6 || s.length !== signs || s.filter((c) => c.first).length !== signs / 2) continue;
    if (w.filter((c) => !isClosed(c.box)).length !== strict) continue;
    return round(n, shuffle(r, cards));
  }
}
/** his four inequalities (number 2) and two of his sentences */
const F = (rel, i) => forms(rel, 2)[i];
export const FIRST = [round(2, [F('le', 0), F('gt', 0), F('ge', 2), F('lt', 0), F('le', 3), F('ge', 0)])];

const SIDE = { true: 'שמאלה', false: 'ימינה' };
export const boxesOf = (it) => ORDER.map((rel) => ({ id: rel, title: `קו צבוע ${SIDE[isLeft(rel)]} מ-[[${it.n}]], עיגול ${isClosed(rel) ? 'מלא' : 'ריק'}` }));
/** a number that fits the card: 0 on the left, the next ten on the right */
export const witness = (rel, n) => (isLeft(rel) ? 0 : 10 * Math.floor(n / 10) + 10);
export function why(c, said) {
  const fits = (v, yes) => `המספר [[${v}]] ${yes ? '' : 'לא '}${c.text ? `מתאים למילים ״${c.text}״` : 'מקיים את אי-השוויון'}`;
  if (isLeft(c.box) !== isLeft(said)) return `${fits(witness(c.box, c.n), true)}, ובציור שבחרתם הוא לא צבוע`;
  return `${fits(c.n, isClosed(c.box))}, ובציור שבחרתם העיגול ${isClosed(said) ? 'מלא' : 'ריק'}`;
}
export { holds };
export const spec = (it) => ({ cards: it.cards, boxes: boxesOf(it), why, ltr: true });
export function makeDeck(r = Math.random) {
  let n = 0, last = '';
  return firstThen(FIRST, () => { let it; do { it = make(r); } while (it.sig === last); last = it.sig; return { ...it, key: `c${++n}` }; });
}
