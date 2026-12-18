/* "נתון אחד מושך" (qtypes st-2-3-f), tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים" (unit "ממוצע").
   n − 1 fixed values and ONE value x set by a slider (0–60); the mean line moves live. Step 1: bring the mean exactly
   to the target T (x = n·T − sum of the fixed, a whole number in 14–54, well above the target: one value pulls).
   Step 2: x rises by R; by how much does the mean rise? (R : n). n ∈ {4, 5, 8}, so every mean is a finite decimal and
   is shown exactly. The answer d = R : n is drawn evenly from {0.5, 1, 1.5, 2, 3}. Pure logic, no React.
   Tests: node --test src/topics/statistics/one-pull.test.mjs */
import { q, eqQ, checkExact } from './exact.js';

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
const N = (v) => `[[${v}]]`;
export const MAX = 60;
export const DS = [q(1, 2), q(1), q(3, 2), q(2), q(3)];
export const ORD = { 4: 'הרביעי', 5: 'החמישי', 8: 'השמיני' };

/** an exact value with a finite decimal (denominator 1, 2, 4, 5 or 8) as text, no rounding: 57/8 → "7.125" */
export function dec(a) {
  const x = typeof a === 'number' ? q(a) : a;
  if (1000 % x.d) throw new Error('dec: not finite');
  const t = Math.abs(x.n) * (1000 / x.d);
  const i = Math.floor(t / 1000), f = String(t % 1000).padStart(3, '0').replace(/0+$/, '');
  return (x.n < 0 ? '-' : '') + i + (f ? `.${f}` : '');
}
/** the chart's top for one card: about max(x + R, 2·T), rounded up to 10, never above the slider's MAX (the plot
    used to be 0–60 always, so small values sat in its bottom 15%); a slider value above it is drawn clipped */
export const plotMax = (it) => Math.min(MAX, Math.ceil(Math.max(it.x + it.R, 2 * it.T, ...it.fixed) / 10) * 10);
export const meanOf = (fixed, x) => q(fixed.reduce((s, v) => s + v, 0) + x, fixed.length + 1);

/** one exercise: { key, n, fixed, T, x, R, d (q), x0 (the slider at the start) } */
export function make(r = Math.random, key = 'x1') {
  for (let t = 0; t < 5000; t++) {
    const d = pick(r, DS);
    const ns = [4, 5, 8].filter((n) => (d.n * n) % d.d === 0); // R = d·n whole
    const n = pick(r, ns);
    const R = (d.n * n) / d.d;
    const fixed = Array.from({ length: n - 1 }, () => ri(r, 2, 12));
    const S = fixed.reduce((a, b) => a + b, 0);
    const Ts = [];
    for (let T = 1; T <= 40; T++) { const x = n * T - S; if (x >= 14 && x <= 54 && x >= T + 6 && x + R <= MAX) Ts.push(T); }
    if (!Ts.length) continue;
    const T = pick(r, Ts);
    const x = n * T - S;
    const x0 = Math.round(S / (n - 1));
    if (Math.abs(x0 - x) < 8) continue;
    return { key, n, fixed, S, T, x, R, d, x0 };
  }
  throw new Error('no exercise');
}
export function makeDeck(r = Math.random) {
  let k = 0, last = null;
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `x${k + 1}`); if (!last || it.n !== last.n || !eqQ(it.d, last.d)) break; }
    last = it; k += 1;
    return it;
  };
}

export const TEXT = { title: 'נתון אחד מושך', label1: 'הביאו את הממוצע למטרה', label2: 'בכמה עולה הממוצע?', mean: 'ממוצע', goal: 'מטרה' };
export const head = (it) => `יש ${N(it.n)} נתונים: ${N(it.fixed.join(', '))} ועוד נתון אחד, ${ORD[it.n]}, שאתם קובעים במחוון.`;
export const goalLine = (it) => `הזיזו את המחוון עד שהממוצע יהיה בדיוק ${N(it.T)}, ולחצו בדיקה.`;
/** step 1: the message for the slider at x (not the answer) */
export function msg1(it, x) {
  const m = meanOf(it.fixed, x);
  const low = m.n < it.T * m.d;
  return `הממוצע עכשיו ${N(dec(m))}, ${low ? 'נמוך' : 'גבוה'} מ-${N(it.T)}: הזיזו את הנתון ${ORD[it.n]} ${low ? 'למעלה' : 'למטה'}.`;
}
export const solved1 = (it) => `כשהנתון ${ORD[it.n]} הוא ${N(it.x)}, הסכום הוא ${N(it.n * it.T)} והממוצע ${N(`${it.n * it.T} : ${it.n} = ${it.T}`)}`;
export const ask2 = (it) => `כשהנתון ${ORD[it.n]} עולה מ-${N(it.x)} ל-${N(it.x + it.R)}, בכמה עולה הממוצע?`;
export const ROWS = [{ name: 'הממוצע עולה ב-' }];
/** step 2: the message for a wrong rise v ({ n, d }) */
export function msg2(it, v) {
  const { n, R } = it;
  if (eqQ(v, R)) return `הסכום של כל הנתונים עולה ב-${N(R)}, אבל הממוצע הוא הסכום חלקי מספר הנתונים, ויש ${N(n)} נתונים`;
  if (eqQ(v, q(R, n - 1))) return `מחלקים במספר כל הנתונים, כולל הנתון שהשתנה: יש ${N(n)} נתונים ולא ${N(n - 1)}`;
  const nm = q(it.T * it.d.d + it.d.n, it.d.d);
  if (eqQ(v, nm)) return `${N(dec(nm))} הוא הממוצע החדש. בכמה הוא עלה לעומת הממוצע הקודם?`;
  return `נסו במחוון: הזיזו את הנתון מ-${N(it.x)} ל-${N(it.x + R)}, וראו כמה זז הממוצע`;
}
export const check2 = (it, vals) => checkExact([it.d], vals, (i, v) => msg2(it, v), ['העלייה של הממוצע']);
export const solved2 = (it) => `הסכום עולה ב-${N(it.R)}, והממוצע עולה ב-${N(`${it.R} : ${it.n} = ${dec(it.d)}`)}`;
export const lesson = 'שינוי בנתון אחד מתחלק בין כל הנתונים. ככל שיש יותר נתונים, נתון אחד מזיז את הממוצע פחות.';
