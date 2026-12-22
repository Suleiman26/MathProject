/* "גזרו והזיזו" (qtypes ea-6-1-d), chapter "2 — פירוק לגורמים"; UI ./CutMove.jsx, picture ./AreaPic.jsx (CutPic).
   A square of side a with a square of side b cut from its corner. Step 1 the sides of the shaded strip (b and a − b), one
   tap moves the strip, step 2 the sides of the new rectangle (a + b and a − b), step 3 a difference of squares of big
   numbers without a picture. a 5..10, b 2..a − 2, b ≠ a − b, a + b ≤ 14: 19 pairs.
   Step 3: A² − B² with a round sum (60, 80, 100; difference 4..14) or a round difference (10, 20; sum 30..90), half each.
   Every box is typed; a blind guess is under 5%. Fixed card (his example): 7 and 3, then 53² − 47².
   Pure logic. Tests: node --test src/topics/equations-advanced/cut-move.test.mjs */
import { bag, deckOf, withFixed, pick, pairBoxes, noStop } from './more-kit.js';
import { num } from '../new/core.js';
import { checkBoxes } from '../statistics/num-check.js';

export const TEXT = {
  title: 'גזרו והזיזו', label1: '1. הצלעות של הרצועה', move: 'הזיזו את הרצועה', label2: '2. הצלעות של המלבן החדש', label3: '3. בלי ציור',
  ask1: 'מה אורכי הצלעות של הרצועה הצבועה?', ask2: 'הרצועה הסתובבה ונצמדה לחלק הגדול. מה אורכי הצלעות של המלבן שנוצר?',
  ask3: 'חשבו באותה דרך, בלי לחשב כל ריבוע לבד:', lesson: 'הפרש של שני ריבועים שווה לסכום הצלעות כפול ההפרש שלהן',
};
export const ROWS = [{ name: 'צלע אחת' }, { name: 'צלע שנייה' }];
const NAMES = ['צלע הראשונה', 'צלע השנייה'];

export const PAIRS = [];
for (let a = 5; a <= 10; a++) for (let b = 2; b <= a - 2; b++) if (b !== a - b && a + b <= 14) PAIRS.push([a, b]);
/** [A, B] of step 3 */
export const BIG = { SUM: [], DIFF: [] };
for (const s of [60, 80, 100]) for (let d = 4; d <= 14; d += 2) BIG.SUM.push([(s + d) / 2, (s - d) / 2]);
for (const d of [10, 20]) for (let s = d + 22; s <= 90; s += 2) if (s % 10) BIG.DIFF.push([(s + d) / 2, (s - d) / 2]);

export const card = (key, a, b, A, B) => ({ key, a, b, A, B, sig: `${a}|${b}` });
export const make = (r, kind, key) => card(key, ...pick(r, PAIRS), ...pick(r, BIG[kind]));
export const FIXED = [(key) => card(key, 7, 3, 53, 47)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, ['SUM', 'DIFF']), make, 'cm'), FIXED);

export const head = (it) => `מריבוע שצלעו [[${it.a}]] גזרו ריבוע שצלעו [[${it.b}]]`;

export function msg1(it, v) {
  if (v === it.a) return `הצלע של הריבוע הגדול היא [[${it.a}]], אבל חלק ממנה נגזר. כמה נשאר?`;
  return 'צלע אחת של הרצועה היא לאורך הריבוע שנגזר, והשנייה היא מה שנשאר מהצלע של הריבוע הגדול';
}
export const check1 = (it, vals) => noStop(pairBoxes([it.b, it.a - it.b], vals, (i, v) => msg1(it, v), NAMES));
export const solved1 = (it) => `הרצועה: [[${it.b}]] על [[${it.a - it.b}]]`;

export function msg2(it, v) {
  if (v === it.a) return `הרצועה נוספה לצלע הזאת, והיא ארוכה יותר מ-[[${it.a}]]`;
  if (v === it.b) return `[[${it.b}]] הוא רק מה שהרצועה הוסיפה לצלע`;
  return 'צלע אחת של המלבן היא מה שנשאר אחרי הגזירה, ולצלע השנייה נוספה הרצועה';
}
export const check2 = (it, vals) => noStop(pairBoxes([it.a + it.b, it.a - it.b], vals, (i, v) => msg2(it, v), NAMES));
export const solved2 = (it) => [
  `המלבן: [[${it.a + it.b}]] על [[${it.a - it.b}]]`,
  `השטח לא השתנה, ולכן [[${it.a}^2 - ${it.b}^2]] שווה [[(${it.a} + ${it.b})(${it.a} - ${it.b})]]`,
];

export const expr3 = (it) => `${it.A}^2 - ${it.B}^2`;
export function msg3(it, v) {
  const { A, B } = it, s = A + B, d = A - B;
  if (v === d * d) return 'זה הריבוע של ההפרש. כאן צריך את הפרש הריבועים';
  if (v === s || v === d) return `זה רק ה${v === s ? 'סכום' : 'הפרש'} של שני המספרים. כופלים את הסכום בהפרש`;
  if (v === A * A + B * B) return 'זה הסכום של הריבועים. כאן צריך את ההפרש שלהם';
  return `כופלים את הסכום [[${A} + ${B}]] בהפרש [[${A} - ${B}]]`;
}
export const check3 = (it, vals) => noStop(checkBoxes([it.A ** 2 - it.B ** 2], vals, (i, v) => msg3(it, v), ['תוצאה']));
export const solved3 = (it) => `[[${it.A + it.B} * ${it.A - it.B} = ${num(it.A ** 2 - it.B ** 2)}]]`;
