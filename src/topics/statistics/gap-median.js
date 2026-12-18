/* "הנתון החסר והחציון" (qtypes st-2-4-c), tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים" (unit "חציון").
   A list sorted small to big with ONE missing value (a "?" chip) and its median. Type the missing value.
   Mostly (80%) an even count (4, 6 or 8): the gap is one of the two middle places, so x = 2·median − the other
   middle value (the median may be a half, e.g. 8.5). Sometimes (20%) an odd count (5 or 7) with the gap in the
   middle: x = the median (so "type the median" wins only those). The full list stays sorted (all values
   different). A box-free reading of the gap is always possible: x is unique. Pure logic, no React.
   Tests: node --test src/topics/statistics/gap-median.test.mjs */
import { checkExact, q, eqQ, show } from './exact.js';

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
const N = (v) => `[[${v}]]`;
export const ODD_SHARE = 0.2;
export const STORIES = ['ציוני מבחן, מסודרים מהקטן לגדול:', 'גובה צמחים בסנטימטרים, מסודר מהקטן לגדול:', 'מספר הצעדים (באלפים) שהלכו חברים ביום אחד, מסודר מהקטן לגדול:', 'משקל חבילות בקילוגרמים, מסודר מהקטן לגדול:'];

/** one exercise: { key, story, full, gap (index), n, x, med ({ n, d }), other (the other middle value, or null) } */
export function make(r = Math.random, key = 'x1') {
  const odd = r() < ODD_SHARE;
  const story = pick(r, STORIES);
  const big = story.startsWith('ציוני');
  const top = story.startsWith('מספר הצעדים') ? 20 : 40; // up to 20,000 steps a day, believable
  for (let t = 0; t < 5000; t++) {
    const n = odd ? pick(r, [5, 7]) : pick(r, [4, 6, 6, 8]);
    const set = new Set();
    while (set.size < n) set.add(big ? ri(r, 8, 20) * 5 : ri(r, 2, top));
    const full = [...set].sort((a, b) => a - b);
    const gap = odd ? (n - 1) / 2 : n / 2 - 1 + (r() < 0.5 ? 0 : 1);
    const x = full[gap];
    const med = odd ? q(x) : q(full[n / 2 - 1] + full[n / 2], 2);
    const other = odd ? null : full[gap === n / 2 - 1 ? n / 2 : n / 2 - 1];
    if (!odd && Math.abs(x - other) < 3) continue; // the median must not look like the gap
    return { key, story, full, gap, n, x, med, other, shown: full.map((v, i) => (i === gap ? null : v)) };
  }
  throw new Error('no exercise');
}
export function makeDeck(r = Math.random) {
  let n = 0, last = null;
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `x${n + 1}`); if (it.story !== last) break; }
    last = it.story; n += 1;
    return it;
  };
}

export const TEXT = { title: 'הנתון החסר והחציון', label1: 'מה המספר החסר?' }; // label: names the stats rows
export const given = (it) => `החציון של הרשימה הוא ${N(show(it.med))}.`;
export const ROWS = [{ name: 'המספר החסר' }];
const left = (it) => it.full[it.gap - 1], right = (it) => it.full[it.gap + 1];

/** the message for a wrong value v ({ n, d }) */
export function msgFor(it, v) {
  const { n, med, other } = it;
  if (other !== null) {
    if (eqQ(v, med)) return `יש ${N(n)} מספרים, מספר זוגי, ולכן יש שני מספרים באמצע: ${N(other)} והמספר החסר. החציון הוא הממוצע שלהם.`;
    if (eqQ(v, q(2 * med.n, med.d))) return `${N(show(q(2 * med.n, med.d)))} הוא הסכום של שני האמצעיים. מורידים ממנו את ${N(other)}.`;
    if (eqQ(v, q(med.n + other * med.d, med.d)) || eqQ(v, q(Math.abs(med.n - other * med.d), med.d))) return `שני האמצעיים הם ${N(other)} והמספר החסר, והחציון הוא הממוצע שלהם: הסכום שלהם הוא פעמיים החציון.`;
  } else if (!eqQ(v, med)) {
    return `יש ${N(n)} מספרים, מספר אי-זוגי, והמספר החסר נמצא בדיוק באמצע. מה המספר שבאמצע?`;
  }
  const lo = it.gap > 0 ? left(it) : null, hi = it.gap < n - 1 ? right(it) : null;
  if ((lo !== null && v.n <= lo * v.d) || (hi !== null && v.n >= hi * v.d)) return `הרשימה מסודרת, ולכן המספר החסר נמצא בין ${N(lo)} ל-${N(hi)}.`;
  return `החציון הוא הממוצע של שני המספרים שבאמצע: ${N(other)} והמספר החסר. כמה צריך להוסיף ל-${N(other)} כדי שהסכום יהיה פעמיים ${N(show(med))}?`;
}
export const check = (it, vals) => checkExact([it.x], vals, (i, v) => msgFor(it, v), ['המספר החסר']);
const eq = (s) => N(s.replace(/ /g, ' '));
export const solvedLine = (it) => (it.other === null
  ? `יש ${N(it.n)} מספרים, והמספר החסר באמצע, ולכן הוא החציון: ${N(it.x)}`
  : `${eq(it.gap < it.n / 2 ? `(${it.x} + ${it.other}) : 2 = ${show(it.med)}` : `(${it.other} + ${it.x}) : 2 = ${show(it.med)}`)}, ולכן המספר החסר ${N(it.x)}`);
export const lesson = (it) => (it.other === null
  ? 'כשמספר הנתונים אי-זוגי, החציון הוא המספר שבאמצע.'
  : 'כשמספר הנתונים זוגי, החציון הוא הממוצע של שני המספרים שבאמצע. לכן הסכום שלהם הוא פעמיים החציון.');
