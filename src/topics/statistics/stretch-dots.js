/* "מותחים נתונים" (qtypes st-2-5-d), chapter "2. מדדים סטטיסטיים", unit טווח; UI ./StretchDots.jsx; the shared data step
   src/components/data, look 'dots'. Five different data on 0…20 with a whole mean: move some so that the range grows by 4 or 6 and
   the mean stays. Many answers are right: only the range and the sum are checked. Then, without a picture: the largest rises by u
   (two cards of three also the second largest, by v), only the smallest goes down and the mean stays.
   Pure logic. Tests: node --test src/topics/statistics/stretch-dots.test.mjs */
import { deckOf, bag, pick, ri } from '../equations-advanced/more-kit.js';
import { rangeOf, sumOf } from '../../components/data/data-core.js';
import { checkBoxes } from './num-check.js';

export const TEXT = {
  title: 'מותחים נתונים', labels: ['1. מזיזים נתונים', '2. בלי ציור'],
  lesson: 'הטווח תלוי רק בנתון הגדול ובנתון הקטן, והממוצע תלוי בסכום של כולם. אפשר לשנות אחד בלי השני',
};
export const MIN = 0, MAX = 20;
export const CARDS = (() => {
  const out = [];
  for (let a = 2; a <= 9; a++) for (let b = a + 2; b <= 12; b++) for (let c = b + 2; c <= 14; c++) for (let d = c + 2; d <= 16; d++) for (let e = d + 2; e <= 18; e++) {
    const x = [a, b, c, d, e];
    if (sumOf(x) % 5) continue;
    for (const g of [4, 6]) if (a - g / 2 >= 0 && e + g / 2 <= MAX) out.push({ x, g });
  }
  return out;
})();
export function make(r, kind, key) {
  const c = pick(r, CARDS), u = ri(r, 2, 6), v = kind === 'b' ? ri(r, 1, u - 1) : 0;
  return { key, kind, ...c, m: sumOf(c.x) / 5, R: rangeOf(c.x) + c.g, u, v, sig: `${c.x}/${c.g}` };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, ['a', 'b'], [1, 2]), make, 'sd');

const mean = (l) => String(Math.round(sumOf(l) * 2) / 10);   // fifths: one digit, exact
export const story = (it) => `חמישה נתונים: [[${it.x.join(', ')}]]`;
export const ask1 = (it) => `הזיזו נתונים, עד שהטווח יהיה [[${it.R}]] והממוצע יישאר כמו שהיה`;
export function check1(it, l) {
  const R = rangeOf(l), okR = R === it.R, okM = sumOf(l) === 5 * it.m;
  if (okR && okM) return { ok: true };
  if (okM) return { msg: `אצלכם הממוצע לא השתנה, אבל הטווח הוא [[${R}]]` };
  return { msg: `אצלכם הטווח הוא [[${R}]], ${okR ? 'אבל ' : 'ו'}הממוצע השתנה ל-[[${mean(l)}]]` };   // the old mean is his to find
}
export const answer1 = (it) => it.x.map((v, i) => (i === 0 ? v - it.g / 2 : i === 4 ? v + it.g / 2 : v));
export const solved1 = (it, l, shown) => `${shown ? `למשל [[${l.join(', ')}]], ואז הטווח` : 'הטווח'} [[${it.R}]] והממוצע נשאר [[${it.m}]]`;
export const facts = (it, l) => ({ range: `טווח ${rangeOf(l)}`, mean: `ממוצע ${mean(l)}`, at: sumOf(l) / 5 });

/** the props of the data step */
export const step1 = (it) => ({
  look: 'dots', label: TEXT.labels[0], ask: ask1(it), dots: it.x, min: MIN, max: MAX, check: (l) => check1(it, l), answer: answer1(it),
  facts: (l) => facts(it, l), solved: (l, shown) => solved1(it, l, shown),
});

export const ask2 = (it) => `בחמישה נתונים אחרים הגדול ביותר עולה ב-[[${it.u}]]${it.v ? `, והשני בגודלו עולה ב-[[${it.v}]]` : ''}, ומכל האחרים רק הקטן ביותר יורד. הממוצע לא משתנה. בכמה הקטן יורד, ובכמה הטווח גדל?`;
export const rows2 = [{ name: 'הקטן' }, { name: 'הטווח' }];
export const answers2 = (it) => [it.u + it.v, 2 * it.u + it.v];
export function msg2(it, i, w) {
  if (i === 0) {
    if (it.v && w === it.u) return `גם השני בגודלו עלה, ב-[[${it.v}]]`;
    if (w < 0) return 'כתבו בכמה הוא יורד, בלי מינוס';
    return 'כדי שהממוצע לא ישתנה, הסכום של כל הנתונים צריך להישאר אותו סכום';
  }
  if (w === it.u) return 'הטווח גדל משני הצדדים: הגדול עולה, וגם הקטן יורד';
  if (it.v && w === 2 * (it.u + it.v)) return `את הירידה של הקטן מוסיפים פעם אחת, כי הגדול ביותר עולה רק ב-[[${it.u}]]`;
  return 'הטווח הוא ההפרש בין הנתון הגדול ביותר לקטן ביותר';
}
export const check2 = (it, vals) => checkBoxes(answers2(it), vals, (i, w) => msg2(it, i, w), ['ירידה של הקטן', 'גדילה של הטווח']);
export const solved2 = (it) => `הקטן יורד ב-[[${it.v ? `${it.u} + ${it.v} = ` : ''}${it.u + it.v}]], והטווח גדל ב-[[${it.u} + ${it.u + it.v} = ${2 * it.u + it.v}]]`;
