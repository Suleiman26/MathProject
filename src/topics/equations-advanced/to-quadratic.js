/* "לאיזו ריבועית?" (qtypes ea-5-1-e), chapter 5 "ריבועית עם מכנה", tab "תרגול נוסף" (batch M1; plan-match.md + Fable's review).
   The same two numbers P ≠ Q in all four boxes x² ± Px ± Q = 0, only the signs differ, so the sign is the whole question.
   Six equations x² + Bx + C = 0 divided by x, in 5 arrangements (P = 2..9, Q = 2..12, x² − Px + Q has whole roots):
     A  x + C/x = −B     B  C/x = −B − x     C  x + B = −C/x     D  −B − C/x = x     E  C/x + B = −x
   One message for every wrong box (Fable: it never tells a sign). Pure logic, no React.
   Tests: node --test src/topics/equations-advanced/to-quadratic.test.mjs */
import { ri, shuffle } from './more-kit.js';
import { inOrder, roundOf, matchDeck } from './match-kit.js';
import { splitBoxes, MATCH_NOTE } from '../../components/sort/sort-core.js';

export const TEXT = {
  title: 'לאיזו ריבועית?',
  label: 'מיון המשוואות',
  ask: `כפלו ב-[[x]] וסדרו. לאיזו משוואה ריבועית מגיעים?`,
  hint: MATCH_NOTE,
  lesson: 'כופלים כל איבר ב-[[x]], ומעבירים הכול לאגף אחד. איבר שעובר אגף משנה סימן',
};
/** the signs of B and C, in the order of the boxes */
export const SIGNS = { PP: [1, 1], MP: [-1, 1], PM: [1, -1], MM: [-1, -1] };
export const IDS = Object.keys(SIGNS);
export const boxesOf = (P, Q) => IDS.map((id) => ({ id, title: `[[${inOrder([1, SIGNS[id][0] * P, SIGNS[id][1] * Q])} = 0]]` }));
/** m + n and m · n */
export const PAIRS = [];
for (let m = 1; m <= 8; m++) for (let n = m; n <= 8; n++) if (m + n <= 9 && m * n >= 2 && m * n <= 12 && m + n !== m * n) PAIRS.push([m + n, m * n]);

export const ARR = ['A', 'B', 'C', 'D', 'E'];
/** signed pieces → a side: numbers, 'x' and the fraction */
const side = (list) => list.map(([v, body], i) => `${i ? (v < 0 ? ' - ' : ' + ') : v < 0 ? '-' : ''}${body}`).join('');
export function card(box, arr, P, Q) {
  const [sb, sc] = SIGNS[box], f = (s) => [s * sc, `{${Q}|x}`], n = (s) => [s * sb, String(P)], x = (s) => [s, 'x'];
  const t = (s) => [s * sb, `${P}x`], q = (s) => [s * sc, String(Q)], xx = (s) => [s, 'x^2'];
  const [l, r, l2, r2] = {
    A: [[x(1), f(1)], [n(-1)], [xx(1), q(1)], [t(-1)]],
    B: [[f(1)], [n(-1), x(-1)], [q(1)], [t(-1), xx(-1)]],
    C: [[x(1), n(1)], [f(-1)], [xx(1), t(1)], [q(-1)]],
    D: [[n(-1), f(-1)], [x(1)], [t(-1), q(-1)], [xx(1)]],
    E: [[f(1), n(1)], [x(-1)], [q(1), t(1)], [xx(-1)]],
  }[arr];
  return { box, arr, P, Q, math: `${side(l)} = ${side(r)}`, note: `[[${side(l2)} = ${side(r2)}]]` };
}
export function make(r = Math.random) {
  const [P, Q] = PAIRS[ri(r, 0, PAIRS.length - 1)];
  for (;;) {
    const n = splitBoxes(r, IDS, 6);
    const cards = IDS.flatMap((b) => shuffle(r, ARR).slice(0, n[b]).map((a) => card(b, a, P, Q)));
    if (cards.filter((c) => 'CDE'.includes(c.arr)).length > 1) return roundOf(r, { P, Q }, cards);   // in A and B "the number turns, the fraction stays" is right
  }
}
/** Sulaiman's numbers: x + 6/x = 5 and x − 6/x = 5 first */
export const FIRST = [roundOf(null, { P: 5, Q: 6 }, [card('MP', 'A', 5, 6), card('MM', 'A', 5, 6), card('PP', 'C', 5, 6), card('MP', 'D', 5, 6), card('PM', 'B', 5, 6), card('PP', 'E', 5, 6)])];

export const why = (c) => `כפלו ב-[[x]] כל איבר: [[{${c.Q}|x}]] הופך ל-[[${c.Q}]], המספר [[${c.P}]] הופך ל-[[${c.P}x]] ו-[[x]] הופך ל-[[x^2]], ואחר כך העבירו הכול לאגף אחד`;
export const spec = (it) => ({ cards: it.cards, boxes: boxesOf(it.P, it.Q), why, layout: 'stack' });
export const makeDeck = (r = Math.random) => matchDeck(FIRST, make, r);
