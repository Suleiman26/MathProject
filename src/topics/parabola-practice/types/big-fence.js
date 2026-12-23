/* "הגדר הכי גדולה" (qtypes pp-6-1-c), chapter "6. שרטוט חופשי". Approved change (Abed, 23.12.2026): typed steps, the student draws nothing.
   A rectangle stands against a wall and a fence of L metres closes its other three sides; x = each of the two sides that leave the wall.
     1 the area function, typed and checked by value (any right form)      A = x(L − 2x)
     2 the x of the vertex                                                 x = L / 4
     3 the largest area                                                    A = L² / 8
   Not the live neighbours: pp-9-1-b gives the function and asks where it rises, qs-6-1-d is a closed rectangle with a given area.
   L = 4h, h from HS (whole numbers all the way; h < 5 left out: there two different slips of step 3 give the same number).
   First card: the approved example, L = 20. After it: never the same length or the same story twice in a row.
   Always x = L / 4 (the fence always has three sides): a student who notices it still has to write the function and the area.
   Pure logic, no React. Tests: node --test src/topics/parabola-practice/types/big-fence.test.mjs */
import { ltr, readRows } from './pp-kit.js';
import { bag } from '../../equations-advanced/more-kit.js';
import { same as eqNum } from '../../statistics/num-check.js';
import { onceCheck } from '../../statistics/once-check.js';
import { readExpr, same, hasX, niceValue } from '../../../components/expr-step/expr-read.js';
import { num } from '../../new/core.js';

export const TEXT = {
  title: 'הגדר הכי גדולה', label1: 'פונקציית השטח', label2: `ה-${ltr('x')} של השטח הגדול ביותר`, label3: 'השטח הגדול ביותר',
  mark: 'נסמן ב-[[x]] את האורך של כל אחת משתי הצלעות שיוצאות מהקיר',
  ask1: 'כתבו את השטח [[A]] כמכפלה: צלע כפול צלע',
  ask2: 'באיזה [[x]] השטח הוא הגדול ביותר?', ask3: 'מה השטח הגדול ביותר?', scale: 'הציור לא בקנה מידה',
  lesson: 'הפרבולה פתוחה כלפי מטה, ולכן הקודקוד הוא הנקודה הגבוהה ביותר: ה-[[x]] שלו הוא אורך הצלע, והגובה שלו הוא השטח הגדול ביותר',
};
export const STORIES = {
  garden: ['גינה מלבנית צמודה לקיר של בית', 'לגינה'],
  coop: ['לול מלבני צמוד לקיר של אסם', 'ללול'],
  dogs: ['מגרש מלבני לכלבים צמוד לקיר של בניין', 'למגרש'],
  sheep: ['מכלאה מלבנית לכבשים צמודה לקיר של מחסן', 'למכלאה'],
  petting: ['פינת חי מלבנית צמודה לקיר של בית ספר', 'לפינה'],
};
export const HS = [5, 6, 7, 8, 9, 10, 11, 12, 15, 20, 25];

export const card = (key, story, h) => ({ key, story, h, L: 4 * h, far: 2 * h, S: 2 * h * h, sig: `${story}|${h}` });
export function makeDeck(r = Math.random) {
  const nextH = bag(r, HS), nextStory = bag(r, Object.keys(STORIES));
  const other = (next, last) => { let v = next(); while (v === last) v = next(); return v; };
  let last = null, n = 0;
  return () => {
    n += 1;
    last = last ? card(`g${n}`, other(nextStory, last.story), other(nextH, last.h)) : card(`g${n}`, 'garden', 5);
    return last;
  };
}
export const story = (it) => `${STORIES[it.story][0]}. גדר באורך [[${it.L}]] מטרים סוגרת את שלוש הצלעות האחרות. מה השטח הגדול ביותר שיכול להיות ${STORIES[it.story][1]}?`;
/** the words on the picture: how many steps are over → [the two sides, the side facing the wall, the inside] */
export const labels = (it, over) => [over > 1 ? `${it.h}` : 'x', over > 2 ? `${it.far}` : over > 0 ? `${it.L} − 2x` : '?', over > 2 ? `A = ${it.S}` : 'A'];

