/* "איזה סכום סביר יותר?" (qtypes st-4-1-c), tab "תרגול נוסף" of chapter "4. הסתברות: מאורע משלים ודו-שלבי"
   (no sub-units). Two fair dice; two sums s1, s2. Step 1: which is more likely (סכום s1 / סכום s2 / לשניהם אותו
   סיכוי), a prediction before counting. Step 2: the 6 × 6 table of sums appears with the cells of each
   sum marked and counted (fixes board #218); type both probabilities (two fraction boxes, any equal fraction is right).
   About a quarter of the pairs have the same chance (s1 + s2 = 14, e.g. 5 and 9), so neither "the bigger sum" nor
   "the same chance" wins far above a third. Pure logic, no React. Tests: node --test src/topics/statistics/dice-sums.test.mjs */
import { checkMixed, sameQ } from './num-check.js';
import { frEq } from '../new/chapters/data/util.js';

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const fr = (n, d) => `{${n}|${d}}`;

export const TEXT = { title: 'איזה סכום סביר יותר?', label1: 'מה סביר יותר?', label2: 'ההסתברות של כל סכום' };
export const EQUAL_SHARE = 0.25;

/** the number of cells of the table with sum s, counted one by one */
export function ways(s) { let c = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j === s) c++; return c; }

export function make(r = Math.random, key = 'd1') {
  let s1, s2;
  if (r() < EQUAL_SHARE) {
    const s = ri(r, 2, 6);
    [s1, s2] = r() < 0.5 ? [s, 14 - s] : [14 - s, s];
  } else {
    do { s1 = ri(r, 2, 12); s2 = ri(r, 2, 12); } while (s1 === s2 || ways(s1) === ways(s2));
  }
  const w1 = ways(s1), w2 = ways(s2);
  const right = w1 === w2 ? 'eq' : w1 > w2 ? 'a' : 'b';
  return { key, s1, s2, w1, w2, right };
}
export function makeDeck(r = Math.random) {
  let n = 0, last = '';
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `d${n + 1}`); if (`${it.s1}|${it.s2}` !== last && `${it.s2}|${it.s1}` !== last) break; }
    last = `${it.s1}|${it.s2}`; n += 1;
    return it;
  };
}

export const story = (it) => `מטילים שתי קוביות משחק הוגנות ומחברים את שני המספרים שיצאו. מה סביר יותר: סכום [[${it.s1}]] או סכום [[${it.s2}]]?`;
export const opts = (it) => [
  { key: 'a', text: `סכום [[${it.s1}]]` },
  { key: 'b', text: `סכום [[${it.s2}]]` },
  { key: 'eq', text: 'לשניהם אותו סיכוי' },
];
/* the reason, read off the table that comes in below it, where the cells of both sums are marked (fixes board #218) */
export const cellsN = (w) => (w === 1 ? 'משבצת אחת' : `[[${w}]] משבצות`);
const inCells = (w) => (w === 1 ? 'במשבצת אחת' : `ב-[[${w}]] משבצות`);
export function reason({ s1, s2, w1, w2 }) {
  if (w1 === w2) return `רואים זאת בטבלה: סכום [[${s1}]] וסכום [[${s2}]] מופיעים כל אחד ${inCells(w1)}. לכל המשבצות אותו סיכוי, ולכן גם לשני הסכומים אותו סיכוי.`;
  const [hi, wh, lo, wl] = w1 > w2 ? [s1, w1, s2, w2] : [s2, w2, s1, w1];
  return `רואים זאת בטבלה: סכום [[${hi}]] מופיע ${inCells(wh)}, וסכום [[${lo}]] רק ${inCells(wl)}. לכל המשבצות אותו סיכוי, ולכן סכום [[${hi}]] סביר יותר.`;
}
export const why1 = (it) => `נכון! ${reason(it)}`;
export const wrong1 = (it) => `לא בדיוק. ${reason(it)}`;
export const caption = 'כל משבצת היא תוצאה אחת של שתי הקוביות. סימנו את המשבצות של שני הסכומים:';
export const rows = (it) => [{ name: `סכום ${it.s1}`, frac: true }, { name: `סכום ${it.s2}`, frac: true }];

/** the message for a wrong fraction f = { n, d } for the sum s */
export function msgFor(s, f) {
  const w = ways(s);
  if (f.d === 11 || sameQ(f, 1, 11)) return 'יש [[11]] סכומים אפשריים, אבל הם לא שווי סיכוי. כל משבצת בטבלה היא תוצאה, ויש [[36]] משבצות.';
  if (w > 1 && sameQ(f, 1, 36)) return `יש יותר מדרך אחת לקבל סכום [[${s}]]. ספרו את כל המשבצות שבהן [[${s}]]`;
  if (f.d === 12 || f.d === 6) return 'מספר כל התוצאות: [[6 * 6 = 36]]';
  if (f.d === 36) return `ספרו שוב את המשבצות שבהן הסכום הוא [[${s}]]`;
  return `ספרו בטבלה את המשבצות שבהן הסכום הוא [[${s}]], וחלקו במספר כל המשבצות.`;
}
export const check = (it, vals) => checkMixed([[it.w1, 36], [it.w2, 36]], vals, (i, f) => msgFor(i ? it.s2 : it.s1, f), [`ההסתברות לסכום ${it.s1}`, `ההסתברות לסכום ${it.s2}`]);
export function solvedLines(it) {
  const { s1, s2, w1, w2 } = it;
  const l = (s, w) => `סכום [[${s}]]: ${cellsN(w)}, ההסתברות [[${frEq(w, 36)}]]`;
  const verdict = w1 === w2 ? 'לשני הסכומים אותו סיכוי.' : `סכום [[${w1 > w2 ? s1 : s2}]] סביר יותר: [[${fr(Math.max(w1, w2), 36)}]] מול [[${fr(Math.min(w1, w2), 36)}]]`;
  return [l(s1, w1), l(s2, w2), verdict];
}
export const lesson = (it) => (it.w1 === it.w2
  ? `סכומים באותו מרחק מ-[[7]] (כמו [[${it.s1}]] ו-[[${it.s2}]]) הם באותו סיכוי.`
  : 'ככל שהסכום קרוב יותר ל-[[7]], יש יותר דרכים לקבל אותו, והוא סביר יותר.');
