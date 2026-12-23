/* "הגדר הכי גדולה" (qtypes pp-6-1-c), chapter "6. שרטוט חופשי". Approved change (Abed, 23.12.2026): typed steps, the student draws nothing.
   A rectangle stands against a wall and a fence of L metres closes its other three sides. Two shapes, k = how many pieces of fence leave the
   wall, each x long: 2 = the two sides; 3 = the two sides and one more fence between them, which splits the place in two.
     1 the area function, typed and checked by value (any right form)      A = x(L − kx)
     2 the x of the vertex                                                 x = L / 2k   (L/4 or L/6: no fixed rule to guess)
     3 the largest area                                                    A = x · kx
   Not the live neighbours: pp-9-1-b gives the function and asks where it rises, qs-6-1-d is a closed rectangle with a given area.
   L = 2kh, h from HS[k] (whole numbers all the way; left out: h < 5, and h = 6 for k = 3, where two slips of step 3 give the same number).
   More than 54 m of fence only for the dogs and the sheep (a chicken coop of 1,250 m² is not believable).
   First card: the approved example, k = 2, L = 20. Then k is a coin toss, at most 3 the same in a row, and both shapes within the first 3 cards;
   never the same story, length or x twice in a row.
   Pure logic, no React. Tests: node --test src/topics/parabola-practice/types/big-fence.test.mjs */
import { ltr, readRows } from './pp-kit.js';
import { bag } from '../../equations-advanced/more-kit.js';
import { same as eqNum } from '../../statistics/num-check.js';
import { onceCheck } from '../../statistics/once-check.js';
import { readExpr, same, hasX, niceValue } from '../../../components/expr-step/expr-read.js';
import { num } from '../../new/core.js';

export const TEXT = {
  title: 'הגדר הכי גדולה', label1: 'פונקציית השטח', label2: `ה-${ltr('x')} של השטח הגדול ביותר`, label3: 'השטח הגדול ביותר',
  ask2: 'באיזה [[x]] השטח הוא הגדול ביותר?', ask3: 'מה השטח הגדול ביותר?', scale: 'הציור לא בקנה מידה',
  lesson: 'הגרף של פונקציית השטח הוא פרבולה שפתוחה כלפי מטה, ולכן הקודקוד שלה הוא הנקודה הגבוהה ביותר: ה-[[x]] שלו הוא אורך הצלע שיוצאת מהקיר, וה-[[y]] שלו הוא השטח הגדול ביותר',
};
/** the sentences that count the pieces of fence, for each k */
const K = {
  2: {
    mark: 'נסמן ב-[[x]] את האורך של כל אחת משתי הצלעות שיוצאות מהקיר', ask1: 'כתבו את השטח [[A]] כמכפלה: צלע כפול צלע',
    each: 'כל אחת משתי הצלעות שיוצאות מהקיר היא', pieces: 'שתי צלעות', need: 'צריכות', finish: 'גומרות',
  },
  3: {
    mark: 'נסמן ב-[[x]] את האורך של כל אחד משלושת קטעי הגדר שיוצאים מהקיר: שתי הצלעות והגדר שביניהן', ask1: 'כתבו את השטח [[A]] של כל המלבן כמכפלה: צלע כפול צלע',
    each: 'כל אחד משלושת קטעי הגדר שיוצאים מהקיר הוא', pieces: 'שלושה קטעי גדר', need: 'צריכים', finish: 'גומרים',
  },
};
export const mark = (it) => K[it.k].mark, ask1 = (it) => K[it.k].ask1;
/** [the place, "for the …" in the question, "the …" that is split (k = 3)] */
export const STORIES = {
  garden: ['גינה מלבנית צמודה לקיר של בית', 'לגינה', 'את הגינה'],
  coop: ['לול מלבני צמוד לקיר של אסם', 'ללול', 'את הלול'],
  dogs: ['מגרש מלבני לכלבים צמוד לקיר של בניין', 'למגרש', 'את המגרש'],
  sheep: ['מכלאה מלבנית לכבשים צמודה לקיר של מחסן', 'למכלאה', 'את המכלאה'],
  petting: ['פינת חי מלבנית צמודה לקיר של בית ספר', 'לפינת החי', 'את פינת החי'],
};
export const HS = { 2: [5, 6, 7, 8, 9, 10, 11, 12, 15, 20, 25], 3: [5, 7, 8, 9, 10, 11, 12, 15] };
const WIDE = ['dogs', 'sheep'], MOST = 54;
/** the x values that suit a story */
export const hsOf = (k, s) => HS[k].filter((h) => WIDE.includes(s) || 2 * k * h <= MOST);

