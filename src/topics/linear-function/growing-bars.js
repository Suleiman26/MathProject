/* "עמודות שגדלות" (qtypes lf-3-1-e), tab "תרגול נוסף" of the engine chapter "3. מבוא לפונקציות"; UI ./GrowingBars.jsx; the shared
   data step src/components/data. The columns of x = 1, 2, 3 are given; the student builds x = 4 and walks back to x = 0, writes
   the rule and uses it far away. Rising a 1…4, b 1…6; falling a −1…−3; a ≠ b, every height 1…20; as many of each.
   His words only: "קצב השינוי", "המספר החופשי". Pure logic. Tests: node --test src/topics/linear-function/growing-bars.test.mjs */
import { bag, deckOf, pick, ri } from '../equations-advanced/more-kit.js';
import { topFor } from '../../components/data/data-core.js';
import { checkNums, lineStr } from './more-kit.js';

export const TEXT = {
  title: 'עמודות שגדלות', labels: ['1. בונים שתי עמודות', '2. הכלל', '3. רחוק מהעמודות'],
  story: 'הגובה של כל עמודה הוא הערך של [[y]]. קצב השינוי אחיד',
  ask1: 'בנו את העמודות של [[x = 4]] ושל [[x = 0]]',
  ask2: 'כתבו את הכלל של הפונקציה: [[y = ?x + ?]]',
  lesson: 'קצב השינוי הוא המדרגה בין עמודה לעמודה, והמספר החופשי הוא הגובה של העמודה [[x = 0]]',
};
export const CARDS = { up: [], down: [] };
for (let a = 1; a <= 4; a++) for (let b = 1; b <= 6; b++) if (a !== b && 4 * a + b <= 20) CARDS.up.push([a, b]);
for (let a = -3; a <= -1; a++) for (let b = 1; b <= 20; b++) if (4 * a + b >= 1) CARDS.down.push([a, b]);
export function make(r, kind, key) {
  const [a, b] = pick(r, CARDS[kind]), ys = [0, 1, 2, 3, 4].map((x) => a * x + b), at = ri(r, 10, 30), far = a * at + b === at ? at + 1 : at;   // y is never the x of the question
  return { key, kind, a, b, ys, far, max: topFor(Math.max(...ys)), sig: `${a}/${b}` };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, ['up', 'down']), make, 'gb');

export const notes = { start: 'בנו קודם את שתי העמודות החסרות', empty: (i) => `עוד לא בניתם את העמודה של [[x = ${i}]]` };
export function check1(it, l) {
  const marks = [4, 0].filter((i) => l[i] !== it.ys[i]);
  if (!marks.length) return { ok: true };
  const from = marks[0] === 4 ? 3 : 0, d = l[from + 1] - l[from];
  const how = d === 0 ? 'לא משתנה' : `${d > 0 ? 'גדל' : 'קטן'} ב-[[${Math.abs(d)}]]`;
  return { marks, msg: `מ-[[x = ${from}]] ל-[[x = ${from + 1}]] הגובה אצלכם ${how}, בדקו כמה הוא משתנה בין העמודות הנתונות` };
}
export const solved1 = 'אותה מדרגה בין כל שתי עמודות';
/** the props of the data step */
export const step1 = (it) => ({
  label: TEXT.labels[0], ask: TEXT.ask1, max: it.max, xName: 'x', yName: 'y', stairs: true, first: 4, notes,
  cols: it.ys.map((v, x) => ({ name: `x = ${x}`, short: x, tex: true, ...(x === 0 || x === 4 ? { free: true } : { v }) })),
  check: (l) => check1(it, l), answer: it.ys, solved: solved1,
});

export const rows2 = [{ name: 'קצב השינוי' }, { name: 'המספר החופשי' }];
export function msg2(it, i, v, all) {
  if (all[0] === it.b && all[1] === it.a) return i === 0 ? 'החלפתם בין המספרים: המספר ליד [[x]] הוא קצב השינוי' : 'המספר החופשי הוא הגובה של העמודה [[x = 0]]';
  if (i === 1) return v === it.ys[1] ? 'זה הגובה של העמודה [[x = 1]], ולא של [[x = 0]]' : 'המספר החופשי הוא הגובה של העמודה [[x = 0]]';
  if (v === -it.a) return it.a < 0 ? 'העמודות הולכות וקטנות, ולכן קצב השינוי שלילי' : 'העמודות הולכות וגדלות, ולכן קצב השינוי חיובי';
  return 'קצב השינוי הוא כמה משתנה הגובה כאשר [[x]] גדל ב-[[1]]';
}
export const check2 = (it, vals) => checkNums([it.a, it.b], vals, (i, v, all) => msg2(it, i, v, all), ['קצב השינוי', 'המספר החופשי']);
export const solved2 = (it) => `[[${lineStr(it.a, it.b)}]]`;

export const ask3 = (it) => `מהו הערך של [[y]] כאשר [[x = ${it.far}]]?`;
export const answer3 = (it) => it.a * it.far + it.b;
export function msg3(it, v) {
  const y = answer3(it);
  if (v === it.a * it.far) return 'זו רק המכפלה. מוסיפים גם את המספר החופשי';
  if (v === (it.a + it.b) * it.far) return 'כופלים ב-[[x]] רק את קצב השינוי, לא את המספר החופשי';
  if (v === -y) return 'בדקו את הסימן של התוצאה';
  if (v === -it.a * it.far + it.b) return it.a < 0 ? 'קצב השינוי שלילי: המכפלה שלילית' : 'קצב השינוי חיובי: המכפלה חיובית';
  return `הציבו [[x = ${it.far}]] בכלל`;
}
export const check3 = (it, vals) => checkNums([answer3(it)], vals, (i, v) => msg3(it, v), ['הערך של [[y]]']);
export const solved3 = (it) => `[[${it.a === 1 ? '' : it.a === -1 ? '-' : `${it.a} * `}${it.far} + ${it.b} = ${answer3(it)}]]`;
