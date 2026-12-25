/* "מיישרים עמודות" (qtypes st-2-3-e), chapter "2. מדדים סטטיסטיים", unit ממוצע; UI ./LevelBars.jsx; cubes:
   src/components/data/CubeStep.jsx. Four columns of 1…9 cubes, a whole mean of 3…7, 3…6 cubes to move. First the student says the
   common height (while the cubes may be moved freely, board #212) and how many cubes must move, then levels them (cannot go wrong: not
   counted; over at once when they were levelled in step 1), then a fifth column comes:
   equal to the mean, 5 over it, 5 under it or 10 over it, so the new mean is not always "one more" (Fable MUST).
   Pure logic. Tests: node --test src/topics/statistics/level-bars.test.mjs */
import { deckOf, bag, pick } from '../equations-advanced/more-kit.js';
import { cubesOver, sumOf } from '../../components/data/data-core.js';
import { checkBoxes } from './num-check.js';

export const TEXT = {
  title: 'מיישרים עמודות',
  labels: ['1. הגובה המשותף', '2. כמה קוביות יעברו?', '3. עמודה חמישית'],
  ask1: 'אם מיישרים את כל העמודות לאותו גובה, מה יהיה הגובה?',
  ask2: 'כמה קוביות צריך להעביר, לפחות, כדי ליישר את העמודות?',
  askCubes: 'עכשיו יישרו: גררו קובייה מעמודה לעמודה, או לחצו על עמודה ואז על עמודה אחרת',
  lesson: 'הממוצע הוא הגובה המשותף: מה שיורד מהעמודות הגבוהות שווה למה שעולה בנמוכות',
};
export const CARDS = (() => {
  const out = [], d = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  for (const a of d) for (const b of d) for (const c of d) for (const e of d) {
    const h = [a, b, c, e], s = sumOf(h), k = s % 4 ? 0 : cubesOver(h);
    if (k >= 3 && k <= 6 && s / 4 >= 3 && s / 4 <= 7 && new Set(h).size >= 3) out.push({ h, m: s / 4, k });
  }
  return out;
})();
export const EXTRA = [0, 5, -5, 10];   // the fifth column minus the mean
const POOL = Object.fromEntries(EXTRA.map((x) => [x, CARDS.filter((c) => c.m + x >= 1)]));
export function make(r, x, key) { const c = pick(r, POOL[x]); return { key, ...c, x, five: c.m + x, m5: c.m + x / 5, sig: `${c.h}/${x}` }; }
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, EXTRA), make, 'lb');

export const story = (it) => `ארבע עמודות של קוביות: [[${it.h.join(', ')}]]`;
export function msg1(it, v) {
  if (v === sumOf(it.h)) return `[[${v}]] הוא מספר כל הקוביות. עכשיו מחלקים אותן ל-[[4]] עמודות`;
  if (v === Math.max(...it.h)) return 'זה הגובה של העמודה הגבוהה. כשמיישרים היא יורדת';
  if (v === Math.min(...it.h)) return 'זה הגובה של העמודה הנמוכה. כשמיישרים היא עולה';
  return 'מחברים את כל הקוביות, ומחלקים אותן שווה בשווה בין העמודות';
}
export function msg2(it, v) {
  if (v === 2 * it.k) return 'ספרתם כל קובייה פעמיים: פעם כשהיא יורדת ופעם כשהיא עולה';
  if (v === it.h.filter((x) => x > it.m).length) return 'זה מספר העמודות הגבוהות. סופרים את הקוביות שעוברות';
  return `בדקו כמה קוביות יש בכל עמודה מעל הגובה [[${it.m}]]`;
}
export function msg3(it, v) {
  const s = sumOf(it.h) + it.five;
  if (v === s) return `[[${v}]] הוא מספר כל הקוביות. עכשיו מחלקים אותן ל-[[5]] עמודות`;
  if (v * 2 === it.m + it.five) return 'בממוצע הזה יש [[5]] עמודות, לא [[2]]';
  if (v * 4 === s) return 'עכשיו יש [[5]] עמודות, לא [[4]]';
  if (v === it.m) return `העמודה החמישית ${it.five > it.m ? 'גבוהה' : 'נמוכה'} מהאחרות, ולכן הגובה המשותף משתנה`;
  return 'חברו את הקוביות של כל [[5]] העמודות, וחלקו שווה בשווה';
}
const one = (right, msg) => (it, vals) => checkBoxes([right(it)], vals, (i, v) => msg(it, v), ['מספר']);
export const check1 = one((it) => it.m, msg1);
export const check2 = one((it) => it.k, msg2);
export const check3 = one((it) => it.m5, msg3);
/** "כותבים חישוב" (./mean-calc.js) of step 1 and of step 3 (the four level columns or the first ones, and the fifth) */
export const calc1 = (it) => ({ what: 'הגובה', sets: [it.h], n: 4, count: 'מחלקים במספר העמודות. כמה עמודות יש?' });
export const calc3 = (it) => ({
  what: 'הגובה', sets: [[...it.h.map(() => it.m), it.five], [...it.h, it.five]], n: 5, count: 'מחלקים במספר העמודות. כמה עמודות יש עכשיו?',
  sum: (v) => (v === 4 * it.m ? 'שכחתם את העמודה החמישית' : v === it.m + it.five ? `יש [[4]] עמודות בגובה [[${it.m}]], ולא אחת` : null),
});
export const ask3 = (it) => `מוסיפים לארבע העמודות המיושרות עמודה חמישית בגובה [[${it.five}]], ומיישרים שוב את כולן. מה יהיה הגובה?`;
export const solved1 = (it) => `[[${sumOf(it.h)} : 4 = ${it.m}]]`;
export const solved2 = (it) => `מעל הגובה [[${it.m}]] יש [[${it.h.filter((v) => v > it.m).map((v) => v - it.m).join(' + ')}${it.h.filter((v) => v > it.m).length > 1 ? ` = ${it.k}` : ''}]] קוביות`;
export const overText = (it, moves) => `כל העמודות בגובה [[${it.m}]], והעברתם [[${moves}]] קוביות${moves > it.k ? `. אפשר גם ב-[[${it.k}]]` : ''}`;
export const solved3 = (it) => `[[${sumOf(it.h) + it.five} : 5 = ${it.m5}]]`;
