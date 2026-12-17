/* "נקודת האיזון" (qtypes st-2-3-d), tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים" (unit "ממוצע").
   n whole values on a plank = number line 0–10 (n ∈ {3, 4, 5}, at most one pair equal, span ≥ 5, mean whole, evenly 2–8).
   The student moves a triangle (whole positions 0–10) until the plank balances: the sum of the distances of the values
   left of it equals the sum of those right of it, which happens exactly at the mean. Shortcuts kept rare: the middle of
   the span is never the mean; the median is the mean in ≤ ~12%; the triangle starts ≥ 3 away from the mean.
   Pure logic, no React. Tests: node --test src/topics/statistics/balance-point.test.mjs */

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
const N = (v) => `[[${v}]]`;
export const LO = 0;
export const HI = 10;
const NS = [3, 4, 4, 5];

const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const median2 = (s) => (s.length % 2 ? 2 * s[(s.length - 1) / 2] : s[s.length / 2 - 1] + s[s.length / 2]); // 2 × median

/** the two sides at triangle position p: { left: [distances], right: [distances], on: count, L, R } */
export function sides(vals, p) {
  const left = [], right = [];
  let on = 0;
  for (const v of vals) { if (v < p) left.push(p - v); else if (v > p) right.push(v - p); else on += 1; }
  return { left, right, on, L: sum(left), R: sum(right) };
}

/** one exercise: { key, vals (sorted), n, mean, p0 } */
export function make(r = Math.random, key = 'b1') {
  const want = ri(r, 2, 8); // the mean, evenly 2–8 (the middle of the line is no better a guess than any other)
  for (let t = 0; t < 40000; t++) {
    const n = pick(r, NS);
    const vals = Array.from({ length: n }, () => ri(r, LO, HI)).sort((a, b) => a - b);
    if (new Set(vals).size < n - 1) continue;
    const S = sum(vals);
    if (S % n) continue;
    const mean = S / n;
    if (mean !== want) continue;
    const lo = vals[0], hi = vals[n - 1];
    if (hi - lo < 5) continue;
    if (lo + hi === 2 * mean) continue;                       // the middle of the span is never the answer
    if (median2(vals) === 2 * mean && r() < 0.75) continue;   // the median: rare
    if (vals.includes(mean) && r() < 0.5) continue;           // a weight right on the balance point: rarer
    const starts = [];
    for (let p = LO; p <= HI; p++) if (Math.abs(p - mean) >= 3 && 2 * p !== lo + hi) starts.push(p);
    const p0 = pick(r, starts);
    return { key, vals, n, mean, p0 };
  }
  throw new Error('no exercise');
}
export function makeDeck(r = Math.random) {
  let k = 0;
  const seen = [];
  return () => {
    let it;
    for (let t = 0; t < 40; t++) {
      it = make(r, `b${k + 1}`);
      const id = it.vals.join(',');
      if (!seen.includes(id)) break;
    }
    seen.push(it.vals.join(',')); if (seen.length > 8) seen.shift();
    k += 1;
    return it;
  };
}

export const TEXT = {
  title: 'נקודת האיזון', label: 'מצאו את נקודת האיזון', left: 'משמאל', right: 'מימין',
  where: 'המשולש ב-',
};
export const head = (it) => `הנתונים ${N(it.vals.join(', '))} הם משקולות על קרש. גררו את המשולש עד שהקרש מתאזן, ולחצו בדיקה.`;
/** a side as math text: "3 + 1 = 4", "4", or "0" */
export function sideText(ds) {
  if (!ds.length) return '0';
  if (ds.length === 1) return String(ds[0]);
  return `${ds.join(' + ')} = ${sum(ds)}`;
}
/** wrong check at p: which side is heavier, which way to move (toward it) */
export function msg(it, p) {
  const s = sides(it.vals, p);
  const lw = s.L > s.R;
  return `משמאל הסכום ${N(s.L)} ומימין ${N(s.R)}: הקרש נוטה ${lw ? 'שמאלה' : 'ימינה'}, הזיזו את המשולש ${lw ? 'שמאלה' : 'ימינה'}`;
}
export function solved(it) {
  const s = sides(it.vals, it.mean);
  const L = s.left.length ? sideText(s.left) : '0', R = s.right.length ? sideText(s.right) : '0';
  return `הקרש מתאזן ב-${N(it.mean)}: משמאל ${N(L)} ומימין ${N(R)}, וזה בדיוק הממוצע ${N(`(${it.vals.join(' + ')}) : ${it.n} = ${it.mean}`)}`;
}
/** plank tilt in degrees (positive = the right side goes down): 0 only when balanced, at least 1.5°, at most 6° */
export const tilt = (it, p) => { const d = sides(it.vals, p); const k = d.R - d.L; return k === 0 ? 0 : Math.sign(k) * Math.min(6, 1.5 + Math.abs(k) * 0.5); };
export const lesson = 'נקודת האיזון היא הממוצע: סכום המרחקים של הנתונים שמשמאל לממוצע שווה לסכום המרחקים של הנתונים שמימין לו.';
