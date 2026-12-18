/* "חציון מטבלת שכיחויות" (qtypes st-2-4-a), tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים" (unit "חציון").
   A frequency table (5–6 rows, every frequency 1–9, n = 15–30 data). Step 1: how many data (n). Step 2: the middle
   place(s): odd → (n + 1) : 2; even → n : 2 and n : 2 + 1 (two boxes, either order). Step 3: the median (even and the
   two middle places in different rows → a half, e.g. 1.5). Odd / even ≈ 50 / 50. "Type the mode" and "type the
   value of the table's middle row" are kept near a third each (rejection). Pure logic, no React.
   Tests: node --test src/topics/statistics/freq-median.test.mjs */
import { q, eqQ, show, readExact, checkExact } from './exact.js';

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
const N = (v) => `[[${v}]]`;
const nb = (s) => String(s).replace(/ /g, ' ');

export const STORIES = [
  { key: 'sib', story: 'שאלו את תלמידי הכיתה כמה אחים ואחיות יש להם:', col1: 'אחים ואחיות', col2: 'מספר התלמידים', lo: [0], who: 'תלמיד' },
  { key: 'pets', story: 'שאלו תלמידים כמה חיות מחמד יש להם בבית:', col1: 'חיות מחמד', col2: 'מספר התלמידים', lo: [0], who: 'תלמיד' },
  { key: 'goals', story: 'מספר השערים שהקבוצה הבקיעה בכל משחק העונה:', col1: 'שערים במשחק', col2: 'מספר המשחקים', lo: [0], who: 'משחק' },
  { key: 'grade', story: 'הציונים של תלמידי הכיתה בבוחן קצר:', col1: 'ציון', col2: 'מספר התלמידים', lo: [5, 4], who: 'תלמיד' },
  { key: 'shoe', story: 'מידות הנעליים של תלמידי הכיתה:', col1: 'מידת נעליים', col2: 'מספר התלמידים', lo: [35, 36], who: 'תלמיד' },
  { key: 'family', story: 'כמה נפשות יש בכל משפחה ברחוב:', col1: 'נפשות במשפחה', col2: 'מספר המשפחות', lo: [2, 3], who: 'משפחה' },
];

/** the value at place p (1-based) of the sorted data */
export function at(vals, f, p) {
  let c = 0;
  for (let i = 0; i < vals.length; i++) { c += f[i]; if (p <= c) return { v: vals[i], row: i }; }
  throw new Error('place');
}
export const places = (f) => { let c = 0; return f.map((x) => { const a = c + 1; c += x; return [a, c]; }); };

/** one exercise: { key, st, vals, f, n, mids (1 or 2 places), rows (row index of each), med (q), mode (values), midRow } */
export function make(r = Math.random, key = 'x1') {
  const st = pick(r, STORIES);
  const wantOdd = r() < 0.5;
  for (let t = 0; t < 20000; t++) {
    const L = pick(r, [5, 6]);
    const lo = pick(r, st.lo);
    const vals = Array.from({ length: L }, (_, i) => lo + i);
    const f = vals.map(() => ri(r, 1, 9));
    const n = f.reduce((a, b) => a + b, 0);
    if (n < 15 || n > 30 || (n % 2 === 1) !== wantOdd) continue;
    const mids = n % 2 ? [(n + 1) / 2] : [n / 2, n / 2 + 1];
    const hits = mids.map((p) => at(vals, f, p));
    const med = hits.length === 1 ? q(hits[0].v) : q(hits[0].v + hits[1].v, 2);
    const top = Math.max(...f);
    const mode = vals.filter((_, i) => f[i] === top);
    const midRows = L % 2 ? [(L - 1) / 2] : [L / 2 - 1, L / 2];
    const looks = mode.some((v) => eqQ(med, v)) || midRows.some((i) => eqQ(med, vals[i]));
    if (looks && r() < 0.62) continue;
    if (!wantOdd && hits[0].row === hits[1].row && r() < 0.45) continue; // more even cases across two rows
    return { key, st, vals, f, n, mids, rows: hits.map((h) => h.row), at: hits.map((h) => h.v), med, mode, midRows };
  }
  throw new Error('no exercise');
}
export function makeDeck(r = Math.random) {
  let k = 0, last = null;
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `x${k + 1}`); if (it.st.key !== last) break; }
    last = it.st.key; k += 1;
    return it;
  };
}

