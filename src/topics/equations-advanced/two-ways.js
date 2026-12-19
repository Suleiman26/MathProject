/* "שתי דרכים, תוצאה אחת" (qtypes ea-6-3-g), chapter "2 — פירוק לגורמים", unit "מעורב: פירוק לגורמים"; UI ./TwoWays.jsx.
   (x + p)² − (x + q)² simplified twice: step 1 way A, expand both squares (signs printed, boxes without a sign);
   step 2 way B, the difference of squares a² − b² = (a − b)(a + b) with a = x + p, b = x + q; step 3 the result.
   Kinds (bag OPP 2 : GEN 3): OPP q = −p → 4px (no number); GEN q ≠ ±p → 2(p − q)x + (p² − q²), both ≠ 0.
   p, q ∈ ±1..7, never 0, p ≠ q. Sulaiman's own card (x + 3)² − (x − 3)² is dealt once among the first 8.
   Step 3 is reachable from step 1 (collect, with the minus on every term) OR step 2 (multiply): a computation,
   never a copy (test: the numbers of step 1 or step 2 typed as the result are wrong on every card).
   Pure logic, no React. Tests: node --test src/topics/equations-advanced/two-ways.test.mjs */
import { poly, factor } from '../new/core.js';
import { nz, bag, deckOf, withFixed, plus, noStop, sqStr, sqMsg, minusAll, par } from './more-kit.js';
import { checkBoxes, readNum } from '../statistics/num-check.js';

export const TEXT = {
  title: 'שתי דרכים, תוצאה אחת', head: 'פשטו בשתי דרכים',
  label1: '1. דרך א: פותחים', label2: '2. דרך ב: מפרקים', label3: '3. התוצאה',
  hint2: 'הפרש ריבועים: [[a^2 - b^2 = (a - b)(a + b)]]',
};
const sg = (v) => (v < 0 ? '-' : '+');

function build(p, q, key) {
  const kind = q === -p ? 'OPP' : 'GEN';
  const X = 2 * (p - q), C = p * p - q * q;
  return {
    key, kind, p, q, X, C, sig: `${p}|${q}`,
    expr: `${sqStr(p)} - ${sqStr(q)}`,
    // step 1: two lines, each "(x ± n)^2 =" + "x^2 ± ▢x + ▢"
    lines1: [[sqStr(p), p, 'א', 'ב'], [sqStr(q), q, 'ג', 'ד']].map(([lead, r, l1, l2]) => ({ lead: `${lead} =`, parts: [`x^2 ${sg(r)} `, l1, 'x + ', l2] })),
    ans1: [2 * Math.abs(p), p * p, 2 * Math.abs(q), q * q],
    // step 2: the two brackets subtracted / added
    lines2: [
      { lead: `${factor(p)} - ${factor(q)} =`, parts: ['א'] },
      { lead: `${factor(p)} + ${factor(q)} =`, parts: p + q === 0 ? ['2x'] : ['2x + ', 'ב'] },
    ],
    ans2: p + q === 0 ? [p - q] : [p - q, p + q],
    // step 3
    lead3: `${sqStr(p)} - ${sqStr(q)} =`, parts3: kind === 'OPP' ? ['א', 'x'] : ['א', 'x + ', 'ב'],
    ans3: kind === 'OPP' ? [X] : [X, C],
    result: poly([X, C]),
  };
}
export function make(r = Math.random, kind = 'GEN', key = 'w1') {
  const p = nz(r, -7, 7);
  if (kind === 'OPP') return build(p, -p, key);
  return build(p, nz(r, -7, 7, [p, -p]), key);
}
export const FIXED = [(key) => build(3, -3, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, ['OPP', 'GEN'], [2, 3]), make, 'w'), FIXED); }

/* step 1 */
const NAMES1 = ['תיבה א', 'תיבה ב', 'תיבה ג', 'תיבה ד'];
export const rows1 = () => ['א', 'ב', 'ג', 'ד'].map((name) => ({ name }));
export const msg1 = (it, i, v) => sqMsg(i < 2 ? it.p : it.q, i % 2 === 0 ? 'mid' : 'const', v);
export const check1 = (it, vals) => noStop(checkBoxes(it.ans1, plus(vals), (i, v) => msg1(it, i, v), NAMES1));
export const solved1 = (it) => [it.p, it.q].map((r) => `[[${sqStr(r)} = ${poly([1, 2 * r, r * r])}]]`);

/* step 2 */
export const rows2 = (it) => (it.ans2.length === 2 ? [{ name: 'א' }, { name: 'ב' }] : [{ name: 'א' }]);
export function msg2(it, i, v) {
  const { p, q } = it;
  if (i === 0) {
    if (v === p + q) return minusAll([1, q]);
    if (v === q - p) return 'מחסרים בסדר הזה: הסוגריים הראשונים פחות השניים';
    return 'פתחו את הסוגריים: [[x]] מתבטל ונשאר מספר';
  }
  if (v === p - q) return 'כאן מחברים את שני הסוגריים';
  return 'פתחו את הסוגריים וכנסו';
}
export const check2 = (it, vals) => noStop(checkBoxes(it.ans2, plus(vals), (i, v) => msg2(it, i, v), it.ans2.length === 2 ? ['תיבה א', 'תיבה ב'] : ['תיבה א']));
export const solved2 = (it) => `[[${it.expr} = ${par(it.p - it.q)}(${poly([2, it.p + it.q])})]]`;

/* step 3: ONE message for the row typed (the plan's order). A pattern counts only when EVERY box shows it and is
   wrong (p − q = 2(p + q) happens, e.g. p = −3, q = 1: then the second box decides; p − q = 1 makes way B's second
   number the right constant: then "המספר נכון", Fable 2026-12-19). */
export function msg3(it, a, b) {
  const { p, q, X, C, kind } = it;
  const gen = kind === 'GEN';
  const okA = a === X, okB = !gen || b === C;
  const shows = (pa, pb) => !okA && a === pa && (!gen || (!okB && b === pb));
  if (shows(2 * (p + q), p * p + q * q)) return minusAll([1, 2 * q, q * q]); // minus only on x²
  if (shows(p - q, p + q)) return 'כפלו את שני הגורמים מדרך ב';                  // way B's two numbers as they are
  if (okA) return 'המקדם של [[x]] נכון. בדקו את המספר';
  if (gen && okB) return 'המספר נכון. בדקו את המקדם של [[x]]';
  return 'שתי הדרכים צריכות לתת אותה תוצאה';
}
export function check3(it, vals) {
  const names = it.kind === 'GEN' ? ['מקדם של [[x]]', 'מספר'] : ['מקדם של [[x]]'];
  const res = checkBoxes(it.ans3, plus(vals), () => '', names);
  if (!res.ok) return noStop(res);
  if (res.ok.every(Boolean)) return res;
  const [a, b] = plus(vals).map(readNum);
  return { ok: res.ok, msgs: [msg3(it, a, b)] };
}
export const solved3 = (it) => `[[${it.expr} = ${it.result}]]`;
export function lesson(it) {
  const { p, q, X, C } = it;
  const f2 = poly([2, p + q]);
  const prod = p + q === 0 ? `${par(p - q)} * 2x` : `${par(p - q)}(${f2})`;
  return `בשתי הדרכים התוצאה היא [[${it.result}]], וכאן הפירוק קצר יותר: [[${prod} = ${poly([X, C])}]]`; // Hebrew between the pieces: [[A]] [[= B]] would flow right-to-left
}
