/* "משקולות ובלונים" (qtypes pr-3-6-d), tab "תרגול נוסף" of chapter "3. פרמטרי" (unit "ו. חזקה שלילית").
   An exponent balance (./exp-balance-core.js) where a weight is x (exponent +1, pulls the pan down) and a balloon
   is x⁻¹ (exponent −1, lifts it). The right pan holds the target power x^t; the left pan holds a given power x^g
   and the student adds weights and balloons to it until the pans balance. Checked BY VALUE: any mix of w weights
   and b balloons with g + w − b = t wins. Pure logic, no React.
   Test: node --test src/topics/powers-roots/weights-balloons.test.mjs

   A card: g and t in ±1..5, t ≠ g, the needed net a = t − g in ±1..9; about half the cards need balloons
   (a < 0). The student adds 0–10 of each, so every card is solvable. */
import { deckOf, num, pw, ri, signedSum } from './exp-balance-core.js';

export const MAX_ADD = 10;

/** one card: { key, v, g, t, a } */
export function makeCard(r = Math.random, v = 'x') {
  const want = r() < 0.5 ? -1 : 1; // the sign of the needed net
  for (;;) {
    const g = ri(r, 1, 5) * (r() < 0.5 ? -1 : 1);
    const t = ri(r, 1, 5) * (r() < 0.5 ? -1 : 1);
    const a = t - g;
    if (!a || Math.sign(a) !== want || Math.abs(a) > 9) continue;
    return { key: `${v}|${g}|${t}`, v, g, t, a };
  }
}

export const makeDeck = (r = Math.random) => deckOf(makeCard, r);

/** the left pan's total for w weights and b balloons added */
export const leftTotal = (card, w, b) => card.g + w - b;

/** the left pan as math: "x^{−5} · x^{8}" (· x^{?} while nothing is added) */
export function leftExpr(card, w, b) {
  const added = w || b ? pw(card.v, w - b) : `${card.v}^{?}`;
  return `${pw(card.v, card.g)} · ${added}`;
}
export const rightExpr = (card) => pw(card.v, card.t);

/** the running sum under the left pan: "−5 + 8 = 3" (just "−5" while nothing is added) */
export function leftSum(card, w, b) {
  if (!w && !b) return num(card.g);
  return `${signedSum([card.g, w - b])} = ${num(leftTotal(card, w, b))}`;
}

/** a check: { ok, diff (left − right), msg }; null when nothing was added (a note, not a try) */
export function judge(card, w, b) {
  if (!w && !b) return null;
  const L = leftTotal(card, w, b);
  if (L === card.t) {
    return { ok: true, diff: 0, msg: `[[${pw(card.v, card.g)} · ${pw(card.v, w - b)} = ${pw(card.v, card.t)}]]` };
  }
  return { ok: false, diff: L - card.t, msg: `עוד לא מאוזן: בכף השמאלית [[${leftSum(card, w, b)}]], ובכף הימנית [[${num(card.t)}]]` };
}

/** the count words for the screen reader label */
const many = (n, one, few) => (n === 1 ? one : `${n} ${few}`);
export function panWords(e) {
  if (e > 0) return many(e, 'משקולת אחת', 'משקולות');
  if (e < 0) return many(-e, 'בלון אחד', 'בלונים');
  return 'כלום';
}

export const TEXT = {
  title: 'משקולות ובלונים',
  intro: 'משקולת מורידה את הכף ובלון מרים אותה. הוסיפו לכף השמאלית משקולות או בלונים עד שהמאזניים מתאזנים, ולחצו על בדיקה.',
  weight: 'משקולת',
  balloon: 'בלון',
  weights: 'משקולות',
  balloons: 'בלונים',
  label: 'אזנו את המאזניים', // fixed: it is the step name in the answer stats
  total: 'מעריך',
  check: 'בדיקה',
  first: 'הוסיפו קודם משקולות או בלונים לכף השמאלית',
  win: 'כל הכבוד! המאזניים מאוזנים:',
  lesson: 'בלון מבטל משקולת, ולכן מעריך שלילי מבטל מעריך חיובי.',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
