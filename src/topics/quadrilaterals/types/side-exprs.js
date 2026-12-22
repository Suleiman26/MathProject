/* qtype qd-2-2-c "צלעות כביטויים": the sides of a rectangle are x and x + k (or 2x + k), its perimeter is given → the equation, x, and then
   the longer side and the area. */
import { draw, para, withAngles, withSides, checkNums, deck, sideId, QUAD } from './qd-kit.js';
import { CM, CM2, near } from './measures.js';
import { lin, cell, specs, veilOf, heightFor, pickOf, fromExpr } from './eq-kit.js';

export const TEXT = {
  title: 'צלעות כביטויים', label1: '1. בונים משוואה ופותרים', label2: '2. הצלע והשטח',
  lesson: 'היקף המלבן הוא פעמיים הסכום של שתי צלעות סמוכות. אחרי שמוצאים את [[x]] מציבים אותו ומחשבים את השטח',
};
export const H = 168;
const RIGHT = Object.fromEntries(QUAD.map((n) => [n, { right: true }]));
/** the two places: the expression, then the length */
export const cellsOf = ({ x, m, k }) => ({ AB: cell('x', String(x)), BC: cell(lin(m, k), String(m * x + k)) });
export const figOf = (q) => { const { x, m, k } = q; return withSides(withAngles(para({ A: 90, ab: x, bc: m * x + k }, { marks: 'none' }), RIGHT), specs(cellsOf(q))); };
/** every rectangle: the sides x and mx + k; never one whose area is its perimeter (or half of it) */
export const LIST = [];
for (const m of [1, 2]) for (let x = 3; x <= 15; x++) for (let k = 1; k <= 10; k++) {
  const b = m * x + k, P = 2 * (x + b), S = x * b;
  if (b <= 30 && b <= 3.4 * x && S !== P && 2 * S !== P) LIST.push({ x, m, k });
}
const heights = new Map();
/** 0 = no clean drawing (kept: the same rectangle is asked for again and again) */
export function heightOf(q) { if (!heights.has(q)) heights.set(q, heightFor(figOf(q), H)); return heights.get(q); }
export function makeCard(r, kind, key) {
  const q = kind === 'his' ? { x: 7, m: 1, k: 3 } : draw(r, LIST.filter((y) => y.m === kind), heightOf);
  const { x, m, k } = q, long = m * x + k, P = 2 * (x + long), S = x * long, e = lin(m, k), sum = lin(m + 1, k);
  const c = { key, kind, x, m, k, long, P, S, fig: figOf(q), sig: `${x},${m},${k}` };
  c.h = heightOf(q);
  // two with a bracket and two without; 2x(…) is as long as the right one and "three sides" has the biggest numbers
  c.pick = pickOf(r, `2(${sum}) = ${P}`, {
    [`${sum} = ${P}`]: 'כאן חיברתם רק שתי צלעות. בהיקף יש ארבע', [`${lin(2 * m + 1, 2 * k)} = ${P}`]: 'כאן חיברתם רק שלוש צלעות. בהיקף יש ארבע',
    [`2x(${e}) = ${P}`]: 'כאן כפלתם את הצלעות זו בזו, כמו בשטח. בהיקף מחברים',
  });
  c.equation = c.pick.right; c.solved = `[[x = ${x}]]`;
  c.text = `הצלעות של המלבן [[ABCD]] הן [[x]] ו-[[${e}]] (בס"מ), וההיקף שלו הוא [[${P}]]\u00a0${CM}. מצאו את הצלע הארוכה ואת השטח`;
  const cells = cellsOf(q);
  c.veil = (n) => veilOf(cells, sideId, n < 2 ? 'start' : 'end');
  c.known = ['AB = x', `BC = ${e}`];
  c.figLabel = `מלבן ABCD. הצלע AB היא x והצלע BC היא ${e}`;
  c.check = checkNums(c, 2, {
    answers: [long, S], names: ['צלע הארוכה', { t: 'שטח', m: true }],
    msg: (i, v) => {
      if (near(v, x + long)) return i ? 'חיברתם את הצלעות. שטח הוא אורך כפול רוחב' : 'זה חצי מההיקף: שתי הצלעות יחד';
      if (near(v, P)) return `זה ההיקף. מחפשים את ${i ? 'השטח' : 'הצלע הארוכה'}`;
      if (!i) return near(v, S) ? 'זה השטח. מחפשים את הצלע הארוכה' : v === x ? 'זו הצלע [[x]], הקצרה. מחפשים את הצלע הארוכה' : fromExpr(v, x, m, k, 'הצלע הארוכה') || `הציבו את [[x]] בביטוי של הצלע הארוכה, [[${e}]]`;
      if (near(v, S / 2)) return 'זה חצי מהשטח. במלבן כופלים אורך ברוחב, בלי לחלק ב-[[2]]';
      if (near(v, 2 * S)) return 'זה פעמיים השטח. במלבן כופלים אורך ברוחב פעם אחת';
      return 'שטח המלבן הוא אורך כפול רוחב';
    },
  });
  c.done = `הצלעות הן [[${x}]] ו-[[${long}]], והשטח הוא [[${x} · ${long} = ${S}]]\u00a0${CM2}`;
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: [1, 2], make: makeCard, prefix: 'se' });
