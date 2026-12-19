/* "בלי גרף" (qtypes pp-9-1-a), chapter "9. עלייה/ירידה" (plan-parabola-practice-3.md + Fable review).
   Only the formula y = ax^2 + bx + c: a ∈ {1, −1, 2, −2} (∪ / ∩ 50 / 50), vertex x h ∈ ±{1…5}, b = −2ah,
   c = 0 (20%) or ±{1…9}. Step 1: the vertex x (./vertex-x.js). Step 2: the opening (∪ / ∩). Step 3: the rising and
   falling ranges in his chapter-9 rows (./RangeStep.jsx: MonoRows + monoCheck of ../extras.jsx); our messages here.
   Fixed card (Sulaiman's example): y = −x^2 + 4x (h = 2, ∩). Pure logic, no React. Tests: ./mono-no-graph.test.mjs */
import { fq, pick, deckOf } from './pp-kit.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { num } from '../../new/core.js';

export const TEXT = {
  title: 'בלי גרף', label2: 'כיוון הפתיחה', ask2: 'לאן הפרבולה פתוחה?', label3: 'תחומי עלייה וירידה',
  lesson: 'ה-[[x]] של הקודקוד הוא הגבול: פרבולה ∪ יורדת לפניו ועולה אחריו, ופרבולה ∩ עולה לפניו ויורדת אחריו',
};
export const OPEN_OPTS = [{ key: 'up', text: 'כלפי מעלה (∪)' }, { key: 'down', text: 'כלפי מטה (∩)' }];
const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));

const card = (key, a, h, c) => ({ key, a, h, b: -2 * a * h, c, up: a > 0, sig: `${a}|${h}|${c}` });
export function make(r = Math.random, key = 'n1') {
  const a = pick(r, [1, -1, 2, -2]);
  const h = (r() < 0.5 ? 1 : -1) * ri(r, 1, 5);
  const c = r() < 0.2 ? 0 : (r() < 0.5 ? 1 : -1) * ri(r, 1, 9);
  return card(key, a, h, c);
}
export const FIXED = [(key) => card(key, -1, 2, 0)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 'n'), FIXED);

export const head = (it) => `בלי גרף: [[y = ${fq(it.a, it.b, it.c)}]]`;
export const wrong2 = (it) => `המקדם של [[x^2]] הוא [[${num(it.a)}]], מספר ${it.a < 0 ? 'שלילי' : 'חיובי'}`;
export const why2 = (it) => `[[a = ${num(it.a)}]], ולכן ${it.a < 0 ? '[[a < 0]]' : '[[0 < a]]'}`;

const y = (it, x) => it.a * x * x + it.b * x + it.c;
const rowText = (R) => (R.dir === 'gt' ? `${num(R.n)} < x` : `x < ${num(R.n)}`);
/** a monoCheck result (his codes) + his monoRow of each row → { kind: 'warn' | 'err', lines } */
export function rangeMsg(it, res, R, F) {
  if (res.code === 'empty') return { kind: 'warn', lines: ['השלימו את שתי השורות: [[x]] במשבצת אחת ומספר בשנייה'] };
  if (res.code === 'form') return { kind: 'warn', lines: ['בכל שורה [[x]] במשבצת אחת ומספר בשנייה'] };
  if (res.code === 'num') return { kind: 'err', lines: [`הגבול בין העלייה לירידה הוא ה-[[x]] של הקודקוד, [[x = ${num(it.h)}]]`] };
  // 'dir': the first wrong row, its own claim failing at two real points on the side it names (Fable SHOULD: the row as read;
  // short, so it fits above the site keypad at 320×568)
  const isRise = !res.rise;
  const row = isRise ? R : F;
  const [p, q] = row.dir === 'gt' ? [it.h + 1, it.h + 2] : [it.h - 2, it.h - 1];
  const y1 = y(it, p), y2 = y(it, q);
  return {
    kind: 'err',
    lines: [`כאשר [[${rowText(row)}]] היא לא ${isRise ? 'עולה' : 'יורדת'}: מ-[[x = ${num(p)}]] ל-[[x = ${num(q)}]] הערך ${y2 > y1 ? 'עולה' : 'יורד'} מ-[[${num(y1)}]] ל-[[${num(y2)}]]`],
  };
}
export const solved = (it) => {
  const L = `[[x < ${num(it.h)}]]`, Rt = `[[${num(it.h)} < x]]`;
  return it.up ? `עולה כאשר ${Rt}, ויורדת כאשר ${L}` : `עולה כאשר ${L}, ויורדת כאשר ${Rt}`;
};
