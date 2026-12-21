/* "כמה נקודות משותפות?" (qtypes ix-2-1-a "משיק נטוי ואין חיתוך"), tab "תרגול נוסף" of chapter "2. ישר–פרבולה".
   A parabola y = x^2 + bx + c and a slanted line y = mx + n: tidy to x^2 + Ax + B = 0 (typed), Δ (typed), how many
   common points (3 options), then where (typed; no step 4 when there are none). Pure logic. Tests: ./how-many-common.test.mjs
   Kinds: T one point 40%, N none 35% (Δ ≥ -40), W two points with whole x 25%. The head and steps 1-3 are the same for
   all of them (no picture, no box count that gives the case away; steps show one by one).
   m ±1..±4, |n|, |b| ≤ 6, -10 ≤ c ≤ 16, A = b - m ≠ 0, B = c - n ≠ 0. */
import { ri, nz, shuffle, noStop, rootBoxes, SIGNED, MOVE_SIGN, subMsg } from '../equations-advanced/more-kit.js';
import { num, poly } from '../new/core.js';
import { lineStr } from '../linear-function/more-kit.js';
import { at, checkBoxes, makeDeckOf } from './more-kit.js';

export const TEXT = {
  title: 'כמה נקודות משותפות?',
  label1: 'משווים ומסדרים',
  label2: 'חישוב Δ',
  label3: 'כמה נקודות?',
  label4: 'איפה הן?',
  intro1: 'השוו בין שני הביטויים והעבירו הכול לאגף אחד: [[x^2 + ?x + ? = 0]]',
  signed: SIGNED,
  ask3: 'כמה נקודות משותפות יש לפרבולה ולישר?',
  lesson: 'משווים, מסדרים ומחשבים [[Δ]]: הסימן שלו אומר כמה נקודות משותפות יש לישר ולפרבולה',
};
const KINDS = ['T', 'N', 'W'];

function card(kind, b, c, m, n, key) {
  const A = b - m, B = c - n, D = A * A - 4 * B, s = Math.sqrt(D);
  const xs = kind === 'T' ? [-A / 2] : kind === 'W' ? [(-A - s) / 2, (-A + s) / 2] : [];
  return { key, kind, b, c, m, n, A, B, D, xs, sig: `${b},${c},${m},${n}` };
}
export function make(r, kind, key) {
  for (;;) {
    const m = nz(r, -4, 4), n = ri(r, -6, 6), b = ri(r, -6, 6), c = ri(r, -10, 16);
    const A = b - m, B = c - n, D = A * A - 4 * B;
    if (!A || !B) continue;
    if (kind === 'T' ? D !== 0 : kind === 'N' ? !(D < 0 && D >= -40) : !(D > 0 && Number.isInteger(Math.sqrt(D)))) continue;
    return card(kind, b, c, m, n, key);
  }
}
// his two: y = x^2 and y = 2x - 1 (one point, (1, 1)); y = x^2 + 2 and y = x (none, Δ = -7)
export const FIXED = [(key) => card('T', 0, 0, 2, -1, key), (key) => card('N', 0, 2, 1, 0, key)];
export const makeDeck = (r = Math.random) => makeDeckOf(r, KINDS, [8, 7, 5], make, 'hc', FIXED);

export const parabola = (it) => `y = ${poly([1, it.b, it.c])}`;
export const line = (it) => lineStr(it.m, it.n);
export const eqOf = (it) => `${poly([1, it.A, it.B])} = 0`;
export const head = (it) => `הפרבולה [[${parabola(it)}]] והישר [[${line(it)}]]`;

/* step 1 */
export const rows1 = () => [{ name: 'המספר שלפני x', unit: '' }, { name: 'המספר החופשי', unit: '' }];
export function msg1(it, i, v, all) {
  if (all[0] === -it.A && all[1] === -it.B) return 'השאירו את [[x^2]] חיובי';
  if (v === (i ? it.c + it.n : it.b + it.m)) return MOVE_SIGN;
  return 'חשבו: האיבר של הפרבולה פחות האיבר של הישר';
}
export const check1 = (it, vals) => checkBoxes([it.A, it.B], vals, (i, v, all) => msg1(it, i, v, all), ['המספר שלפני [[x]]', 'המספר החופשי']);
export const solved1 = (it) => `[[${eqOf(it)}]]`;

/* step 2 */
export const intro2 = 'חשבו את [[Δ]] של המשוואה שקיבלתם';
export const rows2 = () => [{ name: 'Δ =', unit: '' }];
export function msg2(it, v) {
  if (v === it.A * it.A + 4 * it.B) return 'יש מינוס לפני [[4ac]]';
  if (it.A < 0 && v === -it.A * it.A - 4 * it.B) return 'מספר שלילי בריבוע הוא חיובי';
  return '[[Δ = b^2 - 4ac]], עם המספרים שמצאתם';
}
export const check2 = (it, vals) => checkBoxes([it.D], vals, (i, v) => msg2(it, v), ['[[Δ]]']);
export const solved2 = (it) => `[[Δ = ${it.D}]]`;

/* step 3 */
export const OPTS3 = [{ key: 'W', text: 'שתי נקודות' }, { key: 'T', text: 'נקודה אחת, הישר משיק' }, { key: 'N', text: 'אין נקודות' }];
export const why3 = (it) => ({
  W: `[[Δ = ${it.D}]] חיובי, ולכן יש שתי נקודות משותפות`,
  T: 'כאן [[Δ = 0]], ולכן יש רק נקודה אחת: הישר משיק לפרבולה',
  N: `[[Δ = ${it.D}]] שלילי, ולכן אין נקודות משותפות`,
}[it.kind]);

/* step 4: T the point, W the two x's (any order) */
export const intro4 = (it) => (it.kind === 'T' ? 'מצאו את הנקודה המשותפת' : 'מצאו את ערכי [[x]] של שתי הנקודות');
export const rows4 = (it) => (it.kind === 'T' ? [{ name: 'x =', unit: '' }, { name: 'y =', unit: '' }] : [{ name: 'x =', unit: '' }, { name: 'x =', unit: '' }]);
export const left = (it, x) => at([1, it.A, it.B], x);
export function check4(it, vals) {
  if (it.kind === 'W') return rootBoxes(it.xs, vals, (v) => left(it, v), 0, ['ערך הראשון', 'ערך השני']);
  const [x] = it.xs, y = it.m * x + it.n;
  return checkBoxes([x, y], vals, (i, v, all) => {
    if (i === 0) return Number.isInteger(v) ? subMsg(v, left(it, v), 0) : 'ה-[[x]] של הנקודה הוא מספר שלם';
    return all[0] === x ? 'הציבו את ה-[[x]] שמצאתם במשוואת הישר' : null;
  }, ['[[x]]', '[[y]]']);
}
export const yLine = (it, x) => it.m * x + it.n;
export const solved4 = (it) => (it.kind === 'T'
  ? `הישר משיק לפרבולה בנקודה [[(${num(it.xs[0])}, ${num(yLine(it, it.xs[0]))})]]`
  : `הנקודות: [[(${num(it.xs[0])}, ${num(yLine(it, it.xs[0]))})]] וגם [[(${num(it.xs[1])}, ${num(yLine(it, it.xs[1]))})]]`);
