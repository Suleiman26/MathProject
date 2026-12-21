/* "איזה זמן מתאים?" (qtypes pp-8-1-c, his "מתי הכדור נוחת"), chapter "8. שורשים" (plan-parabola-practice-5.md + Fable
   review 1221-b). h = −5t^2 + 5s·t + c, metres after t seconds. Kinds:
   L 40% thrown from a roof, when does it land: roots −p, q (p < q), c = 5pq ≤ 50, height 0;
   U 35% / D 10% / B 15% kicked from the ground (c = 0), when is it at height H = 5pq: two positive times p < q,
   p + q ≤ 6 (Fable SHOULD): U the first time, D on the way down, B both.
   So "always the bigger time" is right on L + D = 50%, "always the first" on 35%.
   Step 1: b and c of the tidy equation t^2 + bt + c = 0. Step 2: its two solutions, any order. Step 3: which one fits.
   Fixed card (Sulaiman's example): h = −5t^2 + 10t + 15 (L, −1 and 3). Pure logic, no React. Tests: ./ball-time.test.mjs */
import { fq, ltr, pick, deckOf, readRows } from './pp-kit.js';
import { wpick, pairBoxes, withFixed } from '../../equations-advanced/more-kit.js';
import { same } from '../../statistics/num-check.js';
import { num } from '../../new/core.js';

export const TEXT = {
  title: 'איזה זמן מתאים?', label1: 'משוואה מסודרת', label2: 'שני הפתרונות', label3: 'הזמן שמתאים לשאלה',
  ask1: 'הציבו את הגובה במקום [[h]], העבירו הכול לאגף אחד וחלקו ב-[[(-5)]] את שני האגפים. מהם [[b]] ו-[[c]] במשוואה [[t^2 + bt + c = 0]]?',
  ask2: 'פתרו את המשוואה. מהם שני הפתרונות?',
  ask3: 'איזה פתרון עונה על השאלה?',
  lesson: 'לא כל פתרון של המשוואה עונה על השאלה: בודקים מה כל זמן אומר בסיפור',
};
export const ROOF = [[1, 2], [1, 3], [2, 3], [1, 4], [2, 4], [1, 5], [2, 5], [1, 6]];
export const GROUND = ROOF.filter(([p, q]) => p + q <= 6);

function card(key, kind, p, q) {
  const roots = kind === 'L' ? [-p, q] : [p, q];
  const s = roots[0] + roots[1], H = kind === 'L' ? 0 : 5 * p * q;
  return {
    key, kind, roots, H, h1: 5 * s, h0: kind === 'L' ? 5 * p * q : 0,     // h = −5t^2 + h1·t + h0
    b: -s, c: roots[0] * roots[1], right: { L: 'late', U: 'early', D: 'late', B: 'both' }[kind], sig: `${kind}|${p}|${q}`,
  };
}
export function make(r = Math.random, key = 'b1') {
  const kind = wpick(r, [['L', 40], ['U', 35], ['D', 10], ['B', 15]]);
  return card(key, kind, ...pick(r, kind === 'L' ? ROOF : GROUND));
}
export const FIXED = [(key) => card(key, 'L', 1, 3)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 'b'), FIXED);

const inT = (s) => s.replace(/x/g, 't');
export const head = (it) => `${it.kind === 'L' ? 'זורקים כדור מגג' : 'בועטים בכדור מהקרקע'}. הגובה שלו במטרים, אחרי [[t]] שניות:`;
export const formula = (it) => `[[h = ${inT(fq(-5, it.h1, it.h0))}]]`;
export const question = (it) => ({
  L: 'מתי הכדור נוחת?',
  U: `מתי הכדור מגיע לראשונה לגובה [[${it.H}]] מטרים?`,
  D: `מתי הכדור בגובה [[${it.H}]] מטרים בדרך למטה?`,
  B: `באילו זמנים הכדור נמצא בגובה [[${it.H}]] מטרים?`,
}[it.kind]);
export const tidy = (it) => `${inT(fq(1, it.b, it.c))} = 0`;

