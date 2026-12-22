/* "איך זה מתפרק?" (qtypes ea-7-3-e "ארבע שיטות, ארבע קופסאות"), chapter "6 — הכל יחד" (batch S3; plan-sort-ideas.md + Fable's review).
   Five equations x^2 + bx + c = 0, never written that way: something is still on the other side. Boxes = what comes out when all is
   on one side and factored. The box names make every card fit exactly ONE box (Fable MUST: "two brackets" alone would also take
   (x - 5)(x + 5) and (x - 5)^2): the last one says trinomial AND different brackets.
     CF  x^2 - px        גורם משותף                      DS  x^2 - k²     הפרש ריבועים (a word of chapter 3)
     SQ  (x - k)^2       סוגריים בריבוע                  TR  (x + m)(x + n), m ≠ ±n   טרינום עם שני סוגריים שונים
   The five ways to write a card are the same for every box, so what is on the screen (three terms, a free number, an x) is not yet
   what comes out: x^2 + 6 = 5x + 6 is a common factor, x^2 + 3x = 3x + 25 a difference of squares, x^2 + 10 = 6x + 1 a square.
     num   x^2 + c = -bx        right  x^2 = -bx - c        far  x^2 + bx = -c
     both  x^2 + (c + e) = -bx + e                          xs   x^2 + ux = vx - c   (u - v = b)
   Every round has a square and a trinomial that nearly is one (a free number ± k²: x^2 + 16 = 10x).
   Next to the live ea-6-3-d (four given products, only the signs differ): here every equation has its own numbers and the question is
   the KIND. A reason shows the equation in order and why the CHOSEN box does not fit; never the right one. Pure logic, no React.
   Tests: node --test src/topics/equations-advanced/how-factors.test.mjs */
import { num, poly, factor, term } from '../new/core.js';
import { ri, nz, pick, shuffle } from './more-kit.js';
import { roundOf, matchDeck } from './match-kit.js';
import { splitBoxes, MATCH_NOTE } from '../../components/sort/sort-core.js';

export const TEXT = {
  title: 'איך זה מתפרק?',
  label: 'מיון המשוואות',
  ask: 'העבירו הכול לאגף אחד. איך מתפרק הביטוי שמתקבל?',
  hint: MATCH_NOTE,
  lesson: 'קודם מעבירים הכול לאגף אחד ומכנסים. רק אז רואים איך הביטוי מתפרק',
};
export const BOXES = [{ id: 'CF', title: 'גורם משותף' }, { id: 'DS', title: 'הפרש ריבועים' }, { id: 'SQ', title: 'סוגריים בריבוע' }, { id: 'TR', title: 'טרינום עם שני סוגריים שונים' }];
export const IDS = BOXES.map((b) => b.id);
export const FORMS = ['num', 'right', 'far', 'both', 'xs'];