export const TEXT = { title: 'חציון מטבלת שכיחויות', label1: 'כמה נתונים יש?', label2: 'באיזה מקום נמצא האמצע?', label3: 'מה החציון?', places: 'מקומות' };
export const ROWS1 = [{ name: 'מספר הנתונים' }];
export const rows2 = (it) => (it.mids.length === 1 ? [{ name: 'המקום האמצעי' }] : [{ name: 'האמצעי הראשון' }, { name: 'האמצעי השני' }]);
export const ROWS3 = [{ name: 'החציון' }];
export const ask2 = (it) => (it.mids.length === 1
  ? `יש ${N(it.n)} נתונים, מספר אי-זוגי. באיזה מקום ברשימה המסודרת נמצא הנתון האמצעי?`
  : `יש ${N(it.n)} נתונים, מספר זוגי, ולכן יש שני נתונים באמצע. באילו מקומות הם נמצאים?`);

/* step 1 */
export function msg1(it, v) {
  const sv = it.vals.reduce((a, b) => a + b, 0);
  const svf = it.vals.reduce((a, b, i) => a + b * it.f[i], 0);
  if (eqQ(v, it.vals.length)) return `${N(it.vals.length)} הוא מספר השורות בטבלה. כל ${it.st.who} הוא נתון אחד: חברו את המספרים בעמודה "${it.st.col2}".`;
  if (eqQ(v, svf)) return `${N(svf)} הוא הסכום של כל הנתונים. כאן שואלים כמה נתונים יש, כלומר כמה ${it.st.who === 'משפחה' ? 'משפחות' : it.st.who === 'משחק' ? 'משחקים' : 'תלמידים'}.`;
  if (eqQ(v, sv)) return `חיברתם את העמודה "${it.st.col1}". מספר הנתונים הוא הסכום של העמודה "${it.st.col2}".`;
  return `חברו את כל המספרים בעמודה "${it.st.col2}": כל אחד מהם אומר כמה נתונים יש בשורה שלו.`;
}
export const check1 = (it, vals) => checkExact([it.n], vals, (i, v) => msg1(it, v), ['מספר הנתונים']);
export const solved1 = (it) => `${N(nb(`${it.f.join(' + ')} = ${it.n}`))} נתונים`;

