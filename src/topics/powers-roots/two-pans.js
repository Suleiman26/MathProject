/* "מאזניים של שני צדדים" (qtypes pr-3-4-e), tab "תרגול נוסף" of chapter "3. פרמטרי" (unit "ד. חילוק").
   Two pans of an exponent balance (./exp-balance-core.js), each a different expression of the same base:
   multiplying puts a weight on the pan (its exponent adds), dividing takes one off (its exponent comes off).
   One exponent is missing; the student picks it (1–12) and checks. Pure logic, no React.
   Test: node --test src/topics/powers-roots/two-pans.test.mjs

   A card: 2–3 terms per pan (4–5 in all), shown exponents 2–9, at least one "÷", the missing term on either pan
   (the first term, a "·" term or a "÷" term), the divided powers last, answer 2–12, every running sum on both pans ≥ 1 (natural, like the
   unit's own xᵃ ÷ xᵇ with b < a), pan total ≤ 24, never the same expression on both pans. Exactly one pick balances (the balance is linear in it). */
import { deckOf, num, pw, ri, signedSum } from './exp-balance-core.js';

export const PICKS = Array.from({ length: 12 }, (_, i) => i + 1);

/** the signed exponents of a pan, with `pick` in the missing place (q = index of the missing term or −1) */
export function parts(terms, q = -1, pick = null) {
  return terms.map((t, i) => {
    const e = i === q ? pick : t.e;
    return t.op === '÷' ? -e : e;
  });
}
export const total = (ps) => ps.reduce((s, p) => s + p, 0);

/** the pan as math: "x^{3} · x^{5} ÷ x^{2}" (the missing one as x^{?} unless `pick` is given) */
export function exprOf(terms, v, q = -1, pick = null) {
  return terms.map((t, i) => {
    const e = i === q ? (pick === null ? '?' : pick) : t.e;
    const p = e === '?' ? `${v}^{?}` : pw(v, e);
    return i === 0 ? p : ` ${t.op} ${p}`;
  }).join('');
}

function pan(r, n) {
  // the divided powers come last: "x^6 ÷ x^4 · x^8" could be read as ÷ (x^4 · x^8)
  return Array.from({ length: n }, (_, i) => ({ op: i === 0 ? null : (r() < 0.42 ? '÷' : '·'), e: ri(r, 2, 9) }))
    .sort((a, b) => (a.op === '÷') - (b.op === '÷'));
}
const runningOk = (ps) => { let s = 0; for (const p of ps) { s += p; if (s < 1) return false; } return true; };

/** one card: { key, v, pans: [terms, terms], side (0 left / 1 right: the pan with the missing term), q, ans, sum } */
export function makeCard(r = Math.random, v = 'x') {
  for (;;) {
    const three = ri(r, 0, 2); // 0: 2 + 2, 1: 3 + 2, 2: 2 + 3
    const pans = [pan(r, three === 1 ? 3 : 2), pan(r, three === 2 ? 3 : 2)];
    if (!pans.some((p) => p.some((t) => t.op === '÷'))) continue;
    const side = ri(r, 0, 1);
    const q = ri(r, 0, pans[side].length - 1);
    const other = total(parts(pans[1 - side]));
    const rest = total(parts(pans[side]).filter((_, i) => i !== q));
    const ans = pans[side][q].op === '÷' ? rest - other : other - rest;
    if (ans < 2 || ans > 12) continue;
    pans[side][q] = { ...pans[side][q], e: ans };
    if (!pans.every((p) => runningOk(parts(p)))) continue;
    const sig = (p) => p.map((t, i) => `${i && t.op === '÷' ? '÷' : '·'}${t.e}`).sort().join('');
    if (sig(pans[0]) === sig(pans[1])) continue; // the same weights on both pans: copying, no maths
    const sum = total(parts(pans[0]));
    if (sum > 24) continue;
    const key = `${v}|${exprOf(pans[0], v, side === 0 ? q : -1)}|${exprOf(pans[1], v, side === 1 ? q : -1)}`;
    return { key, v, pans, side, q, ans, sum };
  }
}

export const makeDeck = (r = Math.random) => deckOf(makeCard, r);

/** the two pans' signed parts and totals for a pick */
export function weigh(card, pick) {
  const ps = card.pans.map((p, s) => parts(p, s === card.side ? card.q : -1, pick));
  return { ps, L: total(ps[0]), R: total(ps[1]) };
}

/** the two pans' sums; the totals only in the closing line (in a wrong message they would leave one subtraction) */
const sums = (card, pick, totals) => {
  const { ps, L, R } = weigh(card, pick);
  return [[ps[0], L], [ps[1], R]].map(([p, t]) => `[[${signedSum(p)}${totals ? ` = ${num(t)}` : ''}]]`);
};

/** a check with a pick: { ok, diff (left − right), msg } | { empty, note } (nothing picked: not a try) */
export function judge(card, pick) {
  if (pick === null) return { empty: true, note: TEXT.first };
  const { L, R } = weigh(card, pick);
  if (L === R) return { ok: true, diff: 0 };
  const [l, r] = sums(card, pick, false);
  return { ok: false, diff: L - R, msg: `עם [[${pick}]] המאזניים נוטים, כי המעריכים לא שווים: בכף השמאלית ${l}, ובכף הימנית ${r}` };
}

/** the closing line (after a win and after "הצגת התשובה") */
export function lesson(card) {
  const [l, r] = sums(card, card.ans, true);
  return `המעריך החסר הוא [[${card.ans}]], כי בכף השמאלית ${l} וגם בכף הימנית ${r}`;
}

/** the picture in words (screen readers) */
export function panLabel(card, pick) {
  const e = (s) => exprOf(card.pans[s], card.v, s === card.side ? card.q : -1, pick).replace(/[{}]/g, '');
  return `הכף השמאלית: ${e(0)}. הכף הימנית: ${e(1)}`;
}

export const TEXT = {
  title: 'מאזניים של שני צדדים',
  intro: 'כפל מוסיף משקולת לכף, וחילוק מוריד ממנה. המאזניים נעולים עד הבדיקה.',
  label: 'המעריך החסר', // fixed: it is the step name in the answer stats
  ask: 'איזה מעריך חסר?',
  first: 'בחרו קודם מעריך למשקולת החסרה',
};
