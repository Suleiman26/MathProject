/* "קודם מנחשים, אחר כך מחשבים" (qtypes st-2-3-a), tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים" (unit "ממוצע").
   A list of n scores (3–5) and its mean m (given). A new score x is added. Step 1 (choice): the mean goes up / goes
   down / stays. Step 2: type the new mean. x = m + j·(n + 1) with j = −3 … 3, so the new mean is m + j exactly
   (a whole number); j > 0, j < 0, j = 0 a third each. The lists are lopsided (median ≠ mean) and in 60% of the up / down cases x lies
   between the median and the mean, so "compare x with the middle score" is not the rule; x is inside the list's range
   often, so "bigger than all" is no cue either. Pure logic, no React.
   Tests: node --test src/topics/statistics/guess-mean.test.mjs */
import { checkExact, q, eqQ } from './exact.js';
import { same } from './num-check.js';

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
function shuffle(r, a) {
  const x = a.slice();
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}
const N = (v) => `[[${v}]]`;
export const medianOf = (xs) => { const s = [...xs].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };

export const PEOPLE = [['נועה', 'קיבלה'], ['עומר', 'קיבל'], ['מאיה', 'קיבלה'], ['אחמד', 'קיבל'], ['שירה', 'קיבלה'], ['איתי', 'קיבל'], ['רים', 'קיבלה'], ['סאמר', 'קיבל']];

/** one exercise: { key, who, got, list, n, m, x, j, dir: 'up' | 'down' | 'same', mean2 } */
export function make(r = Math.random, key = 'g1') {
  const dir = pick(r, ['up', 'down', 'same']);
  const between = dir !== 'same' && r() < 0.6; // x between the median and the mean: "compare with the middle" fails
  for (let t = 0; t < 20000; t++) {
    const n = ri(r, 3, 5), m = ri(r, 12, 17) * 5;
    const j = dir === 'same' ? 0 : (dir === 'up' ? 1 : -1) * pick(r, [1, 1, 2, 2, 3]);
    const x = m + j * (n + 1);
    if (x < 35 || x > 100) continue;
    const list = Array.from({ length: n - 1 }, () => ri(r, 8, 20) * 5);
    const last = n * m - list.reduce((s, v) => s + v, 0);
    if (last < 30 || last > 100 || last % 5) continue;
    list.push(last);
    const s = shuffle(r, list);
    if (new Set(s).size < n) continue;
    const med = medianOf(s);
    if (Math.abs(med - m) < 5) continue; // lopsided
    if (s.includes(x)) continue;
    if (between !== ((x - med) * (x - m) < 0)) continue;
    const [who, got] = pick(r, PEOPLE);
    return { key, who, got, list: s, n, m, x, j, dir, mean2: m + j };
  }
  throw new Error('no exercise');
}
export function makeDeck(r = Math.random) {
  let n = 0, last = null;
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `g${n + 1}`); if (it.who !== last) break; }
    last = it.who; n += 1;
    return it;
  };
}

export const TEXT = {
  title: 'קודם מנחשים, אחר כך מחשבים',
  label1: 'מה יקרה לממוצע?', // fixed: names the stats rows
  label2: 'מה הממוצע החדש?',
};
export const story = (it) => `${it.who} ${it.got} ${N(it.n)} ציונים. הממוצע שלהם ${N(it.m)}`;
export const story2 = (it) => `במבחן הבא ${it.who} ${it.got} ${N(it.x)}`;
export const opts1 = [{ key: 'up', text: 'הממוצע יעלה' }, { key: 'down', text: 'הממוצע ירד' }, { key: 'same', text: 'הממוצע לא ישתנה' }];
const rel = (it) => (it.dir === 'up' ? `גבוה מהממוצע ${N(it.m)}, ולכן מושך אותו למעלה` : it.dir === 'down' ? `נמוך מהממוצע ${N(it.m)}, ולכן מושך אותו למטה` : `שווה בדיוק לממוצע, ולכן הממוצע לא זז`);
export const why1 = (it) => `הציון החדש ${N(it.x)} ${rel(it)}.`;
export const wrong1 = (it) => `לא בדיוק. משווים את הציון החדש לממוצע, לא לציונים עצמם: ${N(it.x)} ${rel(it)}.`;

