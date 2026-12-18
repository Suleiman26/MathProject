/* "שתי כיתות, אותו ממוצע" (qtypes st-2-5-a), tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים" (unit "טווח").
   Two groups (5–7 scores each, shown UNSORTED) with the same mean m (given) and very different ranges. Step 1: the
   two ranges (two boxes, one check). Step 2 (choice): in which group are the scores closer together? (group A /
   group B / "no difference: the mean is the same"). The tight group is A or B half the time each. The wide range is
   at least 2.5 × the tight one. Neither list starts or ends with its smallest / biggest value both, so "last − first"
   is not the range. Pure logic, no React. Tests: node --test src/topics/statistics/same-mean.test.mjs */
import { checkExact } from './exact.js';

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
function shuffle(r, a) {
  const x = a.slice();
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}
const N = (v) => `[[${v}]]`;
export const PAIRS = [['כיתה ח׳1', 'כיתה ח׳2'], ['קבוצה א׳', 'קבוצה ב׳'], ['כיתה ז׳2', 'כיתה ז׳3'], ['כיתה ט׳1', 'כיתה ט׳4']];
export const rangeOf = (xs) => Math.max(...xs) - Math.min(...xs);

/** n different whole scores (40–100) with sum n·m and range about `spread` */
function group(r, n, m, wide) {
  for (let t = 0; t < 4000; t++) {
    const d = wide ? ri(r, 14, 22) : ri(r, 2, 5);
    const xs = Array.from({ length: n - 1 }, () => m + ri(r, -d, d));
    const last = n * m - xs.reduce((s, v) => s + v, 0);
    xs.push(last);
    if (new Set(xs).size < n || xs.some((v) => v < 40 || v > 100)) continue;
    const s = shuffle(r, xs);
    const lo = Math.min(...s), hi = Math.max(...s);
    if ((s[0] === lo || s[0] === hi) && (s[n - 1] === lo || s[n - 1] === hi)) continue;
    return s;
  }
  return null;
}

/** one exercise: { key, names, m, lists: [A, B], ranges, tight: 0 | 1, opts } */
export function make(r = Math.random, key = 's1') {
  const tight = r() < 0.5 ? 0 : 1;
  for (let t = 0; t < 200; t++) {
    const m = ri(r, 14, 18) * 5;
    const lists = [0, 1].map((g) => group(r, ri(r, 5, 7), m, g !== tight));
    if (lists.some((x) => !x)) continue;
    const ranges = lists.map(rangeOf);
    if (ranges[1 - tight] < 2.5 * ranges[tight]) continue;
    const names = pick(r, PAIRS);
    const opts = [
      { key: 'g0', text: `ב${names[0]}` },
      { key: 'g1', text: `ב${names[1]}` },
      { key: 'same', text: 'אין הבדל, כי הממוצע שווה' },
    ];
    return { key, names, m, lists, ranges, tight, opts, right: `g${tight}` };
  }
  throw new Error('no exercise');
}
export function makeDeck(r = Math.random) {
  let n = 0, last = null;
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `s${n + 1}`); if (it.names[0] !== last) break; }
    last = it.names[0]; n += 1;
    return it;
  };
}

export const TEXT = {
  title: 'שתי כיתות, אותו ממוצע',
  label1: 'מה הטווח בכל קבוצה?', // fixed: names the stats rows
  label2: 'איפה הציונים קרובים יותר?',
};
export const story = (it) => `הציונים במבחן בשתי ${it.names[0].startsWith('כיתה') ? 'כיתות' : 'קבוצות'}. בשתיהן הממוצע ${N(it.m)}`;
export const rows = (it) => it.names.map((nm) => ({ name: nm }));

/** the message for a wrong range v ({ n, d }) of group g */
export function msgFor(it, g, v) {
  const xs = it.lists[g], nm = it.names[g], lo = Math.min(...xs), hi = Math.max(...xs);
  const x = v.d === 1 ? v.n : null;
  const head = `הטווח ב${nm}:`;
  if (x === Math.abs(xs[xs.length - 1] - xs[0])) return `${head} הציונים לא מסודרים. מחפשים את הגדול ביותר ואת הקטן ביותר, לא את הראשון ואת האחרון.`;
  if (x === hi) return `${head} ${N(hi)} הוא הציון הגבוה ביותר. הטווח הוא ההפרש בינו לבין הנמוך ביותר.`;
  if (x === it.ranges[1 - g]) return `${head} זה הטווח של הקבוצה השנייה.`;
  if (x === it.m) return `${head} ${N(it.m)} הוא הממוצע. הטווח הוא הגבוה ביותר פחות הנמוך ביותר.`;
  if (x === hi + lo) return `${head} מחסרים, לא מחברים: הגבוה ביותר פחות הנמוך ביותר.`;
  return `${head} מוצאים את הציון הגבוה ביותר ואת הנמוך ביותר, ומחסרים.`;
}
export const check = (it, vals) => checkExact(it.ranges, vals, (g, v) => msgFor(it, g, v), it.names.map((nm) => `הטווח ב${nm}`));
const eq = (s) => N(s.replace(/ /g, ' '));
export const solvedLines = (it) => it.lists.map((xs, g) => `${it.names[g]}: ${eq(`${Math.max(...xs)} − ${Math.min(...xs)} = ${it.ranges[g]}`)}`);
export const ask2 = 'באיזו קבוצה הציונים קרובים יותר זה לזה?';
export const why2 = (it) => `הטווח ב${it.names[it.tight]} קטן בהרבה, ${N(it.ranges[it.tight])} לעומת ${N(it.ranges[1 - it.tight])}: הציונים שם צפופים סביב ${N(it.m)}.`;
export const wrong2 = (it, said) => (said === 'same'
  ? `הממוצע שווה, אבל הוא לא מספר כמה הציונים מפוזרים. הטווח כן: ${N(it.ranges[0])} לעומת ${N(it.ranges[1])}.`
  : `בקבוצה עם הטווח הגדול הציונים רחוקים זה מזה. הטווח ב${it.names[it.tight]} קטן יותר: ${N(it.ranges[it.tight])}.`);
export const lesson = () => 'הממוצע לבד לא מספר את כל הסיפור. הטווח מראה כמה הנתונים מפוזרים.';
