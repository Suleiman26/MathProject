/* "איפה הנקודה הנמוכה?" (qtypes pp-2-2-b), chapter "2. הזזות של פרבולה", group "הזזה אופקית". y = a(x − p)^2 with
   a ∈ {1, 2, 3, ½} (always > 0), p ∈ ±{1…7} (p > 0 in half). No graph (it would give the answer away).
   Step 1: type the lowest point (x and y, by value). Step 2: which way y = ax^2 moved (4 options).
   Messages never hand over the answer to the very mistake of the idea (Fable review MUST): typing −p shows that
   number failing ("(2 + 2)^2 = 16, not 0"). Chapter 2 never says "קודקוד" (board #140).
   Pure logic, no React. Tests: ./low-point.test.mjs */
import { fv, pt, units, ltr, pick, deckOf } from './pp-kit.js';
import { readNum, same } from '../../statistics/num-check.js';
import { num, signed } from '../../new/core.js';

export const TEXT = {
  title: 'הנקודה הנמוכה', label1: 'הנקודה הנמוכה', label2: 'כיוון ההזזה',
  lesson: 'ב-[[y = (x - p)^2]] הנקודה הנמוכה היא [[(p, 0)]]: ריבוע אף פעם לא שלילי, ושם הוא [[0]]',
};
export const NAMES = [`שיעור ה-${ltr('x')}`, `שיעור ה-${ltr('y')}`];
export const rows = NAMES.map((name) => ({ name }));
const DIRS = ['left', 'right', 'up', 'down'];
const WORD = { left: 'שמאלה', right: 'ימינה', up: 'למעלה', down: 'למטה' };

export function make(r = Math.random, key = 'l1') {
  const a = pick(r, [1, 1, 2, 3, 0.5]);
  const p = (r() < 0.5 ? 1 : -1) * (1 + Math.floor(r() * 7));
  const n = Math.abs(p);
  const opts = DIRS.map((d) => ({ key: d, text: `${units(n)} ${WORD[d]}` }));
  return { key, a, p, right2: p > 0 ? 'right' : 'left', opts, sig: `${a}|${p}` };
}
export const makeDeck = (r = Math.random) => deckOf(make, r, 'l');

export const formula = (it) => fv(it.a, it.p, 0);
export const head = (it) => `מהי הנקודה הנמוכה ביותר של הפרבולה [[y = ${formula(it)}]]?`;
export const ask2 = (it) => `לאן זזה הפרבולה [[y = ${fv(it.a, 0, 0)}]] כדי לקבל את [[y = ${formula(it)}]]?`;
const bracket = (it) => (it.p > 0 ? `x - ${it.p}` : `x + ${-it.p}`);

/** one line for a wrong x / a wrong y (v = the typed number) */
export function msgX(it, v) {
  if (same(v, -it.p)) {
    const t = -it.p;
    return `הציבו [[x = ${num(t)}]] בסוגריים: [[(${num(t)} ${signed(-it.p)})^2 = ${(t - it.p) ** 2}]] ולא [[0]], אז איזה [[x]] מאפס אותם?`;
  }
  return 'הנקודה הנמוכה היא במקום שבו הביטוי שבסוגריים מתאפס';
}
export function msgY(it, v) {
  if (same(v, it.a * it.p * it.p)) return 'זה הגובה של הנקודה שעל ציר [[y]], לא של הנקודה הנמוכה';
  return `כמה שווה [[${formula(it)}]] כאשר [[${bracket(it)} = 0]]?`;
}
/** NumStep check: { empty } | { missing, note } | { ok, msgs } (at most 2 lines, never the same twice) */
export function check(it, vals) {
  const txt = vals.map((v) => String(v || '').trim());
  if (txt.every((t) => !t)) return { empty: true };
  const nums = txt.map(readNum);
  const missing = nums.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
  if (missing.length) {
    const blank = missing.every((i) => !txt[i]);
    const what = missing.map((i) => NAMES[i]).join(' ואת ');
    return { missing, note: blank ? `השלימו גם את ${what}` : `בתיבה של ${missing.map((i) => NAMES[i]).join(' ושל ')} כתבו מספר בלבד` };
  }
  const ok = [same(nums[0], it.p), same(nums[1], 0)];
  const msgs = [];
  if (!ok[0]) msgs.push(msgX(it, nums[0]));
  if (!ok[1]) msgs.push(msgY(it, nums[1]));
  return { ok, msgs: [...new Set(msgs)] };
}
export const solved = (it) => `הנקודה הנמוכה ביותר: [[${pt(it.p, 0)}]]`;

export function wrong2(it, said) {
  if (said === 'up' || said === 'down') return 'שיעור ה-[[y]] של הנקודה הנמוכה נשאר [[0]]: זו הזזה אופקית';
  return `[[${pt(it.p, 0)}]] ${it.p > 0 ? 'מימין' : 'משמאל'} לראשית`;
}
export const why2 = (it) => `הנקודה הנמוכה עברה מ-[[(0, 0)]] ל-[[${pt(it.p, 0)}]]`;
