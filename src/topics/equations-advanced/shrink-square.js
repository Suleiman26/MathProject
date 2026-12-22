/* "ריבוע שמתכווץ" (qtypes ea-6-2-f), chapter "1 — חוק הפילוג המורחב"; UI ./ShrinkSquare.jsx, picture ./AreaPic.jsx (StripsPic).
   A square of side a loses two strips of width b (right and bottom, each over the full side: they cross in the corner).
   Step 1 the area of one strip; step 2 the sum a² − ab − ab comes out too small: how much is missing (b²: the corner went
   down twice, the student finds it); step 3 the same picture with x: (x − p)² = x² − ▢x + ▢.
   a 6..12, b 2..4, a − b > b: 17 pairs; p 2..9, p ≠ b. Every box is typed. Fixed card (his example): 10 and 3, then p = 4.
   Pure logic. Tests: node --test src/topics/equations-advanced/shrink-square.test.mjs */
import { bag, deckOf, withFixed, pick, noStop, slotBoxes, sqMsg, sqStr } from './more-kit.js';
import { checkBoxes } from '../statistics/num-check.js';

export const TEXT = {
  title: 'ריבוע שמתכווץ', label1: '1. השטח של רצועה אחת', label2: '2. כמה חסר?', label3: '3. ועכשיו עם נעלם',
  ask3: 'אותו ציור, אבל הצלע היא [[x]]:', lesson: 'מורידים שתי רצועות, ומחזירים פעם אחת את הפינה שירדה פעמיים',
};
export const PAIRS = [];
for (let a = 6; a <= 12; a++) for (let b = 2; b <= 4; b++) if (a - b > b) PAIRS.push([a, b]);

export const card = (key, a, b, p) => ({ key, a, b, p, sig: `${a}|${b}` });
export const make = (r, k, key) => { const [a, b] = pick(r, PAIRS.filter((q) => q[1] === k)); return card(key, a, b, pick(r, [2, 3, 4, 5, 6, 7, 8, 9].filter((p) => p !== b))); };
export const FIXED = [(key) => card(key, 10, 3, 4)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, [2, 3, 4]), make, 'ss'), FIXED);

export const head = (it) => `מריבוע שצלעו [[${it.a}]] מורידים שתי רצועות ברוחב [[${it.b}]], אחת מימין ואחת מלמטה`;

export function msg1(it, v) {
  const { a, b } = it;
  if (v === (a - b) * b) return 'הרצועה היא לכל אורך הצלע, כולל הפינה';
  if (v === 2 * a * b) return 'זה השטח של שתי הרצועות. כאן שואלים על אחת';
  if (v === a * a) return 'זה השטח של כל הריבוע. כאן שואלים על רצועה אחת';
  return `הרצועה היא מלבן: האורך שלו [[${a}]] והרוחב [[${b}]]`;
}
export const check1 = (it, vals) => noStop(checkBoxes([it.a * it.b], vals, (i, v) => msg1(it, v), ['שטח']));
export const solved1 = (it) => `השטח של רצועה אחת: [[${it.a} * ${it.b} = ${it.a * it.b}]]`;

const sum = (it) => `${it.a * it.a} - ${it.a * it.b} - ${it.a * it.b}`;
const low = (it) => it.a * it.a - 2 * it.a * it.b;
export const ask2 = (it) => `בציור נשאר ריבוע שצלעו [[${it.a - it.b}]], אבל החשבון [[${sum(it)}]] נותן רק [[${low(it)}]], פחות מהשטח שלו. כמה חסר?`;
export function msg2(it, v) {
  const c = it.a - it.b;
  if (v === c * c) return `זה השטח של הריבוע שנשאר. כמה צריך להוסיף ל-[[${low(it)}]] כדי להגיע אליו?`;
  return `מחשבים את השטח של הריבוע שנשאר ומשווים ל-[[${low(it)}]]`;
}
export const check2 = (it, vals) => noStop(checkBoxes([it.b * it.b], vals, (i, v) => msg2(it, v), ['מספר החסר']));
export const solved2 = (it) => `הפינה ירדה פעמיים, ולכן מחזירים אותה פעם אחת: [[${it.b} * ${it.b} = ${it.b * it.b}]]`;
/** under the picture once step 2 is over: a line of its own */
export const total = (it) => `[[${sum(it)} + ${it.b * it.b} = ${(it.a - it.b) ** 2}]]`;

export const parts3 = ['= x^2 - ', 'א', 'x + ', 'ב'];
export const lead3 = (it) => sqStr(-it.p);
export const answers3 = (it) => [2 * it.p, it.p * it.p];
export function msg3(it, i, v) {
  const { p } = it;
  if (Number.isInteger(v) && v > 0) {
    if (i === 0 && v === p) return `[[${p}x]] הוא השטח של רצועה אחת, ויש שתי רצועות`;
    if (i === 1 && v === 2 * p) return `הפינה היא ריבוע שצלעו [[${p}]]`;
  }
  return sqMsg(p, i ? 'const' : 'mid', v);
}
export const check3 = (it, vals) => slotBoxes(answers3(it), vals, (nums) => [...new Set(nums.map((v, i) => (v === answers3(it)[i] ? null : msg3(it, i, v))).filter(Boolean))]);
export const solved3 = (it) => `[[${sqStr(-it.p)}]] שווה [[x^2 - ${2 * it.p}x + ${it.p * it.p}]]`;