export const rows1 = [{ name: ltr('b =') }, { name: ltr('c =') }];
const DIV = 'מחלקים ב-[[(-5)]]', FLIP = 'חילוק ב-[[(-5)]] הופך את הסימן';
export function msgB(it, t) {
  if (same(Math.abs(t), Math.abs(5 * it.b))) return `גם את המקדם של [[t]] ${DIV}`;
  if (same(t, -it.b)) return `${FLIP} של המקדם של [[t]]`;
  return 'המקדם [[b]] לא מתאים, בדקו שוב את החילוק';
}
export function msgC(it, t) {
  if (it.H && same(t, 0)) return `הגובה הוא [[${it.H}]] ולא [[0]], גם אותו מעבירים אגף`;
  if (same(Math.abs(t), Math.abs(5 * it.c))) return `גם את המספר החופשי ${DIV}`;
  if (same(t, -it.c)) return `${FLIP} של המספר החופשי`;
  return 'המספר [[c]] לא מתאים, בדקו שוב את החילוק';
}
export function check1(it, vals) {
  const rd = readRows(vals, [ltr('b'), ltr('c')]);
  if (!rd.nums) return rd;
  const ok = [same(rd.nums[0], it.b), same(rd.nums[1], it.c)];
  return { ok, msgs: [ok[0] ? null : msgB(it, rd.nums[0]), ok[1] ? null : msgC(it, rd.nums[1])].filter(Boolean) };
}
export const solved1 = (it) => `המשוואה המסודרת: [[${tidy(it)}]]`;

export const rows2 = [{ name: ltr('t₁ =') }, { name: ltr('t₂ =') }];
export const valAtT = (it, t) => t * t + it.b * t + it.c;
export function check2(it, vals) {
  return pairBoxes(it.roots, vals, (i, t, nums) => {
    if (it.roots.includes(t) && nums.filter((x) => x === t).length > 1) return 'את אותו פתרון כתבתם פעמיים';
    if (it.roots.includes(t)) return null;
    const v = num(valAtT(it, t));
    return v === '0' ? 'כאן הפתרונות הם מספרים שלמים' : `בהצבה של [[t = ${num(t)}]] באגף שמאל מקבלים [[${v}]], לא [[0]]`;
  }, ['פתרון הראשון', 'פתרון השני']);
}
export const solved2 = (it) => `הפתרונות: [[t = ${it.roots[0]}]] או [[t = ${it.roots[1]}]]`;

export const opts3 = (it) => [
  { key: 'early', text: `[[t = ${it.roots[0]}]]` }, { key: 'late', text: `[[t = ${it.roots[1]}]]` }, { key: 'both', text: 'שני הזמנים' },
];
export function wrong3(it, said) {
  const [p, q] = it.roots;
  if (it.kind === 'L') return `[[t = ${p}]] הוא זמן שלילי, לפני הזריקה`;
  if (it.kind === 'B') return `הכדור נמצא בגובה הזה גם ב-[[t = ${said === 'early' ? q : p}]]`;
  if (said === 'both') return it.kind === 'U' ? 'שאלנו רק על הפעם הראשונה' : 'שאלנו רק על הדרך למטה';
  return it.kind === 'U' ? `ב-[[t = ${q}]] הכדור כבר בדרך למטה` : `ב-[[t = ${p}]] הכדור עדיין בדרך למעלה`;
}
const secs = (n) => (n === 1 ? 'שנייה אחת' : `[[${n}]] שניות`);
export function why3(it) {
  const [p, q] = it.roots;
  if (it.kind === 'L') return `הכדור נוחת אחרי ${secs(q)}. הפתרון [[${p}]] נפסל: הוא לפני הזריקה`;
  if (it.kind === 'U') return `הכדור מגיע לגובה הזה לראשונה אחרי ${secs(p)}, בדרך למעלה`;
  if (it.kind === 'D') return `הכדור שוב בגובה הזה אחרי ${secs(q)}, בדרך למטה`;
  return `פעם אחת בדרך למעלה, אחרי ${secs(p)}, ופעם אחת בדרך למטה, אחרי ${secs(q)}`;
}
