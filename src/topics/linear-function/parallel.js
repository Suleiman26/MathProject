/* "מקביל דרך נקודה" (qtypes lf-8-1-b), tab "תרגול נוסף" of chapter "8. ישר מ-m ונקודה" (no sub-units).
   A line and a point: step 1 the slope of the parallel line, step 2 its b.
   Pure logic, no React. Tests: node --test src/topics/linear-function/parallel.test.mjs
   Card: m in ±2..±5, b0 in ±1..±6 with |b0| ≠ |m| (Fable: else "the free number" and "the sign" fit one value), a point
   with x in ±1..±4 and |y| ≤ 12, the new b ≠ 0, b0, y with |b| ≤ 20.
   Written "y = 3x - 5" 50%, "y = -5 + 3x" 20%, "y - 3x = -5" 30%, so "copy the first number" fails on half.
   "Parallel = the same slope" is not taught in this topic: the head says it on every card (ASK SULAIMAN).
   Sulaiman's own card (y = 3x − 5 through (1, 4)) is dealt once among the first 8 (withFixed). */
import { ri, pick, lineStr, sumStr, checkNums, short, makeDeck } from './more-kit.js';
import { withFixed } from '../equations-advanced/more-kit.js';

export const TEXT = {
  title: 'מקביל דרך נקודה',
  rule: 'לישרים מקבילים יש אותו שיפוע',
  label1: 'השיפוע',
  intro1: 'מה השיפוע [[m]] של הישר המקביל?',
  label2: 'המספר החופשי',
  intro2: 'הציבו את הנקודה ב-[[y = mx + b]] ומצאו את [[b]]',
  lesson: 'ישר מקביל מקבל את השיפוע מהישר הנתון, ואת [[b]] מוצאים בהצבת הנקודה',
};
export const FORMS = ['plain', 'flip', 'left'];
export const lineText = (m, b0, form) => (form === 'left'
  ? `${sumStr([[1, 'y'], [-m, 'x']])} = ${b0}` : lineStr(m, b0, form === 'flip'));

export function card(m, b0, x, y, form) {
  return { m, b0, x, y, b: y - m * x, form, line: lineText(m, b0, form), sig: `${m},${b0},${x},${y},${form}` };
}
export function make(r = Math.random) {
  const m = ri(r, 2, 5) * pick(r, [-1, 1]);
  const f = r();
  const form = f < 0.5 ? 'plain' : f < 0.7 ? 'flip' : 'left';
  for (;;) {
    const b0 = ri(r, 1, 6) * pick(r, [-1, 1]);
    const x = ri(r, 1, 4) * pick(r, [-1, 1]), y = ri(r, -12, 12);
    const b = y - m * x;
    if (Math.abs(b0) === Math.abs(m) || b0 === y || !b || b === b0 || Math.abs(b) > 20) continue;
    return card(m, b0, x, y, form);
  }
}
export const FIXED = card(3, -5, 1, 4, 'plain');
export const deck = (r = Math.random) => withFixed(r, makeDeck(make, r), [(key) => ({ ...FIXED, key })]);

export const head = (it) => `ישר מקביל לישר [[${it.line}]] ועובר דרך הנקודה [[(${it.x}, ${it.y})]]`;

/* step 1 */
export const rows1 = () => [{ name: 'm =', unit: '' }];
export function msg1(it, v) {
  if (v === it.b0) return `[[${it.b0}]] הוא המספר החופשי, לא השיפוע`;
  if (v === -it.m) return it.form === 'left' ? 'כשמעבירים את ה-[[x]] לאגף השני, הסימן שלו מתהפך' : 'בדקו את הסימן של המספר שכופל את [[x]]';
  return 'לישר המקביל יש אותו שיפוע כמו לישר הנתון';
}
export const check1 = (it, vals) => checkNums([it.m], vals, (i, v) => msg1(it, v), ['השיפוע']);
export const solved1 = (it) => (it.form === 'plain' ? `השיפוע של שני הישרים הוא [[${it.m}]]`
  : `[[${lineStr(it.m, it.b0)}]], ולכן השיפוע של שני הישרים הוא [[${it.m}]]`);

/* step 2 */
export const rows2 = () => [{ name: 'b =', unit: '' }];
export function msg2(it, v) {
  if (v === it.b0) return 'זה המספר החופשי של הישר הנתון. אז זה אותו ישר, והנקודה לא עליו';
  if (v === it.y) return 'זה ה-[[y]] של הנקודה. הציבו גם את ה-[[x]] שלה';
  const s = short(v), got = short(it.m * it.x + v);
  if (s === null || got === null) return TEXT.intro2;
  return `עם [[b = ${s}]], בהצבה של [[x = ${it.x}]] מקבלים [[y = ${got}]] ולא [[${it.y}]]`;
}
export const check2 = (it, vals) => checkNums([it.b], vals, (i, v) => msg2(it, v), ['[[b]]']);
export const solved2 = (it) => [
  `מציבים את הנקודה: [[${it.y} = ${it.m * it.x} + b]]`,
  `[[b = ${it.b}]], והישר הוא [[${lineStr(it.m, it.b)}]]`,
];
