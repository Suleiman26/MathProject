/* Exact checking for the statistics "תרגול נוסף" types of batch stats-c (qtypes st-2-2-b, st-2-3-a, st-2-3-c,
   st-2-4-c, st-2-5-a). A typed number becomes a fraction of whole numbers ("8.5" → 17/2, "76" → 76/1) and is
   compared by cross multiplication: no float compare anywhere. Answers are { n, d } (q(17, 2)) or whole numbers.
   Pure logic, no React. Used by the logic files; UI: ./more-ui.jsx NumStep. */
import { readNum, th } from './num-check.js';

/** a / b reduced, b > 0 */
export function q(a, b = 1) {
  if (b === 0) throw new Error('q: zero');
  const g0 = (x, y) => (y ? g0(y, x % y) : Math.abs(x));
  const g = g0(a, b) || 1, s = b < 0 ? -1 : 1;
  return { n: (s * a) / g, d: Math.abs(b) / g };
}
const asQ = (x) => (typeof x === 'number' ? q(x, 1) : x);
/** what the student typed → { n, d } exactly, or null (uses readNum's reading: "1,200", "8,5", "−3", "₪"…) */
export function readExact(s) {
  const v = readNum(s);
  if (v === null) return null;
  const t = String(v);
  if (/e/i.test(t)) return null;
  const neg = t.startsWith('-');
  const [i, f = ''] = (neg ? t.slice(1) : t).split('.');
  if (f.length > 6) return null;
  const n = Number(i + f), d = 10 ** f.length;
  return q(neg ? -n : n, d);
}
/** two exact values are equal (cross multiplication of whole numbers) */
export const eqQ = (a, b) => {
  if (a == null || b == null) return false;
  const x = asQ(a), y = asQ(b);
  return x.n * y.d === y.n * x.d;
};
/** an exact value as the site shows it: 17/2 → "8.5", 152/3 → "50.67" (never needed here: answers are whole or .5) */
export const show = (a) => { const x = asQ(a); return th(x.n / x.d); };
export const isWhole = (a) => asQ(a).d === 1;

/**
 * Like num-check.js checkBoxes, exact. answers[i]: a whole number or { n, d }. names[i]: the box name for the notes.
 * msgFor(i, v, all) → the message for a wrong box (v = { n, d }). Returns { empty } | { missing, note } | { ok, msgs }.
 */
export function checkExact(answers, vals, msgFor, names) {
  if (vals.every((v) => !String(v || '').trim())) return { empty: true };
  const read = vals.map(readExact);
  const missing = read.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
  if (missing.length) {
    const blank = missing.filter((i) => !String(vals[i] || '').trim());
    const list = missing.map((i) => names[i]);
    const what = list.length < 2 ? list[0] : `${list.slice(0, -1).join(', ')} ו${list[list.length - 1]}`;
    return { missing, note: blank.length === missing.length ? `השלימו גם את ${what}.` : `בתיבה של ${what} כתבו מספר בלבד.` };
  }
  const ok = read.map((v, i) => eqQ(v, answers[i]));
  return { ok, read, msgs: ok.map((x, i) => (x ? null : msgFor(i, read[i], read))).filter(Boolean) };
}
