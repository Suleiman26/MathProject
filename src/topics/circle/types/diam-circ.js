/* "נתון קוטר" (qtypes cir-3-1-c), chapter "3. היקף" (plan-circle-1.md + Fable review).
   Bag D : R = 1 : 1. D: the diameter is given, d ∈ 4…25 without 8; R: the radius, r ∈ 3…12 without 4 (on d = 8 and r = 4
   two messages fit one number; d = 3: 9 is both 9.42 rounded and π taken as 3).
   Step 1: the circumference with π (box: the number before π). Step 2: as a number, π ≈ 3.14.
   Fixed card (his example): d = 7. Pure logic, no React. Tests: ./diam-circ.test.mjs */
import { bag, deckOf, withFixed, ri, boxes, piMsg, pi, dec } from './circ-kit.js';

export const TEXT = {
  title: 'נתון קוטר',
  labels: ['1. ההיקף עם π', '2. ההיקף במספר'],
  lesson: 'כשנתון קוטר כופלים אותו ב-[[π]], וכשנתון רדיוס כופלים קודם ב-[[2]]',
};
export const NAMES = ['ההיקף'];

/** g = the number given (d or r); c = the circumference's number before π */
export const card = (key, kind, g) => ({ key, kind, g, c: kind === 'D' ? g : 2 * g, sig: `${kind}${g}` });
export function make(r, kind, key) {
  const [lo, hi, skip] = kind === 'D' ? [4, 25, 8] : [3, 12, 4];
  let g = skip;
  while (g === skip) g = ri(r, lo, hi);
  return card(key, kind, g);
}
export const FIXED = [(key) => card(key, 'D', 7)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, ['D', 'R']), make, 'dc'), FIXED);

export const head = (it) => (it.kind === 'D' ? `קוטר המעגל הוא [[${it.g}]] ס"מ` : `רדיוס המעגל הוא [[${it.g}]] ס"מ`);

export function msg1(it, v) {
  if (it.kind === 'D') {
    if (v === 2 * it.g) return 'הקוטר כבר שווה לשני רדיוסים: לא כופלים שוב ב-[[2]]';
    if (v === it.g / 2) return 'זה הרדיוס. ההיקף הוא [[πd]]';
    if (v === (it.g / 2) ** 2) return 'זה שייך לשטח. בהיקף אין ריבוע';
  } else {
    const m = piMsg(v, it.g, 'C');
    if (m) return m;
    if (v === 4 * it.g) return `הקוטר הוא [[${2 * it.g}]], ואין צורך לכפול שוב`;
  }
  return 'ההיקף הוא הקוטר כפול [[π]]';
}
export function msg2(it, v) {
  if (v === 3 * it.c) return '[[π]] הוא בערך [[3.14]], לא [[3]]';
  if (v === it.c) return 'שכחתם לכפול ב-[[3.14]]';
  return 'כופלים את המספר שליד [[π]] ב-[[3.14]]';
}
export const check1 = (it, vals) => boxes([{ pi: it.c }], vals, (i, v) => msg1(it, v), NAMES);
export const check2 = (it, vals) => boxes([{ dec: it.c }], vals, (i, v) => msg2(it, v), NAMES);
export const solved1 = (it) => `ההיקף: [[${pi(it.c)}]] ס"מ`;
export const solved2 = (it) => `[[${pi(it.c)}]] הם בערך [[${dec(3.14 * it.c)}]] ס"מ`;