/* step 2 */
function msgPlace(it, v) {
  const { n } = it;
  if (v.d !== 1) {
    return it.mids.length === 1
      ? (eqQ(v, q(n, 2))
        ? `${N(nb(`${n} : 2 = ${show(v)}`))} אינו מקום ברשימה המסודרת. כשמספר הנתונים אי-זוגי, יש נתון אחד בדיוק באמצע: מספר שווה של נתונים לפניו ואחריו.`
        : `${N(show(v))} אינו מקום ברשימה המסודרת: מקום הוא מספר שלם. כשמספר הנתונים אי-זוגי, יש נתון אחד בדיוק באמצע: מספר שווה של נתונים לפניו ואחריו.`)
      : `${N(show(v))} אינו מקום ברשימה המסודרת. כשמספר הנתונים זוגי, יש שני נתונים באמצע, במקומות שלמים.`;
  }
  const p = v.n;
  if (p < 1 || p > n) return `יש רק ${N(n)} מקומות ברשימה המסודרת, מ-${N(1)} עד ${N(n)}.`;
  return it.mids.length === 1
    ? `לפני המקום ${N(p)} יש ${N(p - 1)} נתונים ואחריו ${N(n - p)}. באמצע יש מספר שווה של נתונים משני הצדדים.`
    : `לפני המקום ${N(p)} יש ${N(p - 1)} נתונים ואחריו ${N(n - p)}. לשני האמצעיים יש יחד מספר שווה של נתונים לפני הראשון ואחרי השני.`;
}
export function check2(it, vals) {
  const names = rows2(it).map((r) => r.name);
  const base = checkExact(it.mids.map(() => 0), vals, () => '', names);
  if (!base.ok) return base;
  const read = vals.map(readExact);
  if (it.mids.length === 1) {
    const ok = eqQ(read[0], it.mids[0]);
    return { ok: [ok], msgs: ok ? [] : [msgPlace(it, read[0])] };
  }
  const [a, b] = it.mids;
  const okA = eqQ(read[0], a) || eqQ(read[0], b);
  const okB = (eqQ(read[1], a) || eqQ(read[1], b)) && !eqQ(read[1], read[0]);
  const msgs = [];
  if (!okA) msgs.push(msgPlace(it, read[0]));
  if (!okB) msgs.push(eqQ(read[1], read[0]) ? 'שני האמצעיים הם שני מקומות שונים, זה ליד זה.' : msgPlace(it, read[1]));
  return { ok: [okA, okB], msgs };
}
export const solved2 = (it) => (it.mids.length === 1
  ? `המקום ה-${N(it.mids[0])}: לפניו ${N(it.mids[0] - 1)} נתונים ואחריו ${N(it.n - it.mids[0])}`
  : `המקומות ${N(it.mids[0])} ו-${N(it.mids[1])}: לפני הראשון ${N(it.mids[0] - 1)} נתונים ואחרי השני ${N(it.n - it.mids[1])}`);

/* step 3 */
export function msg3(it, v) {
  const two = it.mids.length === 2 && it.at[0] !== it.at[1];
  if (two && (eqQ(v, it.at[0]) || eqQ(v, it.at[1]))) return `במקום ה-${N(it.mids[0])} יש ${N(it.at[0])} ובמקום ה-${N(it.mids[1])} יש ${N(it.at[1])}, והחציון הוא הממוצע של שני הנתונים האלה.`;
  if (it.mode.some((m) => eqQ(v, m))) return `${N(show(v))} הוא השכיח, הנתון שמופיע הכי הרבה פעמים. החציון הוא הנתון שבאמצע הרשימה המסודרת.`;
  if (it.midRows.some((i) => eqQ(v, it.vals[i]))) return `${N(show(v))} נמצא באמצע הטבלה, אבל האמצע של הנתונים הוא לפי המקומות: חפשו את המקום ה-${N(it.mids[0])} בעמודה "${TEXT.places}".`;
  if (it.mids.some((p) => eqQ(v, p)) && !it.vals.some((x) => eqQ(v, x))) return `${N(show(v))} הוא המקום. החציון הוא הנתון שנמצא במקום הזה: מחפשים באיזו שורה של הטבלה הוא נמצא.`;
  return `חפשו בעמודה "${TEXT.places}" ${it.mids.length === 2 ? `את השורות של המקומות ${N(it.mids[0])} ו-${N(it.mids[1])}, וקראו את הנתונים שבהן` : `את השורה של המקום ה-${N(it.mids[0])}, וקראו את הנתון שבה`}.`;
}
export const check3 = (it, vals) => checkExact([it.med], vals, (i, v) => msg3(it, v), ['החציון']);
export function solved3(it) {
  if (it.mids.length === 1) return `במקום ה-${N(it.mids[0])} יש ${N(it.at[0])}, ולכן החציון ${N(it.at[0])}`;
  if (it.at[0] === it.at[1]) return `בשני המקומות האמצעיים יש ${N(it.at[0])}, ולכן החציון ${N(it.at[0])}`;
  return `${N(nb(`(${it.at[0]} + ${it.at[1]}) : 2 = ${show(it.med)}`))}, ולכן החציון ${N(show(it.med))}`;
}
export const lesson = 'בטבלת שכיחויות מחברים את השכיחויות כדי לדעת כמה נתונים יש, ואז סופרים שורה אחרי שורה עד המקום האמצעי.';
