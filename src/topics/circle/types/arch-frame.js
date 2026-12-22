/* "מסגרת עם קשת" (qtypes cir-5-1-b), chapter "5. קשת" (plan-tapline.md T2 + Fable review). TEXT ONLY, no picture.
   ARCH a rectangle w × h with a half circle instead of its top side (3 straight sides); STADIUM half circles instead of both short
   sides (2 straight sides; the other side is always LONGER than the diameter). 1 : 1. The diameter d is even, 4…20 (STADIUM 4…16);
   the other side o: ARCH 3…20, never d; STADIUM d + 2 … 24. Steps: the straight sides → the arc(s) with π → the whole
   perimeter (π ≈ 3.14). A number that two mistakes share (10π: the whole circle, or the diameter taken as the radius) gets one
   message that is true for both. Fixed card (his example): 10 wide, 6 high. Pure logic, no React. Tests: ./arch-frame.test.mjs */
import { bag, deckOf, withFixed, ri, boxes, near, dec, pi } from './circ-kit.js';

export const TEXT = {
  title: 'מסגרת עם קשת',
  labels: { ARCH: ['1. הצלעות הישרות', '2. הקשת', '3. היקף המסגרת'], STADIUM: ['1. הצלעות הישרות', '2. שתי הקשתות יחד', '3. היקף המסגרת'] },
  lesson: 'בהיקף סופרים רק את הקווים שמסביב: הצלעות הישרות ועוד הקשתות. צלע שבמקומה יש קשת לא נספרת',
};
/** d = the diameter, o = the other side, k = the straight sides together, c = the arcs' number before π */
export function card(key, kind, d, o) {
  const arch = kind === 'ARCH';
  return { key, kind, d, o, r: d / 2, k: arch ? d + 2 * o : 2 * o, c: arch ? d / 2 : d, sig: `${kind}${d}|${o}` };
}
export function make(r, kind, key) {
  if (kind === 'STADIUM') { const d = 2 * ri(r, 2, 8); return card(key, kind, d, ri(r, d + 2, Math.min(24, d + 10))); }
  const d = 2 * ri(r, 2, 10); let o = d;
  while (o === d) o = ri(r, 3, 20);
  return card(key, kind, d, o);
}
export const FIXED = [(key) => card(key, 'ARCH', 10, 6)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, ['ARCH', 'STADIUM']), make, 'af'), FIXED);

export const head = (it) => (it.kind === 'ARCH'
  ? `מסגרת של תמונה: מלבן שהרוחב שלו [[${it.d}]] ס"מ והגובה שלו [[${it.o}]] ס"מ, ובמקום הצלע העליונה יש חצי עיגול. מה היקף המסגרת?`
  : `מסגרת של מראה: מלבן שאורכי הצלעות שלו [[${it.o}]] ס"מ ו-[[${it.d}]] ס"מ, ובמקום כל צלע קצרה יש חצי עיגול. מה היקף המסגרת?`);

export function msg1(it, v) {
  const { d, o } = it;
  if (it.kind === 'ARCH') {
    if (v === 2 * d + 2 * o) return 'הצלע העליונה לא חלק מהמסגרת: במקומה יש קשת';
    if (v === 2 * o) return 'גם הצלע התחתונה היא חלק מהמסגרת';
    if (v === d + o || v === 2 * d + o) return 'הגובה מופיע פעמיים, משני הצדדים, והרוחב רק פעם אחת, למטה';
    if (v === d * o) return 'זה השטח של המלבן. כאן מחפשים היקף';
    return 'מחברים את שלוש הצלעות הישרות: שני הצדדים והצלע התחתונה';
  }
  if (v === 2 * d + 2 * o || v === 2 * o + d || v === 2 * d) return 'הצלעות הקצרות לא חלק מהמסגרת: במקומן יש קשתות';
  if (v === o) return 'יש שתי צלעות ארוכות';
  if (v === d * o) return 'זה השטח של המלבן. כאן מחפשים היקף';
  return 'מחברים רק את שתי הצלעות הארוכות';
}
export function msg2(it, v) {
  const { d, o, r } = it;
  if (it.kind === 'ARCH') {
    if (v === d) return 'הקשת היא חצי מההיקף של מעגל שלם, וההיקף הוא [[2πr]]';
    if (v === 2 * d) return 'הרוחב הוא הקוטר, והרדיוס הוא חצי ממנו';
    if (v === o || v === 2 * o || v === o / 2) return 'הקוטר הוא הרוחב, לא הגובה';
    if (v === r * r || v === (r * r) / 2) return 'זה שייך לשטח. בהיקף אין ריבוע';
    return 'הקוטר הוא הרוחב, והקשת היא חצי מההיקף';
  }
  if (v === r) return 'שתי הקשתות יחד הן מעגל שלם, וההיקף שלו הוא [[2πr]]';
  if (v === 2 * d) return 'הצלע הקצרה היא הקוטר, והרדיוס הוא חצי ממנה';
  if (v === o || v === 2 * o || v === o / 2) return 'הקוטר הוא הצלע הקצרה, לא הארוכה';
  if (v === r * r || v === (r * r) / 2) return 'זה שייך לשטח. בהיקף אין ריבוע';
  return 'שתי הקשתות יחד הן מעגל שלם, והקוטר שלו הוא הצלע הקצרה';
}
export function msg3(it, v) {
  const { d, o, k, c } = it, arch = it.kind === 'ARCH', arcs = arch ? 'הקשת' : 'הקשתות';
  if (near(v, c)) return `זה רק האורך של ${arcs}. מוסיפים גם את הצלעות הישרות`;
  if (v === k) return `אלה רק הצלעות הישרות. מוסיפים גם את ${arcs}`;
  if (v === k + c) return 'שכחתם לכפול ב-[[3.14]]';
  if (v === k + 3 * c) return '[[π]] הוא בערך [[3.14]], לא [[3]]';
  if (near(v, k + c)) return `רק את האורך של ${arcs} כופלים ב-[[3.14]]`;
  if (near(v, c, 2 * d + 2 * o)) return arch ? 'הצלע העליונה לא חלק מהמסגרת: במקומה יש קשת' : 'הצלעות הקצרות לא חלק מהמסגרת: במקומן יש קשתות';
  return `מחברים את הצלעות הישרות ואת ${arcs}`;
}
export const check1 = (it, vals) => boxes([{ num: it.k }], vals, (i, v) => msg1(it, v), ['הסכום']);
export const check2 = (it, vals) => boxes([{ pi: it.c }], vals, (i, v) => msg2(it, v), ['האורך']);
export const check3 = (it, vals) => boxes([{ dec: it.c, plus: it.k }], vals, (i, v) => msg3(it, v), ['ההיקף']);
const C = (it) => dec(3.14 * it.c);
export const total = (it) => dec(3.14 * it.c + it.k);
export const solved1 = (it) => `הצלעות הישרות: [[${it.kind === 'ARCH' ? `${it.d} + 2 * ${it.o}` : `2 * ${it.o}`} = ${it.k}]] ס"מ`;
export const solved2 = (it) => (it.kind === 'ARCH' ? `חצי מההיקף של מעגל שלם, [[${pi(it.d)}]], כלומר [[${pi(it.c)}]] ס"מ` : `מעגל שלם שהקוטר שלו [[${it.d}]] ס"מ: [[${pi(it.c)}]] ס"מ`);
export const solved3 = (it) => `[[${it.k} + ${C(it)}]], כלומר [[${total(it)}]] ס"מ`;