export const card = (key, story, h, k = 2) => ({ key, story, h, k, L: 2 * k * h, far: k * h, S: k * h * h, sig: `${story}|${h}${k === 3 ? '|3' : ''}` });
export function makeDeck(r = Math.random) {
  const nextStory = bag(r, Object.keys(STORIES)), hBags = {};
  const nextH = (k, s) => (hBags[`${k}${WIDE.includes(s)}`] ||= bag(r, hsOf(k, s)))();
  let last = null, n = 0, run = 0;
  return () => {
    n += 1;
    if (!last) { run = 1; return (last = card(`g${n}`, 'garden', 5)); }
    const k = run >= (n <= 3 ? 2 : 3) ? 5 - last.k : r() < 0.5 ? 2 : 3;
    run = k === last.k ? run + 1 : 1;
    let s = nextStory(), h;
    while (s === last.story) s = nextStory();
    do h = nextH(k, s); while (h === last.h || 2 * k * h === last.L);
    return (last = card(`g${n}`, s, h, k));
  };
}
export const story = (it) => `${STORIES[it.story][0]}. גדר באורך [[${it.L}]] מטרים סוגרת את שלוש הצלעות האחרות${it.k === 3 ? `, וגם מחלקת ${STORIES[it.story][2]} לשני חלקים` : ''}. מה השטח הגדול ביותר שיכול להיות ${STORIES[it.story][1]}?`;
/** the words on the picture: how many steps are over → [the two sides, the side facing the wall, the inside (k = 2 only: with a fence in the middle, a word there would name one half)] */
export const labels = (it, over) => [over > 1 ? `${it.h}` : 'x', over > 2 ? `${it.far}` : over > 0 ? `${it.L} − ${it.k}x` : '?', it.k === 3 ? '' : over > 2 ? `A = ${it.S}` : 'A'];

