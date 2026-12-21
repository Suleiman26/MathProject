/* "מתי הישרים לא נפגשים?" (qtypes ix-1-1-g "השיפוע שמונע פגישה"), tab "תרגול נוסף" of chapter "1. ישר–ישר".
   One line is given, the other is y = mx + b₂ with its slope missing: which m leaves them with no meeting point
   (typed), then the meeting point for another m (typed). Pure logic. Tests: ./no-meet.test.mjs
   Card: m₁ ±2..±5, b₁ ±1..±8 (≠ ±m₁, Fable), b₂ ≠ 0, b₁, ±m₁; line 1 written y = 3x + 1 (30%), y = 1 + 3x (20%) or
   y - 3x = 1 (50%, y first; Fable's result review); m₂ ±1..±5, ≠ ±m₁, with a whole meeting x ±1..±6, |y| ≤ 20, y ≠ 0, x. */
import { ri, pick, nz } from '../equations-advanced/more-kit.js';
import { num } from '../new/core.js';
import { lineForm, checkBoxes, makeDeckOf } from './more-kit.js';

export const TEXT = {
  title: 'מתי הישרים לא נפגשים?',
  label1: 'בלי נקודת חיתוך',
  label2: 'נקודת החיתוך',
  intro1: 'לאיזה [[m]] אין לישרים נקודת חיתוך?',
  lesson: 'לישרים עם אותו שיפוע ומספר חופשי שונה אין נקודת חיתוך. בכל שיפוע אחר הם נפגשים בנקודה אחת',
};
const KINDS = ['std', 'flip', 'left'];

function card(m1, b1, b2, m2, form, key) {
  const x = (b2 - b1) / (m1 - m2), y = m1 * x + b1;
  return { key, m1, b1, b2, m2, form, x, y, line1: lineForm(m1, b1, form), line2: `y = mx ${b2 < 0 ? '-' : '+'} ${Math.abs(b2)}`, sig: `${m1},${b1},${b2},${m2}` };
}
export function make(r, form, key) {
  for (;;) {
    const m1 = ri(r, 2, 5) * pick(r, [-1, 1]);
    const b1 = nz(r, -8, 8, [m1, -m1]), b2 = nz(r, -8, 8, [m1, -m1, b1]);
    const m2 = nz(r, -5, 5, [m1, -m1]);
    const it = card(m1, b1, b2, m2, form, key);
    if (Number.isInteger(it.x) && it.x !== 0 && Math.abs(it.x) <= 6 && it.y !== 0 && Math.abs(it.y) <= 20 && it.y !== it.x) return it;
  }
}
export const FIXED = [(key) => card(3, 1, -2, 2, 'std', key)];      // his example: m = 3; (-3, -8)
export const makeDeck = (r = Math.random) => makeDeckOf(r, KINDS, [3, 2, 5], make, 'nm', FIXED);

export const head = (it) => `נתונים שני ישרים: [[${it.line1}]] וגם [[${it.line2}]]`;

export const rows1 = () => [{ name: 'm =', unit: '' }];
export function msg1(it, v) {
  if (v === -it.m1) return `השיפועים הפוכים בסימן, לא שווים, ולכן הישרים נפגשים${it.form === 'left' ? '. קודם מבודדים את [[y]]' : ''}`;
  if (v === it.b1 || v === it.b2) return 'זה מספר חופשי, לא שיפוע';
  return 'עם ה-[[m]] הזה השיפועים שונים, ולכן הישרים נפגשים';
}
export const check1 = (it, vals) => checkBoxes([it.m1], vals, (i, v) => msg1(it, v), ['[[m]]']);
export const solved1 = (it) => `כאשר [[m = ${it.m1}]] השיפועים שווים והמספרים החופשיים שונים: הישרים מקבילים`;

export const intro2 = (it) => `ואם [[m = ${it.m2}]], מה נקודת החיתוך?`;
export const rows2 = () => [{ name: 'x =', unit: '' }, { name: 'y =', unit: '' }];
export function msg2(it, i, v, all) {
  if (i === 0) {
    if (!Number.isInteger(v)) return 'ה-[[x]] של נקודת החיתוך הוא מספר שלם';
    return `ב-[[x = ${num(v)}]] הישרים בגובה [[${num(it.m1 * v + it.b1)}]] ו-[[${num(it.m2 * v + it.b2)}]], לא באותו גובה`;
  }
  return all[0] === it.x ? 'הציבו את ה-[[x]] שמצאתם באחד הישרים' : null;
}
export const check2 = (it, vals) => checkBoxes([it.x, it.y], vals, (i, v, all) => msg2(it, i, v, all), ['[[x]]', '[[y]]']);
export const solved2 = (it) => `נקודת החיתוך: [[(${it.x}, ${it.y})]]`;
