/* "הפער בין הריבועים" (qtypes ea-6-2-d), chapter "1 — חוק הפילוג המורחב" (slider plan 2026-12-21 + Fable). A square with side S is
   cut into two squares and two rectangles; the gap = the big square minus the two small ones = the two rectangles = 2ab.
   Step 1 (typed): the gap for a given cut. Step 2 (the slider is the answer): the cut whose gap is G; while it moves only the cut and
   the two lengths follow, the areas come after a check. Changed: his side 10 leaves 4 places, so S = 20..26 (10 to 13 places; Fable);
   first card S = 20: a = 4 → 128, and 192 → 8 and 12. Pure logic. Tests: node --test …/square-gap.test.mjs */
import { ri, plus, noStop } from './more-kit.js';
import { checkBoxes } from '../statistics/num-check.js';
import { firstDeck } from './sl2-kit.js';

export const TEXT = { title: 'הפער בין הריבועים', slider: 'החלק ⁦a⁩', label1: '1. כמה חסר?', label2: '2. מוצאים את החלוקה' };
export const gap = (S, a) => 2 * a * (S - a);
/** S = the side, a0 = the small part of step 1, a = the small part to find */
export const card = (S, a0, a, key) => ({ key, S, a0, a, G: gap(S, a), sig: `${S},${a0},${a}` });
export function make(r = Math.random, key = 'q1') {
  for (;;) {
    const S = ri(r, 20, 26), top = Math.floor(S / 2), a0 = ri(r, 2, 6), a = ri(r, 3, top);
    if (a !== a0) return card(S, a0, a, key);
  }
}
export const FIRST = card(20, 4, 8, 'first');
export const makeDeck = (r = Math.random) => firstDeck(FIRST, make, r, 'q');

export const ask1 = (it) => `ריבוע שצלעו [[${it.S}]] חולק לשני ריבועים ולשני מלבנים. בכמה השטח שלו גדול מסכום השטחים של שני הריבועים הקטנים?`;
export const rows1 = [{ name: 'הפער' }];
export function msg1(it, v) {
  const { S, a0: a } = it, b = S - a, sum = a * a + b * b;
  if (v === 0) return `שני הריבועים הקטנים לא ממלאים את הריבוע הגדול: נשארו עוד שני מלבנים`;
  if (v === a * b) return `[[${v}]] הוא שטח של מלבן אחד, ובציור יש שניים`;
  if (v === sum) return `[[${v}]] הוא סכום השטחים של שני הריבועים. כמה חסר לו עד [[${S * S}]]?`;
  if (v === S * S) return `[[${v}]] הוא השטח של הריבוע הגדול כולו`;
  return v < 0 ? 'הריבוע הגדול גדול יותר, ולכן הפער חיובי' : `הפער הוא שני המלבנים הצבועים. הצלעות של כל אחד: [[${a}]] ו-[[${b}]]`;
}
export const check1 = (it, vals) => noStop(checkBoxes([gap(it.S, it.a0)], plus(vals), (i, v) => msg1(it, v), ['פער']));
export const solved1 = (it) => `שני מלבנים: [[2 * ${it.a0} * ${it.S - it.a0} = ${gap(it.S, it.a0)}]]`;

export const pic = (it) => ({ v, tested, over }) => ({ S: it.S, a: v, tested, over });
export function spec(it) {
  const { S, a, G } = it;
  return {
    sliders: [{ label: TEXT.slider, min: 1, max: Math.floor(S / 2), start: 1, every: true }], answer: a,
    line: (v) => ({ a: '', hot: `${v} + ${S - v}`, b: `= ${S}` }),
    check: (v) => (v === a ? { ok: true } : { msg: `עם [[${v}]] ו-[[${S - v}]] הפער הוא [[${gap(S, v)}]], ולא [[${G}]]` }),
    solved: `[[2 * ${a} * ${S - a} = ${G}]]`,
  };
}
export const ask2 = (it) => `ועכשיו להפך: הזיזו את נקודת החלוקה עד שהפער יהיה [[${it.G}]]`;
export const lesson = 'הריבוע הגדול [[(a + b)^2]] גדול מהסכום [[a^2 + b^2]] בשני מלבנים, ולכן הפער הוא תמיד [[2ab]]';