/* step 1 */
export const area = (it) => `x(${it.L} - ${it.k}x)`;
/** the usual slips: [the typed function, what to look at] */
export const slips1 = (it) => (it.k === 3 ? slips13(it) : slips12(it));
const slips12 = ({ L }) => [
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
const slips13 = ({ L }) => [
  [`x(${L} - 2x)`, `מ-[[${L}]] הורדתם רק את שתי הצלעות. בדקו בציור אם יש עוד גדר שיוצאת מהקיר`],
  [`${L} - 3x`, 'זו רק הצלע שמול הקיר. לשטח של מלבן כופלים שתי צלעות'],
  [`${L} - 2x`, 'לשטח של מלבן כופלים שתי צלעות. בדקו גם בציור אם ספרתם את כל הגדרות שיוצאות מהקיר'],
  [`x(${L} - x)`, `מ-[[${L}]] הורדתם רק קטע אחד. כמה קטעי גדר באורך [[x]] יש בציור?`],
  [`x(${L / 2} - x)`, 'כך מחשבים כשהגדר מקיפה את כל ארבע הצלעות. כאן צלע אחת היא הקיר, ובציור יש גם גדר בפנים'],
  [`x(${L} - 3x)/2`, 'זה השטח של חצי מהמלבן, ו-[[A]] הוא השטח של כל המלבן'],
  [`3x(${L} - 3x)`, 'צלע כפול צלע: [[x]] מופיע בכפל פעם אחת, גם אם יש כמה קטעי גדר כאלה'],
  [`2x(${L} - 3x)`, 'צלע כפול צלע: [[x]] מופיע בכפל פעם אחת, גם אם יש שתי צלעות כאלה'],
  [`x(${L} + 3x)`, `הגדר כולה היא [[${L}]] מטרים, והקטעים שיוצאים מהקיר הם חלק ממנה: מוסיפים או מורידים?`],
  [`x(3x - ${L})`, 'בדקו מה מורידים ממה'],
  [`${L}x`, `[[${L}]] הוא האורך של כל הגדר, ולא של הצלע שמול הקיר`],
  ['x*x', 'המלבן לא חייב להיות ריבוע. כמה גדר נשארת לצלע שמול הקיר?'],
  [`${L}x - 3x`, 'גם את [[3x]] כופלים ב-[[x]]'],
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
    if (v !== null && !eqNum(Number(v), x * (it.L - it.k * x))) return { ok: false, msg: `בפונקציה שלכם, כאשר [[x = ${x}]] השטח הוא [[${v}]] מ״ר. כמה גדר נשארת אז לצלע שמול הקיר?` };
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
export const solved1 = (it) => [`הצלע שמול הקיר היא [[${it.L} - ${it.k}x]], ולכן [[A = ${area(it)}]]`, `בלי סוגריים: [[A = -${it.k}x^2 + ${it.L}x]]`];

/* step 2 */
export const rows2 = [{ name: ltr('x =') }];
export function msg2(it, t) {
  if (eqNum(t, -it.h)) return 'שימו לב למינוס בנוסחה [[x = {-b|2a}]]';
  if (t <= 0) return 'אורך של צלע הוא מספר חיובי';
  const { pieces, need, finish } = K[it.k];
  if (it.k * t > it.L) return `${pieces} של [[${num(t)}]] מטרים ${need} [[${num(it.k * t)}]] מטרים של גדר, ויש רק [[${it.L}]]`;
  if (it.k * t === it.L) return `${pieces} של [[${num(t)}]] מטרים ${finish} את כל הגדר, ולא נשאר כלום לצלע שמול הקיר`;
  const v = num(t * (it.L - it.k * t));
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
export const solved2 = (it) => `הקודקוד ב-[[x = ${it.h}]]: ${K[it.k].each} [[${it.h}]] מטרים`;

/* step 3 */
export const rows3 = [{ name: 'השטח', unit: 'מ״ר' }];
/** the usual slips: [the number, what to look at]; all different from each other and from the answer (test) */
export const slips3 = (it) => (it.k === 3 ? slips33(it) : slips32(it));
const slips32 = ({ h, L }) => [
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
const slips33 = ({ h, L }) => [
  [h, 'זה ה-[[x]], ושאלנו על השטח'],
  [3 * h, 'זה האורך של הצלע שמול הקיר, ושאלנו על השטח'],
  [4 * h, 'לשטח כופלים את הצלעות, לא מחברים אותן'],
  [L, 'זה האורך של הגדר, ושאלנו על השטח'],
  [h * h, `כאן שתי הצלעות שכפלתם שוות. חשבו כמה היא הצלע שמול הקיר, לפי [[${L} - 3x]]`],
  [4 * h * h, `מ-[[${L}]] הורדתם רק את שתי הצלעות. בדקו בציור אם יש עוד גדר שיוצאת מהקיר`],
  [5 * h * h, `מ-[[${L}]] מורידים את כל קטעי הגדר שיוצאים מהקיר, לא רק אחד`],
  [6 * h * h, `הצלע שמול הקיר קצרה מ-[[${L}]]: חלק מהגדר כבר נמצא בקטעים שיוצאים מהקיר`],
  [15 * h * h, 'ב-[[-3x^2]] קודם מעלים את [[x]] בריבוע, ורק אחר כך כופלים ב-[[-3]]'],
];
export function msg3(it, t) {
  if (t < 0) return 'שטח הוא מספר חיובי';
  const slip = slips3(it).find(([v]) => eqNum(v, t));
  return slip ? slip[1] : `הציבו [[x = ${it.h}]] בפונקציה [[A = ${area(it)}]]`;
}
export const check3 = (it, vals) => one(vals, 'השטח', it.S, (t) => msg3(it, t));
export const once3 = (it, vals) => onceCheck(it, 'S', vals, (v) => check3(it, v));
export const solved3 = (it) => `[[${it.h} * ${it.far} = ${it.S}]], ולכן השטח הגדול ביותר הוא [[${it.S}]] מ״ר`;