/** step 2: the message for a wrong mean v ({ n, d }) */
export function msgFor(it, v) {
  const { n, m, x } = it, sum = n * m;
  if (eqQ(v, it.m) && it.j) return `הממוצע כן משתנה: ${N(x)} ${it.dir === 'up' ? 'גבוה' : 'נמוך'} מ-${N(m)}. חשבו את הסכום החדש וחלקו במספר הציונים.`;
  if (eqQ(v, q(sum + x, n))) return `עכשיו יש ${N(n + 1)} ציונים, ולכן מחלקים ב-${N(n + 1)}, לא ב-${N(n)}`;
  if (eqQ(v, q(m + x, 2))) return `זה האמצע בין ${N(m)} ל-${N(x)}, אבל הממוצע הישן מייצג ${N(n)} ציונים והחדש רק אחד. מחברים את כל הציונים ומחלקים ב-${N(n + 1)}`;
  if (eqQ(v, sum + x)) return `זה הסכום של כל הציונים. מחלקים אותו ב-${N(n + 1)}`;
  if ((it.dir === 'up' && v.n < m * v.d) || (it.dir === 'down' && v.n > m * v.d)) return `הממוצע ${it.dir === 'up' ? 'עולה, ולכן מספר קטן' : 'יורד, ולכן מספר גדול'} מ-${N(m)} לא מתאים. חשבו שוב.`;
  if (!it.j) return `הציון החדש שווה לממוצע, ולכן הממוצע נשאר ${N(m)}`;
  return `סכום הציונים הישנים: ${N(`${n} · ${m} = ${sum}`)}. מוסיפים ${N(x)} ומחלקים ב-${N(n + 1)}`;
}
export const check = (it, vals) => checkExact([it.mean2], vals, (i, v) => msgFor(it, v), ['הממוצע']);
export const ROWS = [{ name: 'ממוצע' }];
/** "כותבים חישוב" (./mean-calc.js): the scores one by one, or the old mean times how many there were, and the new score */
export const calc = (it) => ({
  what: 'הממוצע החדש', sets: [[...it.list, it.x], [...it.list.map(() => it.m), it.x]], n: it.n + 1, count: 'מחלקים במספר כל הציונים, גם החדש. כמה ציונים יש עכשיו?',
  sum: (v) => (same(v, it.n * it.m) ? `שכחתם את הציון החדש, ${N(it.x)}` : same(v, it.m + it.x) ? `הממוצע הישן ${N(it.m)} מייצג ${N(it.n)} ציונים, ולכן הוא נכנס לסכום ${N(it.n)} פעמים` : null),
});
const eq = (s) => N(s.replace(/ /g, ' '));
export const solvedLines = (it) => [
  `הסכום הישן: ${eq(`${it.n} · ${it.m} = ${it.n * it.m}`)}`,
  `הסכום החדש: ${eq(`${it.n * it.m} + ${it.x} = ${it.n * it.m + it.x}`)}`,
  `הממוצע החדש: ${eq(`${it.n * it.m + it.x} : ${it.n + 1} = ${it.mean2}`)}`,
];
export const lesson = (it) => (it.j
  ? `ציון ${it.dir === 'up' ? 'מעל' : 'מתחת ל'}ממוצע מושך אותו ${it.dir === 'up' ? 'למעלה' : 'למטה'}. ההפרש ${N(Math.abs(it.x - it.m))} מתחלק בין ${N(it.n + 1)} הציונים, ולכן הממוצע זז ב-${N(Math.abs(it.j))}`
  : 'ציון ששווה לממוצע לא משנה אותו: הוא לא מושך לשום כיוון.');
