/* "מתי עוברים את האלף?" (qtypes pr-1-2-e), tab "תרגול נוסף" of chapter "1. הבנת חזקות" (unit "ב. חישוב חזקה").
   First a guess (not graded): at which exponent does bⁿ first pass 1000? Then the slider (n = 1…10): the column
   grows, the scale shrinks to hold it, and the student sets the slider on the first exponent past 1000.
   Pure logic, no React. Tests: node --test src/topics/powers-roots/pass-thousand.test.mjs
   Text convention: math inside Hebrew is [[…]] (M, src/topics/new/rich.jsx), "^" a raised exponent. */

import { readInt } from './hidden-base.js';

export const LIMIT = 1000;
export const NMAX = 10; // the slider: exponents 1–10 (the chapter's range)
export const BASES = [2, 3, 4, 5, 6, 7, 10];
export const pow = (b, n) => b ** n; // ≤ 10¹⁰: exact in a double
/** the first exponent whose power is MORE than 1000 */
export function answerOf(b) { let n = 1; while (pow(b, n) <= LIMIT) n++; return n; }

/** first visit: 2, then 3 (the idea's own); then shuffled bags of all bases, never the same base twice in a row */
export function makeDeck(rand = Math.random, { idea = false } = {}) {
  const pick = (k) => Math.floor(rand() * k) % k;
  let first = idea ? [2, 3] : [];
  let bag = [];
  let last = null;
  return () => {
    let b;
    if (first.length) b = first.shift();
    else {
      if (!bag.length) {
        bag = BASES.slice();
        for (let i = bag.length - 1; i > 0; i--) { const j = pick(i + 1); [bag[i], bag[j]] = [bag[j], bag[i]]; }
      }
      let i = bag.findIndex((x) => x !== last);
      if (i < 0) i = 0;
      b = bag.splice(i, 1)[0];
    }
    last = b;
    return { b };
  };
}

export const TEXT = {
  title: 'מתי עוברים את האלף?',
  intro: 'קודם נחשו, ואחר כך בדקו במחוון.',
  guessLabel: 'הניחוש שלכם',
  guessGo: 'זה הניחוש שלי',
  guessAria: 'הניחוש: המעריך שבו עוברים את 1000',
  label: 'מצאו במחוון את המעריך',
  slider: 'המעריך n',
  less: 'מעריך קטן יותר',
  more: 'מעריך גדול יותר',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  noteInt: 'כתבו מספר שלם אחד: המעריך שבו לדעתכם החזקה עוברת את 1000.',
  notePos: 'המעריך כאן הוא מספר שלם מ-1 ומעלה.',
};
export const question = (it) => `באיזה מעריך [[${it.b}^n]] עובר לראשונה את 1000?`;
export const readout = (it, n) => `${it.b}^${n} = ${pow(it.b, n)}`;
export const countLine = (k) => (k === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${k} תרגילים`);

/** the guess → { empty } | { note } | { v } */
export function readGuess(src) {
  const r = readInt(src);
  if (r.empty) return { empty: true };
  if (r.format) return { note: TEXT.noteInt };
  if (r.v < 1n) return { note: TEXT.notePos };
  if (r.v > 99n) return { note: TEXT.noteInt };
  return { v: Number(r.v) };
}

/** the slider at n; wrongBefore = counted wrong tries so far → { ok } | { trap, msg } */
export function check(it, n, wrongBefore = 0) {
  const { b } = it;
  const N = answerOf(b);
  if (n === N) return { ok: true };
  const v = pow(b, n);
  if (v === LIMIT) return { trap: 'exact', msg: `[[${b}^${n} = 1000]] בדיוק: זה שווה ל-1000, ועוד לא יותר ממנו.` };
  if (n < N) {
    let msg = `[[${b}^${n} = ${v}]] עדיין קטן מ-1000.`;
    if (wrongBefore >= 1) msg += ' נסו מעריך גדול יותר.';
    return { trap: 'low', msg };
  }
  let msg = `[[${b}^${n} = ${v}]] אכן גדול מ-1000, אבל גם במעריך קטן יותר החזקה כבר גדולה מ-1000.`;
  if (wrongBefore >= 1) msg += ` בדקו את [[${b}^${n - 1}]].`;
  return { trap: 'high', msg };
}

/** the closing line: the last power not past 1000 and the first one past it */
export function lesson(it) {
  const { b } = it;
  const N = answerOf(b);
  const p = pow(b, N - 1);
  return p === LIMIT
    ? `[[${b}^${N - 1} = 1000]] שווה ל-1000 בדיוק, ו-[[${b}^${N} = ${pow(b, N)}]] כבר גדול ממנו.`
    : `[[${b}^${N - 1} = ${p}]] עדיין קטן מ-1000, ו-[[${b}^${N} = ${pow(b, N)}]] כבר גדול מ-1000.`;
}
/** the guess against the answer (after the card) */
export function guessLine(it, g) {
  const N = answerOf(it.b);
  if (g === N) return `ניחשתם [[${g}]], בדיוק!`;
  return g < N
    ? `ניחשתם [[${g}]], והחזקה עברה את 1000 רק במעריך [[${N}]].`
    : `ניחשתם [[${g}]], והחזקה עברה את 1000 כבר במעריך [[${N}]].`;
}
