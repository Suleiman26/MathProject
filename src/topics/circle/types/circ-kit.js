/* Shared pure helpers of the circle "תרגול נוסף" types (qtypes cir-*, plan-circle-1.md §0, §2 + Fable review).
   No React. Math text uses the [[…]] syntax of src/topics/new/rich.jsx (x^2, "*" → "·").
   π answers: the box holds the number, π is printed next to it; a typed trailing π / pi / פאי is accepted.
   Number answers ("π ≈ 3.14"): right when 3.14c − 0.1 ≤ v ≤ 3.1429c + 0.1 (3.14, 3.1416, the calculator's π and 22/7).
   Tests: node --test src/topics/circle/types/circ-kit.test.mjs */
import { readRows, elCount } from '../../parabola-practice/types/pp-kit.js';
import { readNum } from '../../statistics/num-check.js';
import { bag, deckOf, withFixed, shuffle, pick, ri, seeded } from '../../equations-advanced/more-kit.js';

export { bag, deckOf, withFixed, shuffle, pick, ri, seeded, elCount };

const EPS = 1e-9;
/** 26 → "26π", 1 → "π" (never "1π") */
export const pi = (n) => (n === 1 ? 'π' : `${dec(n)}π`);
/** a number as text: at most 2 decimals, no trailing zeros, no thousands comma */
export const dec = (v) => String(Math.round((v + Number.EPSILON) * 100) / 100);
/** v is c·π (+ k) for every usual π */
export const near = (v, c, k = 0) => v >= 3.14 * c - 0.1 + k - EPS && v <= 3.1429 * c + 0.1 + k + EPS;
/** a whole number that is c·π (+ k) rounded: not wrong, but not precise enough (a note, not a try) */
export const rounded = (v, c, k = 0) => Number.isInteger(v) && !near(v, c, k) && v >= 3.14 * c + k - 0.5 - EPS && v <= 3.1429 * c + k + 0.5 + EPS;

export const T314 = 'חשבו עם [[π ≈ 3.14]]';
export const MORE_DIGITS = 'כתבו גם את הספרות שאחרי הנקודה';
export const PI_THERE = 'ה-[[π]] כבר כתוב ליד התיבה: כתבו רק את המספר שלפניו';

const TAIL = { pi: /(π|pi|פאי)$/i, num: /°$/, dec: /$^/ };
const kindOf = (s) => ('pi' in s ? 'pi' : 'dec' in s ? 'dec' : 'num');
const okFor = (s, v) => ('pi' in s ? Math.abs(v - s.pi) < EPS : 'dec' in s ? near(v, s.dec, s.plus || 0) : Math.abs(v - s.num) < EPS);
/** the text of one box ready for readNum: no printed unit; "81,681" (one comma) is a decimal comma unless only the
    thousands reading is right ("1,000") */
function clean(s, raw) {
  const t = String(raw == null ? '' : raw).trim().replace(TAIL[kindOf(s)], '').trim();
  if (!/^\d{1,3},\d{3}$/.test(t)) return t;
  return okFor(s, Number(t.replace(',', ''))) ? t : t.replace(',', '.');
}

/**
 * One step of boxes. specs: { pi: c } (exact, π printed) | { dec: c, plus: k } (c·π + k as a number) | { num: v } (exact).
 * msgFor(i, v, nums) → the message for a wrong value (it must be true for the card). names: the boxes' names, with ה.
 * → { empty } | { missing, note } | { ok, msgs, nums } (as NumStep wants it). A whole-rounded decimal answer, when no
 * other box is wrong, is a note (not a try).
 */
export function boxes(specs, vals, msgFor, names) {
  const txt = specs.map((s, i) => clean(s, vals[i]));
  // only "π" typed in a π box is an answer (1), not an empty box
  specs.forEach((s, i) => { if (!txt[i] && String(vals[i] || '').trim()) txt[i] = 'pi' in s ? '1' : '?'; });
  const r = readRows(txt, names);
  if (!r.nums) return r;
  const { nums } = r;
  const ok = specs.map((s, i) => okFor(s, nums[i]));
  const round = specs.map((s, i) => !ok[i] && 'dec' in s && rounded(nums[i], s.dec, s.plus || 0));
  if (ok.some((x) => !x) && ok.every((x, i) => x || round[i])) return { missing: [round.indexOf(true)], note: MORE_DIGITS };
  const msgs = [];
  specs.forEach((s, i) => {
    if (ok[i]) return;
    const m = round[i] ? MORE_DIGITS : 'pi' in s && near(nums[i], s.pi) ? PI_THERE : msgFor(i, nums[i], nums);
    if (m && !msgs.includes(m)) msgs.push(m);
  });
  return { ok, msgs, nums };
}

/** the shared mix-ups of a π box: v typed, r = the radius, kind 'C' (right 2r) | 'S' (right r²). Null when nothing fits,
    and always null for the right value (r = 2: 2r = r²). */
export function piMsg(v, r, kind) {
  if (v === (kind === 'C' ? 2 * r : r * r)) return null;
  if (kind === 'C') {
    if (v === r) return 'שכחתם לכפול ב-[[2]]';
    if (v === r * r) return 'זה שייך לשטח. בהיקף אין ריבוע';
    return null;
  }
  if (v === 2 * r) return 'זה ההיקף. בשטח מעלים את הרדיוס בריבוע';
  if (v === 4 * r * r) return 'זה הקוטר בריבוע. בנוסחה יש את הרדיוס';
  if (v === r) return 'צריך את הרדיוס בריבוע';
  return null;
}
export { readNum };
