/* "איזה חלק מהמעגל?" (qtypes cir-5-1-g), chapter "5. קשת" (plan-circle-2.md + Fable review).
   The arc and the whole circumference are given. Step 1: which part of the circumference (a reduced fraction; an equal
   fraction that is not reduced is a note, not a try, so copying the two numbers never finishes the step). Step 2: the
   central angle = the same part of 360°. 18 fractions p/q, equally likely, every angle whole (30°…300°); circumference
   even and ≤ 60, arc = k·p with k ≥ 2 (the given numbers are never the reduced fraction). Kinds PI 3 (5π of 20π) :
   PLAIN 2 (12 of 48: the part does not depend on π). Fixed card (his example): 5π of 20π.
   No picture: drawn to scale it would show the answer. Pure logic, no React. Tests: ./arc-part.test.mjs */
import { bag, deckOf, withFixed, pick, pi, readNum, boxes } from './circ-kit.js';
import { readFrac, sameQ } from '../../statistics/num-check.js';

export const TEXT = {
  title: 'איזה חלק מהמעגל?',
  labels: ['1. החלק מההיקף', '2. הזווית המרכזית'],
  ask: 'איזה חלק מההיקף היא הקשת? כתבו שבר מצומצם',
  rows: ['החלק', 'הזווית'],
};
export const PARTS = [[1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 8], [1, 9], [1, 10], [1, 12], [2, 3], [3, 4], [2, 5], [3, 5], [3, 8], [5, 8], [5, 6], [5, 12], [3, 10]];
/** the k's of a fraction: circumference q·k even and ≤ 60, k ≥ 2 */
export const ksOf = (q) => Array.from({ length: 29 }, (_, i) => i + 2).filter((k) => q * k <= 60 && (q * k) % 2 === 0);

export const card = (key, kind, p, q, k) => ({ key, kind, p, q, arc: p * k, whole: q * k, deg: (360 * p) / q, sig: `${kind}${p * k}/${q * k}` });
export const FIXED = [(key) => card(key, 'PI', 1, 4, 5)];
export function makeDeck(r = Math.random) {
  const kinds = bag(r, ['PI', 'PLAIN'], [3, 2]), parts = bag(r, PARTS);
  return withFixed(r, deckOf(r, parts, (r2, [p, q], key) => card(key, kinds(), p, q, pick(r2, ksOf(q))), 'ap'), FIXED);
}

export const head = (it) => (it.kind === 'PI'
  ? `אורך הקשת [[${pi(it.arc)}]] ס"מ, והיקף המעגל [[${pi(it.whole)}]] ס"מ`
  : `קשת באורך [[${it.arc}]] ס"מ במעגל שהיקפו [[${it.whole}]] ס"מ`);

/* ── step 1: [numerator, denominator] ── */
export const NOT_REDUCED = 'השבר שווה, אבל אפשר לצמצם עוד';
export function msg1(it, f) {
  const { p, q } = it;
  if (sameQ(f, q, p)) return 'הפוך: הקשת במונה, ההיקף כולו במכנה';
  if (sameQ(f, p, q - p)) return 'משווים להיקף כולו, לא לחלק שנשאר';
  if (sameQ(f, q - p, q)) return 'זה החלק שנשאר, לא החלק של הקשת';
  return 'החלק הוא אורך הקשת חלקי ההיקף';
}
const PI_TAIL = /(π|pi|פאי)$/i;
export function check1(it, vals) {
  let v = (Array.isArray(vals[0]) ? vals[0] : ['', '']).map((s) => String(s || '').trim());
  if (v.every((s) => !s)) return { empty: true };
  // 5π over 20π: the π is cancelled only when it is in both
  if (v.every((s) => PI_TAIL.test(s))) v = v.map((s) => s.replace(PI_TAIL, '').trim() || '1');
  const blank = v.findIndex((s) => !s);
  if (blank >= 0) return { missing: [0], note: `השלימו גם את ${blank ? 'המכנה' : 'המונה'}` };
  const f = readFrac(v);
  if (!f) return { missing: [0], note: v.some((s) => readNum(s) === null || !Number.isInteger(readNum(s))) ? 'כתבו מספר שלם במונה ומספר שלם במכנה' : 'המכנה לא יכול להיות [[0]]' };
  if (sameQ(f, it.p, it.q)) return f.n === it.p ? { ok: [true], msgs: [] } : { missing: [0], note: NOT_REDUCED };
  return { ok: [false], msgs: [msg1(it, f)] };
}

/* ── step 2: the angle ── */
const fr = (a, b) => `{${a}|${b}}`;
export function msg2(it, v) {
  const { p, q, deg } = it;
  if (p > 1 && v === 360 / q) return `זה רק [[${fr(1, q)}]] מסיבוב. צריך [[${fr(p, q)}]]`;
  if (deg !== 180 && v === 360 - deg) return 'זו הזווית של שאר המעגל';
  if (v === deg / 2) return 'סיבוב שלם הוא [[360°]], לא [[180°]]';
  return 'הזווית היא אותו חלק מ-[[360°]]';
}
export const check2 = (it, vals) => boxes([{ num: it.deg }], vals, (i, v) => msg2(it, v), ['הזווית']);

const u = (it, n) => (it.kind === 'PI' ? pi(n) : n);
export const solved1 = (it) => `הקשת היא [[${fr(u(it, it.arc), u(it, it.whole))} = ${fr(it.p, it.q)}]] מההיקף`;
export const solved2 = (it) => `הזווית היא [[${fr(it.p, it.q)}]] מ-[[360°]], כלומר [[${it.deg}°]]`;
export const lesson = (it) => `הקשת היא [[${fr(it.p, it.q)}]] מההיקף, ולכן הזווית היא [[${fr(it.p, it.q)}]] מסיבוב שלם`;
