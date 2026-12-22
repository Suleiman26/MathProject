/* "משקולות ובלונים" (qtypes pr-3-6-d), tab "תרגול נוסף" of chapter "3. פרמטרי" (unit "ו. חזקה שלילית").
   An exponent balance (./exp-balance-core.js) where a weight is x (exponent +1, pulls the pan down) and a balloon
   is x⁻¹ (exponent −1, lifts it). The right pan holds the target power x^t; the left pan holds a given power x^g
   and the student adds weights and balloons to it until the pans balance. Checked BY VALUE: any mix of w weights
   and b balloons with g + w − b = t wins. Pure logic, no React.
   Test: node --test src/topics/powers-roots/weights-balloons.test.mjs

   A card: g and t in ±1..5, t ≠ g, the needed net a = t − g in ±1..9; half the cards need balloons (a < 0), and in
   half g and t have the same sign (so "add the two numbers" is right only half the time). The student adds 0–10 of
   each, so every card is solvable. */
import { deckOf, num, pw as pwr, ri, signedSum } from './exp-balance-core.js';

export const MAX_ADD = 10;
/** a power; the exponent 1 is not written (one weight = x) */
const pw = (v, e) => (e === 1 ? v : pwr(v, e));

/** one card: { key, v, g, t, a } */
export function makeCard(r = Math.random, v = 'x') {
  const want = r() < 0.5 ? -1 : 1; // the sign of the needed net
  const mixed = r() < 0.5;         // g and t of opposite signs
  for (;;) {
    const g = ri(r, 1, 5) * (r() < 0.5 ? -1 : 1);
    const t = ri(r, 1, 5) * (r() < 0.5 ? -1 : 1);
    const a = t - g;
    if (!a || Math.sign(a) !== want || (g * t < 0) !== mixed || Math.abs(a) > 9) continue;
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

/** the sum under the left pan: "−5 + 8", with its total "= 3" once `total` is on (just "−5" while nothing is added) */
export function leftSum(card, w, b, total = true) {
  if (!w && !b) return num(card.g);
  return `${signedSum([card.g, w - b])}${total ? ` = ${num(leftTotal(card, w, b))}` : ''}`;
}

/** the plain answer: only weights, or only balloons */
export const answerOf = (card) => ({ w: Math.max(card.a, 0), b: Math.max(-card.a, 0), last: null });

/** a check: { ok, diff (left − right), msg } | { empty, note } (nothing added: not a try) */
export function judge(card, w, b) {
  if (!w && !b) return { empty: true, note: TEXT.first };
  const diff = leftTotal(card, w, b) - card.t;
  if (!diff) return { ok: true, diff };
  return { ok: false, diff, msg: `הכף השמאלית ${diff > 0 ? 'כבדה' : 'קלה'} מדי: המעריך בה הוא [[${leftSum(card, w, b)}]], ובכף הימנית [[${num(card.t)}]]` };
}

/** the closing line (after a win and after "הצגת התשובה") */
export function lesson(card) {
  const why = card.g * card.a < 0 ? 'כי כל בלון מבטל משקולת אחת' : card.g > 0 ? 'כי המעריכים מתחברים' : 'כי גם מעריכים שליליים מתחברים';
  return `המאזניים מאוזנים: [[${pw(card.v, card.g)} · ${pw(card.v, card.a)} = ${pw(card.v, card.t)}]], ${why}`;
}

const many = (n, one, few) => (n === 1 ? one : `${n} ${few}`);
export function panWords(e) {
  if (e > 0) return many(e, 'משקולת אחת', 'משקולות');
  if (e < 0) return many(-e, 'בלון אחד', 'בלונים');
  return 'כלום';
}
/** the picture in words (screen readers) */
export function panLabel(card, w, b) {
  return `הכף השמאלית: ${panWords(card.g)}${w ? `, ועוד ${panWords(w)}` : ''}${b ? `, ועוד ${panWords(-b)}` : ''}. הכף הימנית: ${panWords(card.t)}`;
}

export const TEXT = {
  title: 'משקולות ובלונים',
  intro: 'משקולת מורידה את הכף ובלון מרים אותה. המאזניים נעולים עד הבדיקה, ואז רואים לאן הם נוטים.',
  weight: 'משקולת',
  balloon: 'בלון',
  weights: 'משקולות',
  balloons: 'בלונים',
  label: 'אזנו את המאזניים', // fixed: it is the step name in the answer stats
  ask: 'הוסיפו לכף השמאלית משקולות או בלונים, כך ששתי הכפות יהיו שוות',
  total: 'מעריך',
  first: 'הוסיפו קודם משקולות או בלונים לכף השמאלית',
};