const isSq = (v) => Number.isInteger(Math.sqrt(Math.abs(v)));
/** b, c of x^2 + bx + c = (x + m)(x + n) */
const boxFor = (m, n) => (m * n === 0 ? 'CF' : m === -n ? 'DS' : m === n ? 'SQ' : 'TR');
/** a sum of terms, the zero ones left out */
const side = (...t) => poly(t) || '0';
export function card(form, m, n, { e = 0, v = 0 } = {}) {
  const b = m + n, c = m * n;
  const [l, r] = { num: [[1, 0, c], [-b, 0]], right: [[1, 0, 0], [-b, -c]], far: [[1, b, 0], [-c]], both: [[1, 0, c + e], [-b, e]], xs: [[1, b + v, 0], [v, -c]] }[form];
  const math = `${side(...l)} = ${side(...r)}`;
  const note = m * n === 0 ? `x${factor(m + n)}` : m === n ? `${factor(m)}^2` : `${factor(m)}${factor(n)}`;
  return { form, m, n, b, c, box: boxFor(m, n), near: boxFor(m, n) === 'TR' && isSq(c), l, r, math, note: `[[${note} = 0]]` };
}
/** the numbers of a box: near = a trinomial whose free number is ± a square */
const NEAR = [[1, 4], [1, 9], [2, 8], [4, 9], [-1, 4], [-1, 9], [-2, 8], [-4, 9]];
function numbers(r, box, near) {
  const s = r() < 0.65 ? -1 : 1;
  if (box === 'CF') return [0, s * ri(r, 2, 9)];
  if (box === 'DS') { const k = ri(r, 2, 9); return [-k, k]; }
  if (box === 'SQ') { const k = ri(r, 2, 9); return [s * k, s * k]; }
  if (near) { const [m, n] = pick(r, NEAR); return [s * m, s * n]; }
  for (;;) { const m = nz(r, -9, 9), n = nz(r, -9, 9, [m, -m]); if (!isSq(m * n) && m + n) return [m, n]; }
}
function draw(r, box, near) {
  for (;;) {
    const form = pick(r, FORMS), [m, n] = numbers(r, box, near), b = m + n, c = m * n;
    const e = nz(r, -9, 9, [-c]), v = nz(r, -6, 6, [-b]);
    if (form === 'far' && (!b || !c)) continue;                          // it would be in order already, or the form "right"
    if (form === 'num' && !b) continue;                                  // x^2 - 25 = 0 is in order already
    if (form === 'num' && !c && r() < 0.5) continue;
    return card(form, m, n, { e, v });
  }
}
/** what the numbers and letters on the screen seem to say; it must fail in every round */
const glance = (t) => (!/(?<![\d^])\d+(?![\dx])/.test(t) ? 'CF' : !/x(?!\^)/.test(t) ? 'DS' : [...t.matchAll(/(?<![\d^])(\d+)(?![\dx])/g)].some((m) => isSq(+m[1])) ? 'SQ' : 'TR');
export function make(r = Math.random) {
  for (;;) {
    const k = splitBoxes(r, IDS, 5, { three: 0.2 });
    if (!k.SQ || !k.TR) continue;
    const cards = IDS.flatMap((box) => Array.from({ length: k[box] }, (_, i) => draw(r, box, box === 'TR' && i === 0)));
    if (new Set(cards.map((c) => c.math)).size < 5 || new Set(cards.map((c) => c.note)).size < 5) continue;
    if (cards.filter((c) => c.form === 'both' || c.form === 'xs').length < 3 || cards.every((c) => glance(c.math) === c.box) || cards.some((c) => c.math.replace(/\^/g, '').length > 16)) continue;
    return roundOf(r, {}, cards);
  }
}
/** Sulaiman's four, with something still on the other side, and a near square */
export const FIRST = [roundOf(null, {}, [card('right', 0, -5), card('num', -5, -5), card('far', -2, -3), card('right', -5, 5), card('num', -2, -8)])];

/** why the CHOSEN box does not fit */
export function why(q, said) {
  const { b, c } = q, line = `[[${poly([1, b, c])} = 0]]`;
  const pair = `שני המספרים שהמכפלה שלהם [[${num(c)}]] והסכום שלהם [[${num(b)}]]`;
  const no = {
    CF: 'יש מספר חופשי, ולכן [[x]] לא נמצא בכל האיברים',
    DS: !c ? 'אחרי [[x^2]] בא איבר עם [[x]], ולא מספר: זה לא ריבוע פחות ריבוע' : `יש גם איבר אמצעי, [[${term(b, 'x')}]], ולכן זה לא ריבוע פחות ריבוע`,
    SQ: !c ? 'אין מספר חופשי, וכשפותחים סוגריים בריבוע הוא תמיד מופיע' : !b ? 'אין איבר אמצעי, וכשפותחים סוגריים בריבוע הוא תמיד מופיע' : `${pair} לא שווים זה לזה`,
    TR: !b || !c ? 'יש רק שני איברים, ובטרינום יש שלושה' : `${pair} שווים זה לזה`,
  }[said];
  return `אחרי שמסדרים מקבלים ${line}\n${no}`;
}
export const spec = (it) => ({ cards: it.cards, boxes: BOXES, why, layout: 'stack' });
export const makeDeck = (r = Math.random) => matchDeck(FIRST, make, r);
