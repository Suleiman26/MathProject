/* "מכפילים את כולם" (qtypes st-2-5-e), tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים" (unit "טווח").
   4–5 grades (whole numbers 1–10, the lowest ≥ 1, range 3–8). Step 1: every grade × k (k ∈ {2, 3, 4}): type the new
   range (R·k). Step 2: a slider multiplies all the grades (×1 … ×4 in halves: stop s = 2…8 means ×s/2); bring the
   range to R·m (m ≠ k, m ≠ 1, R·m whole), so exactly one stop is right. Exact: a stop is a whole number of halves.
   Pure logic, no React. Tests: node --test src/topics/statistics/mul-all.test.mjs */
import { q, checkExact } from './exact.js';

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
const N = (v) => `[[${v}]]`;
export const AXIS = 40;
export const STOPS = [2, 3, 4, 5, 6, 7, 8]; // halves: ×1 … ×4
/** a stop (halves) as the multiplier text: 5 → "2.5" */
export const mulText = (s) => (s % 2 ? `${(s - 1) / 2}.5` : String(s / 2));
/** v × s/2 as text (exact: a whole number or .5) */
export const timesText = (v, s) => ((v * s) % 2 ? `${(v * s - 1) / 2}.5` : String((v * s) / 2));

/** one card: { key, vals, lo, hi, R, k, m (stop of the target), T (target range, whole) } */
export function make(r = Math.random, key = 'm1') {
  for (let t = 0; t < 5000; t++) {
    const n = ri(r, 4, 5);
    const vals = Array.from({ length: n }, () => ri(r, 1, 10));
    const lo = Math.min(...vals), hi = Math.max(...vals), R = hi - lo;
    if (R < 3 || R > 8) continue;
    if (new Set(vals).size < n - 1) continue; // at most one repeated grade
    const k = pick(r, [2, 3, 4]);
    const ms = STOPS.filter((s) => s !== 2 && s !== 2 * k && (R * s) % 2 === 0);
    if (!ms.length) continue;
    const m = pick(r, ms);
    return { key, vals, lo, hi, R, k, m, T: (R * m) / 2 };
  }
  throw new Error('no card');
}
export function makeDeck(r = Math.random) {
  let k = 0, last = null;
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `m${k + 1}`); if (!last || it.k !== last.k || it.R !== last.R) break; }
    last = it; k += 1;
    return it;
  };
}

export const TEXT = {
  title: 'מכפילים את כולם', label1: 'ניחוש: הטווח החדש', label2: 'בודקים במחוון', range: 'טווח', times: 'פי',
};
export const head = (it) => `הציונים של קבוצה במבחן קצר: ${N(it.vals.join(', '))}, והטווח שלהם ${N(`${it.hi} − ${it.lo} = ${it.R}`)}`;
export const ask1 = (it) => `המורה מכפילה כל ציון ב-${N(it.k)}: מה יהיה הטווח החדש?`;
export const ROWS1 = [{ name: 'הטווח החדש' }];
export function msg1(it, v) {
  const { R, k, hi } = it;
  if (v.d === 1 && v.n === R) return `בחיבור הטווח לא משתנה, אבל כאן כופלים. מה יהיו הציון הגבוה והנמוך אחרי הכפל ב-${N(k)}?`;
  if (v.d === 1 && v.n === R + k) return `הוספתם ${N(k)} לטווח. כשכל ציון מוכפל ב-${N(k)}, גם המרחק בין הגבוה לנמוך מוכפל`;
  if (v.d === 1 && v.n === hi * k) return `${N(hi * k)} הוא הציון הגבוה החדש. הטווח הוא הגבוה פחות הנמוך`;
  return `חשבו את הציון הגבוה ואת הנמוך אחרי הכפל ב-${N(k)}, ואת ההפרש ביניהם`;
}
export const check1 = (it, vals) => checkExact([it.R * it.k], vals, (i, v) => msg1(it, v), ['הטווח החדש']);
export const solved1 = (it) => `הגבוה ${N(`${it.hi} · ${it.k} = ${it.hi * it.k}`)}, הנמוך ${N(`${it.lo} · ${it.k} = ${it.lo * it.k}`)}, והטווח ${N(`${it.hi * it.k} − ${it.lo * it.k} = ${it.R * it.k}`)}`;
export const goal2 = (it) => `עכשיו במחוון: הזיזו אותו עד שהטווח יהיה ${N(it.T)}, ולחצו בדיקה.`;
/** the range at stop s, as text */
export const rangeAt = (it, s) => timesText(it.R, s);
export function msg2(it, s) {
  const r = q(it.R * s, 2), low = r.n < it.T * r.d;
  return `${TEXT.times} ${N(mulText(s))} נותן טווח ${N(`${it.R} · ${mulText(s)} = ${rangeAt(it, s)}`)}, וצריך ${N(it.T)}: הזיזו את המחוון ${low ? 'ימינה' : 'שמאלה'}.`;
}
export const solved2 = (it) => `${TEXT.times} ${N(mulText(it.m))}: הטווח ${N(`${it.R} · ${mulText(it.m)} = ${it.T}`)}`;
export const lesson = 'כשמוסיפים לכל הנתונים אותו מספר, הטווח לא משתנה. כשמכפילים את כל הנתונים במספר, גם הטווח מוכפל בו.';
