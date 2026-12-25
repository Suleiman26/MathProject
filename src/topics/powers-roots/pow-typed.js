/* Shared helpers of the typed chapter-3 types (qtypes pr-3-1-a, pr-3-2-g, pr-3-3-a, pr-3-5-c, pr-3-7-g):
   number reading, power formatting, the card deck and the common texts. Pure logic, no React.
   The screen is ./PowSteps.jsx; each type's own logic file builds its cards:
   card = { key, q, qAria, lesson, steps: [{ label, ask?, row: [piece], check(vals), solved }] }
   piece = { t: 'm', s } (fixed math) | { t: 'in', aria, ph } (a number box) | { t: 'pow', base, aria } (base^□).
   check(vals) → { empty } | { note } (not counted) | { ok } | { msg, bad? } (a counted mistake; bad = the indexes of the
   wrong boxes, only they turn red; left out = all of them).
   card.alt = { steps, on, off }: a second way through the same card (one tap, offered while its first step is open). */

export const NB = ' ';
export const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const ex = (e) => (String(e).length > 1 ? `{${e}}` : String(e));
/** v^e for the screen: exponent 1 is left out */
export const pw = (v, e) => (e === 1 ? v : `${v}^${ex(e)}`);
/** no-break spaces inside one math piece */
export const sp = (s) => String(s).replace(/ /g, NB);

/** '' (empty box) | an integer | NaN (anything else) */
export function readInt(s) {
  const t = String(s == null ? '' : s).replace(/[−–]/g, '-').trim();
  if (!t) return '';
  return /^-?\d{1,4}$/.test(t) ? parseInt(t, 10) : NaN;
}

/** every box filled with a whole number? → { nums } | { empty } | { note } */
export function readAll(vals, n, note) {
  const nums = [];
  for (let i = 0; i < n; i++) nums.push(readInt(vals[i]));
  if (nums.some((x) => x === '')) return { empty: true };
  if (nums.some((x) => Number.isNaN(x))) return { note };
  return { nums };
}

/** draw(r) → a new item; the same item never twice within `avoid` cards; `same(a, b)` compares items */
export function deckOf(draw, r = Math.random, avoid = 10, same = (a, b) => JSON.stringify(a) === JSON.stringify(b)) {
  const seen = [];
  return () => {
    let it, guard = 0;
    do it = draw(r); while (seen.some((s) => same(s, it)) && ++guard < 200);
    seen.push(it);
    if (seen.length > avoid) seen.shift();
    return it;
  };
}

/** pick by weight: [[value, weight], …] */
export function weighted(r, pairs) {
  const total = pairs.reduce((s, p) => s + p[1], 0);
  let x = r() * total;
  for (const [v, w] of pairs) { if ((x -= w) < 0) return v; }
  return pairs[pairs.length - 1][0];
}

/** the same wrong answer checked again: a note (not counted), followed by the hint it already got */
export const SAME = 'כבר בדקתם את התשובה הזאת, שנו אותה ובדקו שוב.';

export const BASE_TEXT = {
  check: 'בדיקה',
  show: 'הצגת התשובה',
  win: 'כל הכבוד!',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