/* step 1 */
export const area = (it) => `x(${it.L} - 2x)`;
/** the usual slips: [the typed function, what to look at] */
export const slips1 = ({ L }) => [
  [`${L} - 2x`, 'זו רק הצלע שמול הקיר. לשטח של מלבן כופלים שתי צלעות'],
  [`x(${L} - x)`, `מ-[[${L}]] הורדתם רק צלע אחת. כמה צלעות באורך [[x]] יש בציור?`],
  [`x(${L / 2} - x)`, 'כך מחשבים כשהגדר מקיפה את כל ארבע הצלעות. כאן צלע אחת היא הקיר'],
  [`2x(${L} - 2x)`, 'צלע כפול צלע: [[x]] מופיע בכפל פעם אחת, גם אם יש שתי צלעות כאלה'],
  [`x(${L} + 2x)`, `הגדר כולה היא [[${L}]] מטרים, ושתי הצלעות הן חלק ממנה: מוסיפים או מורידים?`],
  [`x(2x - ${L})`, 'בדקו מה מורידים ממה'],
  [`${L}x`, `[[${L}]] הוא האורך של כל הגדר, ולא של הצלע שמול הקיר`],
  ['x*x', 'המלבן לא חייב להיות ריבוע. כמה גדר נשארת לצלע שמול הקיר?'],
  [`${L}x - 2x`, 'גם את [[2x]] כופלים ב-[[x]]'],
];
/** a check with nothing typed: a yellow note, not a try */
export const EMPTY = 'עוד לא כתבתם תשובה: כתבו אותה, ואז לחצו על בדיקה';
export const NO_X = 'השטח תלוי ב-[[x]], ולכן [[x]] צריך להופיע בפונקציה';
/** x² can be typed too (the shared reader knows only products); "A =" before the function is dropped */
const plain = (s) => String(s ?? '').replace(/^\s*[aA]?\s*=/, '').replace(/[xXх]\s*(?:\^\s*2|²)/g, '(x*x)');
/** → { note } | { ok: true } | { ok: false, msg } */
export function check1(it, typed) {
  const t = readExpr(plain(typed));
  if (!t.ast) return { note: t.empty ? EMPTY : t.note };
  if (same(t.ast, area(it))) return { ok: true };
  if (!hasX(t.ast)) return { ok: false, msg: NO_X };
  const slip = slips1(it).find(([e]) => same(t.ast, e));
  if (slip) return { ok: false, msg: slip[1] };
  for (const x of [3, 2, 1, 4]) {
    const v = niceValue(t.ast, x);
    if (v !== null && !eqNum(Number(v), x * (it.L - 2 * x))) return { ok: false, msg: `בפונקציה שלכם, כאשר [[x = ${x}]] השטח הוא [[${v}]] מ״ר. כמה גדר נשארת אז לצלע שמול הקיר?` };
  }
  return { ok: false, msg: 'חשבו כמה גדר נשארת לצלע שמול הקיר, וכפלו בצלע שיוצאת ממנו' };
}
/** the same wrong function again: a yellow note, not a new try */
export function once1(it, typed) {
  const r = check1(it, typed);
  if (r.ok !== false) return r;
  const again = onceCheck(it, 'area', [String(typed).replace(/\s/g, '')], () => ({ ok: [false], msgs: [r.msg] }));
  return again.note ? { note: again.note } : r;
}
export const solved1 = (it) => [`הצלע שמול הקיר היא [[${it.L} - 2x]], ולכן [[A = ${area(it)}]]`, `בלי סוגריים: [[A = -2x^2 + ${it.L}x]]`];

/* step 2 */
export const rows2 = [{ name: ltr('x =') }];
export function msg2(it, t) {
  if (eqNum(t, -it.h)) return 'שימו לב למינוס בנוסחה [[x = {-b|2a}]]';
  if (t <= 0) return 'אורך של צלע הוא מספר חיובי';
  if (2 * t >= it.L) return `שתי צלעות של [[${num(t)}]] מטרים גומרות את כל הגדר, ולא נשאר כלום לצלע שמול הקיר`;
  const v = num(t * (it.L - 2 * t));
  if (v === num(it.S)) return 'כמעט: כאן ה-[[x]] של הקודקוד הוא מספר שלם';
  return `כאשר [[x = ${num(t)}]] השטח הוא [[${v}]] מ״ר, ויש [[x]] שנותן יותר. חפשו את הקודקוד של הפרבולה`;
}
const one = (vals, name, want, msg) => {
  const rd = readRows(vals, [name]);
  if (!rd.nums) return rd.empty ? { missing: [0], note: EMPTY } : rd;
  return eqNum(rd.nums[0], want) ? { ok: [true], msgs: [] } : { ok: [false], msgs: [msg(rd.nums[0])] };
};
export const check2 = (it, vals) => one(vals, `ה-${ltr('x')}`, it.h, (t) => msg2(it, t));
export const once2 = (it, vals) => onceCheck(it, 'x', vals, (v) => check2(it, v));
export const solved2 = (it) => `הקודקוד ב-[[x = ${it.h}]]: כל אחת משתי הצלעות שיוצאות מהקיר היא [[${it.h}]] מטרים`;

/* step 3 */
export const rows3 = [{ name: 'השטח', unit: 'מ״ר' }];
/** the usual slips: [the number, what to look at]; all different from each other and from the answer (test) */
export const slips3 = ({ h, L }) => [
  [h, 'זה ה-[[x]], ושאלנו על השטח'],
  [2 * h, 'זה האורך של הצלע שמול הקיר, ושאלנו על השטח'],
  [3 * h, 'לשטח כופלים את הצלעות, לא מחברים אותן'],
  [L, 'זה האורך של הגדר, ושאלנו על השטח'],
  [h * h, `כאן שתי הצלעות שכפלתם שוות. חשבו כמה היא הצלע שמול הקיר, לפי [[${L} - 2x]]`],
  [3 * h * h, `מ-[[${L}]] מורידים את שתי הצלעות שיוצאות מהקיר, לא רק אחת`],
  [4 * h * h, `הצלע שמול הקיר קצרה מ-[[${L}]]: חלק מהגדר כבר נמצא בשתי הצלעות האחרות`],
  [8 * h * h, 'ב-[[-2x^2]] קודם מעלים את [[x]] בריבוע, ורק אחר כך כופלים ב-[[-2]]'],
  [0, 'ב-[[-2x^2]] קודם מעלים את [[x]] בריבוע, ורק אחר כך כופלים ב-[[-2]]'],
];
export function msg3(it, t) {
  if (t < 0) return 'שטח הוא מספר חיובי';
  const slip = slips3(it).find(([v]) => eqNum(v, t));
  return slip ? slip[1] : `הציבו [[x = ${it.h}]] בפונקציה [[A = ${area(it)}]]`;
}
export const check3 = (it, vals) => one(vals, 'השטח', it.S, (t) => msg3(it, t));
export const once3 = (it, vals) => onceCheck(it, 'S', vals, (v) => check3(it, v));
export const solved3 = (it) => `[[${it.h} * ${it.far} = ${it.S}]], ולכן השטח הגדול ביותר הוא [[${it.S}]] מ״ר`;
