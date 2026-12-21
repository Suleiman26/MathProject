/* "מינוס לפני שבר" (qtypes ea-4-2-b), chapter "4 — לינארית עם מכנה", unit "ביטוי במונה"; UI ./MinusFrac.jsx.
   {x + p|a} - {x + q|b} = c, a < b ≤ 12, L = lcm ≤ 24, p ≠ q ∈ ±1..6, c 1..5, x whole ≠ 0, |x| ≤ 12.
   Step 1 the smallest common denominator, step 2 × L (Slots, signs printed), step 3 open and collect (signed boxes), step 4 x.
   Kinds (bag MINUS 3 : PLUS 1); the pair's type DIV : COP : SHARE = 1 : 1 : 1; c = 1 (the last box of step 2 is then the
   number of step 1) on ~20%. The number of step 3 is never 0 (Fable): there the minus would not show.
   Typed boxes, not EqBox: the tool turns the minus by itself, and the minus is the idea (plan §1).
   His own card {x + 1|4} - {x - 2|6} = 1 is dealt once among the first 8. A forgotten minus never gives the right x (test).
   Pure logic. Tests: node --test src/topics/equations-advanced/minus-frac.test.mjs */
import { num, poly, factor } from '../new/core.js';
import { ri, nz, pick, bag, deckOf, withFixed, lcdPairs, LCD_TYPES, lcdMsg, lin, kLin, mulMsgs, slotBoxes, oneX, subMsg, sumQ, minusSplit, ONE_X_SIGNED, PRINTED } from './more-kit.js';

export const TEXT = {
  title: 'מינוס לפני שבר', head: 'פתרו את המשוואה',
  label1: '1. המכנה המשותף', line1: 'מהו המכנה המשותף הקטן ביותר?', label2: '2. כופלים',
  hint2: `${PRINTED}. כשאין מספר לפני הסוגריים, כותבים [[1]]`,
  label3: '3. פותחים ומכנסים', line3: 'פותחים סוגריים ומכנסים איברים דומים:', hint3: ONE_X_SIGNED, label4: '4. הפתרון',
  num: 'כופלים גם את המספר שבסוגריים', both: 'כל מספר שלפני הסוגריים כופל את שני האיברים שבסוגריים, ואז מכנסים',
  whole: 'הפתרון כאן הוא מספר שלם',
};
export const KINDS = ['MINUS', 'PLUS'];
export const PAIRS = lcdPairs(24);

function build({ a, b, L, type }, p, q, s, c, key) {
  const u = L / a, v = L / b, A = u + s * v, B = u * p + s * v * q, op = s < 0 ? '-' : '+';
  return {
    key, kind: s < 0 ? 'MINUS' : 'PLUS', a, b, L, type, p, q, s, c, u, v, A, B, C: c * L, x: (c * L - B) / A, sig: `${a}|${b}|${p}|${q}|${s}|${c}`,
    top: lin(p), eq: `{${lin(p)}|${a}} ${op} {${lin(q)}|${b}} = ${c}`,
    parts2: ['א', `${factor(p)} ${op} `, 'ב', factor(q)], tail2: ['= ', 'ג'],
    mult: `${kLin(u, p)} ${op} ${kLin(v, q)} = ${c * L}`,
    parts3: ['א', 'x + ', 'ב', ` = ${c * L}`], line: `${poly([A, B])} = ${c * L}`,
  };
}
export function make(r = Math.random, kind = 'COP|MINUS', key = 'm1') {
  const [type, k] = kind.split('|'), ps = PAIRS.filter((x) => x.type === type), s = k === 'MINUS' ? -1 : 1;
  for (let t = 0; t < 4000; t++) {
    const it = build(pick(r, ps), nz(r, -6, 6), nz(r, -6, 6), s, ri(r, 1, 5), key);
    if (it.p === it.q || it.B === 0 || !Number.isInteger(it.x) || it.x === 0 || Math.abs(it.x) > 12 || (it.c === 1 && r() < 0.68)) continue;
    return it;
  }
  return FIXED[0](key);
}
export const FIXED = [(key) => build({ a: 4, b: 6, L: 12, type: 'SHARE' }, 1, -2, -1, 1, key)];
export function makeDeck(r = Math.random) {
  const nt = bag(r, LCD_TYPES), nk = bag(r, KINDS, [3, 1]);
  return withFixed(r, deckOf(r, () => `${nt()}|${nk()}`, make, 'm'), FIXED);
}

/* step 1 */
export const check1 = (it, vals) => oneX(it.L, vals, (v) => lcdMsg(v, [it.a, it.b]), 'מכנה המשותף');
export const solved1 = (it) => `המכנה המשותף הוא [[${it.L}]]`;
/* step 2: א(x + p) ∓ ב(x + q) = ג */
export const line2 = (it) => `כופלים את שני האגפים ב-[[${it.L}]]:`;
export const check2 = (it, vals) => slotBoxes([it.u, it.v, it.C], vals, (vs) => mulMsgs(it, vs));
export const solved2 = (it) => `[[${it.mult}]]`;
/* step 3: אx + ב = C */
export function msgs3(it, [va, vb]) {
  const { u, v, p, q, s, A, B } = it, out = [];
  const add = (t) => { if (!out.includes(t)) out.push(t); };
  const turn = minusSplit([v, v * q]);   // the second bracket, opened with its minus
  if (va !== A) add(s < 0 && va === u + v ? turn : 'מכנסים את איברי [[x]] משני הסוגריים');
  if (vb !== B) add(s < 0 && vb === u * p + v * q ? turn : [p + s * q, u * p + s * q, p + s * v * q].includes(vb) ? TEXT.num : TEXT.both);
  return out;
}
export const check3 = (it, vals) => slotBoxes([it.A, it.B], vals, (vs) => msgs3(it, vs));
export const solved3 = (it) => `[[${it.line}]]`;
/* step 4: the value of the card's own left side */
export const leftAt = (it, x) => sumQ([[x + it.p, it.a], [it.s * (x + it.q), it.b]]);
export const check4 = (it, vals) => oneX(it.x, vals, (v) => (Number.isInteger(v) ? subMsg(v, leftAt(it, v), it.c, 'אגף שמאל של המשוואה המקורית') : TEXT.whole));
export const solved4 = (it) => `[[x = ${num(it.x)}]]`;
export function lesson(it) {
  const end = `אחרי הפתיחה והכינוס: [[${it.line}]], ולכן ${solved4(it)}`;
  return it.kind === 'MINUS' ? `המינוס שלפני השבר חל על כל המונה [[${lin(it.q)}]], ולכן שומרים אותו בסוגריים. ${end}` : `כופלים כל מונה ושומרים אותו בסוגריים. ${end}`;
}
