/* "מי שווה למי?" (qtypes ea-6-3-d and ea-2-3-f as one type), chapter 2 "פירוק לגורמים", tab "תרגול נוסף" (batch M1;
   plan-match.md + Fable's review). Boxes = four products that differ only in signs, cards = six open expressions, also with
   the terms in another order (always at least one). Three families, 1 : 1 : 1:
     SQ   (x − k)² · (x + k)² · (x + k)(x − k) · (k − x)(k + x), k = 2..9; at least one card for the last box
     TRI  (x + a)(x + b) · (x − a)(x − b) · (x + a)(x − b) · (x − a)(x + b), a > b, ab ≤ 42
     COM  x(x − k) · x(x + k) · (x − k)(x + k) · (x − k)²   (Fable: "which method", the idea of ea-2-3-f)
   A reason opens the brackets of the box the student CHOSE and names the first thing that differs in the card.
   Pure logic, no React. Tests: node --test src/topics/equations-advanced/same-expr.test.mjs */
import { ri, shuffle, bag } from './more-kit.js';
import { inOrder, roundOf, matchDeck } from './match-kit.js';
import { splitBoxes, MATCH_NOTE } from '../../components/sort/sort-core.js';

export const TEXT = {
  title: 'מי שווה למי?',
  label: 'מיון הביטויים',
  ask: `לאיזו מכפלה שווה כל ביטוי?`,
  hint: MATCH_NOTE,
  lesson: 'פותחים את הסוגריים ובודקים אם חזרנו לביטוי. סימן אחד משנה את כל הביטוי',
};
export const KINDS = ['SQ', 'TRI', 'COM'];
const s = (v) => (v < 0 ? `- ${-v}` : `+ ${v}`);
/** (x + p)(x + q) opened, not collected yet */
const open2 = (p, q) => { const t = (v) => `${v < 0 ? '-' : '+'} ${Math.abs(v) === 1 ? '' : Math.abs(v)}x`; return `[[x^2 ${t(q)} ${t(p)} ${s(p * q)}]]`; };
/** the boxes of a round: { id, math, c: the coefficients, note } */
export function boxesFor(kind, a, b) {
  const lin = (p) => `(x ${s(p)})`;
  const two = (id, p, q) => ({ id, math: p === q ? `${lin(p)}^2` : `${lin(p)}${lin(q)}`, c: [1, p + q, p * q], note: open2(p, q) });
  const com = (id, p) => ({ id, math: `x${lin(p)}`, c: [1, p, 0], note: `[[x * x ${p < 0 ? '-' : '+'} x * ${Math.abs(p)}]]` });
  if (kind === 'SQ') return [two('mm', -a, -a), two('pp', a, a), two('pm', a, -a), { id: 'rev', math: `(${a} - x)(${a} + x)`, c: [-1, 0, a * a], note: `[[${a * a} + ${a}x - ${a}x - x^2]]` }];
  if (kind === 'TRI') return [two('pp', a, b), two('mm', -a, -b), two('pm', a, -b), two('mp', -a, b)];
  return [com('xm', -a), com('xp', a), two('pm', -a, a), two('mm', -a, -a)];
}
/** the orders a card may show its terms in; the usual one first (it is drawn twice as often) */
const ORDERS = { 3: [[2, 1, 0], [0, 2, 1], [0, 1, 2], [2, 0, 1], [1, 2, 0]], 2: [[2, 1, 0], [0, 1, 2]] };
const terms = (c) => c.filter(Boolean).length;
export const card = (box, order) => ({ box: box.id, c: box.c, odd: order !== 0, math: inOrder(box.c, ORDERS[terms(box.c)][order]), note: box.note });
function pickOrders(r, box, n) {
  const all = ORDERS[terms(box.c)].map((_, i) => i);
  return shuffle(r, all).sort((p, q) => (q === 0) * (r() < 0.45) - (p === 0) * (r() < 0.45)).slice(0, n);
}
export function make(r = Math.random, kind = KINDS[ri(r, 0, 2)]) {
  let a = ri(r, 2, 9), b = 0;
  if (kind === 'TRI') do { a = ri(r, 2, 9); b = ri(r, 1, a - 1); } while (a * b > 42);
  const boxes = boxesFor(kind, a, b);
  for (;;) {
    const n = splitBoxes(r, boxes.map((x) => x.id), 6, { three: 0.4 });         // boxes with only two forms turn many "three" away: ~ a quarter stay
    if (boxes.some((x) => n[x.id] > ORDERS[terms(x.c)].length) || (kind === 'SQ' && !n.rev)) continue;
    const cards = boxes.flatMap((x) => pickOrders(r, x, n[x.id]).map((o) => card(x, o)));
    if (!cards.some((c) => c.odd)) continue;
    // "a minus at the front = the last box, another minus = (x − k)²" never solves a round alone
    if (kind === 'SQ' && !cards.some((c) => c.box === 'pm' || (c.box === 'rev') !== c.math.startsWith('-'))) continue;
    return roundOf(r, { kind, a, b, boxes }, cards);
  }
}
/** Sulaiman's own numbers: k = 6 (ea-6-3-d), 3 and 2, x² − 6x (ea-2-3-f) */
const first = (kind, a, b, list) => { const boxes = boxesFor(kind, a, b); return roundOf(null, { kind, a, b, boxes }, list.map(([i, o]) => card(boxes[i], o))); };
export const FIRST = [
  first('SQ', 6, 0, [[2, 0], [0, 0], [3, 1], [1, 0], [0, 1], [2, 1]]),
  first('TRI', 3, 2, [[3, 0], [0, 0], [2, 1], [1, 0], [3, 2], [0, 2]]),
  first('COM', 6, 0, [[0, 0], [2, 1], [3, 0], [1, 1], [0, 1], [3, 1]]),
];

export function why(it, c, said) {
  const box = it.boxes.find((x) => x.id === said), [l, m, n] = c.c;
  const here = l !== box.c[0] ? (l < 0 ? 'יש מינוס לפני [[x^2]]' : 'אין מינוס לפני [[x^2]]')
    : n !== box.c[2] ? (n ? `המספר החופשי הוא [[${n}]]` : 'אין מספר חופשי')
      : `האיבר עם [[x]] הוא [[${inOrder([0, m, 0])}]]`;
  return `אם פותחים את [[${box.math}]] מקבלים [[${inOrder(box.c)}]], וכאן ${here}`;
}
export const spec = (it) => ({ cards: it.cards, boxes: it.boxes.map((b) => ({ id: b.id, title: `[[${b.math}]]` })), why: (c, said) => why(it, c, said), layout: 'stack' });
/** the families come in a balanced deck */
export function makeDeck(r = Math.random) {
  const kind = bag(r, KINDS);
  return matchDeck(FIRST, (q) => make(q, kind()), r);
}
