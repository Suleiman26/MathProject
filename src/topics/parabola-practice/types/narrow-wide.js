/* "מהצרה לרחבה" (qtypes pp-1-1-e), chapter "1. השפעת מקדמים" (sort plan 2026-12-21). Four formulas y = ax^2 (+ c), put in
   order from the narrowest parabola to the widest: by |a| alone. |a|: four different ones of 0.25 … 4; 1–3 of them
   negative; 1–2 cards with a free number. Rounds that ordering by a WITH its sign (up or down) would also solve are skipped,
   and the cards are never dealt already sorted. Pure logic, no React. Tests: ./narrow-wide.test.mjs */
import { pick, shuffle, deckOf } from './pp-kit.js';
import { signed } from '../../new/core.js';
import { firstThen } from '../../../components/sort/sort-core.js';

export const TEXT = {
  title: 'מהצרה לרחבה',
  label: 'סידור לפי הרוחב',
  ask: 'סדרו את הפרבולות מהצרה ביותר לרחבה ביותר',
  ends: ['הצרה ביותר', 'הרחבה ביותר'],
  lesson: 'הרוחב נקבע לפי [[|a|]], הגודל בלי הסימן. הסימן קובע רק אם הפרבולה פתוחה למעלה או למטה',
};
export const SIZES = [0.25, 0.5, 1, 1.5, 2, 3, 4];
/** decimals, as on the card's note (|a| = 0.5) */
export const formula = (a, c) => `y = ${a === 1 ? '' : a === -1 ? '-' : a}x^2${c ? ` ${signed(c)}` : ''}`;

function round(key, list) {
  const right = [...list].sort((p, q) => Math.abs(q.a) - Math.abs(p.a));
  return {
    key, sig: list.map((c) => c.a).sort().join('|'),
    cards: list.map((c, i) => ({ ...c, id: `k${i}`, math: formula(c.a, c.c), rank: right.indexOf(c), note: `[[|a| = ${Math.abs(c.a)}]]` })),
  };
}
const sorted = (l, f) => l.every((c, i) => !i || f(l[i - 1]) >= f(c));
const size = (c) => Math.abs(c.a);
/** the order by a with its sign (from the biggest, or from the smallest) is the right one too */
const signToo = (l) => { const right = [...l].sort((p, q) => size(q) - size(p)); return sorted(right, (c) => c.a) || sorted(right, (c) => -c.a); };

export function make(r = Math.random, key = 'nw1') {
  for (;;) {
    const sizes = shuffle(r, SIZES).slice(0, 4), neg = 1 + Math.floor(r() * 3), free = 1 + Math.floor(r() * 2);
    const minus = shuffle(r, [0, 1, 2, 3]).slice(0, neg), moved = shuffle(r, [0, 1, 2, 3]).slice(0, free);
    const list = sizes.map((s, i) => ({ a: minus.includes(i) ? -s : s, c: moved.includes(i) ? pick(r, [-1, 1]) * (1 + Math.floor(r() * 6)) : 0 }));
    if (signToo(list) || sorted(list, size)) continue;
    return round(key, list);
  }
}
/** Sulaiman's example */
export const FIRST = [round('first', [{ a: 1, c: 0 }, { a: 3, c: 0 }, { a: 0.5, c: 0 }, { a: -2, c: 0 }])];
export const makeDeck = (r = Math.random) => firstThen(FIRST, deckOf(make, r, 'nw'));

/** two neighbours the wrong way round: `first` stands before `second` but is wider (|a| smaller) */
export function pair(first, second) {
  const one = [first, second].find((c) => size(c) === 1);
  const more = one ? `ב-[[${one.math}]] הגודל של [[a]] הוא [[1]], גם כשלא כותבים אותו`
    : first.a < 0 || second.a < 0 ? 'המינוס הופך את הפרבולה, ולא משנה את הרוחב שלה'
      : first.c || second.c ? 'המספר החופשי רק מזיז את הפרבולה, ולא משנה את הרוחב שלה' : '';
  return [`[[${size(second)}]] גדול מ-[[${size(first)}]]: ככל שהגודל של [[a]] בלי הסימן גדול יותר, הפרבולה צרה יותר`, more].filter(Boolean).join('\n');
}
export const spec = (it) => ({ cards: it.cards, pair, ends: TEXT.ends });
