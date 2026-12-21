/* "שיפוע שהוא שבר" (qtypes lf-7-1-a), tab "תרגול נוסף" of chapter "7. סידור וזיהוי".
   Ax + By = C: step 1 isolate y in the shared EqBox (EqStep, goal "slope"), step 2 read m (a fraction) and b.
   Pure logic, no React. Tests: node --test src/topics/linear-function/frac-slope.test.mjs
   Card: A in ±1..±5, B in ±2..±5, no common factor (so m = −A/B is never whole), not both negative, C = B·b with b in
   ±1..±5 and |C| ≤ 20; never |A| = 1 with |b| = |B| (there "flipped" and "the free number" are one value).
   EqBox draws the slope with x in the numerator (−2x/3), and so does the line of step 1: reading m from it is step 2.
   Sulaiman's own card (2x + 3y = 6) is dealt once among the first 8. */
import { ri, pick, sumStr, fracStr, lineFrac, noDotNote, makeDeck } from './more-kit.js';
import { checkMixed, sameQ } from '../statistics/num-check.js';
import { withFixed } from '../equations-advanced/more-kit.js';

export const TEXT = {
  title: 'שיפוע שהוא שבר',
  label1: 'סידור המשוואה',
  ask1: 'סדרו לצורה [[y = mx + b]]',
  label2: 'קריאת השיפוע',
  intro2: 'מה [[m]] ומה [[b]]? את השיפוע כתבו כשבר',
  lesson: 'גם שבר הוא שיפוע: השבר שכופל את [[x]], יחד עם הסימן שלפניו',
};
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export function card(A, B, b) {
  return { A, B, C: B * b, b, n: -A * Math.sign(B), d: Math.abs(B), eq: `${sumStr([[A, 'x'], [B, 'y']])} = ${B * b}`, sig: `${A},${B},${b}` };
}
export const okCard = (A, B, b) => gcd(A, B) === 1 && !(A < 0 && B < 0) && Math.abs(B * b) <= 20 && !(Math.abs(A) === 1 && Math.abs(b) === Math.abs(B));
export function make(r = Math.random) {
  for (;;) {
    const A = ri(r, 1, 5) * pick(r, [-1, 1]), B = ri(r, 2, 5) * pick(r, [-1, 1]), b = ri(r, 1, 5) * pick(r, [-1, 1]);
    if (okCard(A, B, b)) return card(A, B, b);
  }
}
export const FIXED = card(2, 3, 2);
export const deck = (r = Math.random) => withFixed(r, makeDeck(make, r), [(key) => ({ ...FIXED, key })]);

/* step 1: EqStep props */
export const accept = (it) => (r) => !!r && r.kind === 'slope' && r.exact.m.n * it.d === it.n * r.exact.m.d && r.b === it.b;
export const line = (it) => `[[${lineFrac(it.n, it.d, it.b, true)}]]`;

/* step 2 */
export const rows2 = () => [{ name: 'm =', frac: true }, { name: 'b =', unit: '' }];
export function msgM(it, f) {
  if (sameQ(f, it.b, 1)) return `[[${it.b}]] הוא המספר החופשי. השיפוע הוא המספר שכופל את [[x]]`;
  if (sameQ(f, -it.n, it.d)) return it.n < 0 ? 'המינוס שלפני השבר שייך לשיפוע' : 'השיפוע כאן חיובי: אין מינוס לפני השבר';
  if (sameQ(f, it.d, it.n) || sameQ(f, -it.d, it.n)) return 'המונה והמכנה התחלפו';
  return 'השיפוע הוא המספר שכופל את [[x]] בשורה האחרונה';
}
export function msgB(it, v) {
  if (v === -it.b) return 'בדקו את הסימן של המספר החופשי';
  if (v === it.C) return `צריך לחלק גם את [[${it.C}]] ב-[[${it.B}]]`;
  return '[[b]] הוא המספר החופשי: האיבר בלי [[x]]';
}
export const check2 = (it, vals) => noDotNote(checkMixed([[it.n, it.d], it.b], vals, (i, v) => (i ? msgB(it, v) : msgM(it, v)), ['השיפוע', 'המספר החופשי']));
export const solved2 = (it) => `[[m = ${fracStr(it.n, it.d)}]] ו-[[b = ${it.b}]]`;
