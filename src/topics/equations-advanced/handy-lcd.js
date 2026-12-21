/* "המכנה הנוח" (qtypes ea-4-1-b), chapter "4 — לינארית עם מכנה", unit "שבר פשוט"; UI ./HandyLcd.jsx.
   {x|a} ± {x|b} = c, a < b ≤ 12, L = lcm ≤ 40, c 1..12, x whole 1..60 (248 cards). Step 1 which of three numbers is the
   handiest common denominator (choice), step 2 the equation × L (Slots אx ± בx = ג, signs printed), step 3 x.
   Drawn apart: the pair's type (DIV : COP : SHARE = 1 : 1 : 1) and the options (bag ALL 2 : MID 2 : TOP 1):
     ALL = L and two bigger multiples (his 24, 12, 48); MID = a smaller number that is NOT a common multiple, L, a bigger
     multiple; TOP = two such smaller numbers and L. (As the idea was written all three always work, so "take the smallest"
     won every time; the plan changed it, ASK SULAIMAN.)
   His own card {x|4} + {x|6} = 5 is dealt once among the first 8. x = L on at most ~20% of the cards (L is on the screen).
   Shortcuts (test): smallest 40%, middle 40%, largest 20%. Pure logic. Tests: node --test src/topics/equations-advanced/handy-lcd.test.mjs */
import { num, term } from '../new/core.js';
import { pick, shuffle, bag, deckOf, withFixed, lcdPairs, LCD_TYPES, notMult, sumQ, mulMsgs, slotBoxes, oneX, subMsg } from './more-kit.js';

export const TEXT = {
  title: 'המכנה הנוח', head: 'פתרו את המשוואה',
  label1: '1. המכנה המשותף', ask1: 'איזה מספר הכי נוח כמכנה משותף?', why1: 'כל כפולה משותפת מתאימה, והקטנה ביותר חוסכת חשבון',
  label2: '2. כופלים', label3: '3. הפתרון', whole: 'הפתרון כאן הוא מספר שלם',
};
export const OPTS = ['ALL', 'MID', 'TOP'];
export const PAIRS = lcdPairs(40);
/** the smaller numbers a student would guess that are NOT common multiples */
export const smallOnes = ({ a, b, L }) => [...new Set([b, a + b, 2 * a, 2 * b, 3 * a, 3 * b])].filter((v) => v < L && (v % a !== 0 || v % b !== 0));
const need = { ALL: 0, MID: 1, TOP: 2 };

function build(p, s, c, opts, key) {
  const { a, b, L } = p, x = (c * a * b) / (b + s * a), op = s < 0 ? '-' : '+';
  return {
    key, ...p, s, c, x, opts, sig: `${a}|${b}|${s}|${c}`,
    eq: `{x|${a}} ${op} {x|${b}} = ${c}`,
    parts: ['א', `x ${op} `, 'ב', 'x = ', 'ג'],
    mult: `${term(L / a, 'x')} ${op} ${term(L / b, 'x')} = ${c * L}`,
  };
}
export function make(r = Math.random, kind = 'COP|ALL', key = 'h1') {
  const [type, o] = kind.split('|');
  const ps = PAIRS.filter((p) => p.type === type && smallOnes(p).length >= need[o]);
  for (let t = 0; t < 600; t++) {
    const p = pick(r, ps), s = pick(r, [1, -1]), c = 1 + Math.floor(r() * 12), { a, b, L } = p;
    const x = (c * a * b) / (b + s * a);
    if (!Number.isInteger(x) || x > 60 || (x === L && r() < 0.72)) continue;
    const big = [2 * L, 3 * L, 4 * L].filter((v) => p.type !== 'SHARE' || v !== a * b);
    const bigs = p.type === 'SHARE' ? [a * b, pick(r, big)] : shuffle(r, big).slice(0, 2); // SHARE: "the product" is one of the options
    const opts = shuffle(r, [L, ...shuffle(r, smallOnes(p)).slice(0, need[o]), ...bigs.slice(0, 2 - need[o])]);
    return { ...build(p, s, c, opts, key), okind: o };
  }
  return { ...FIXED[0](key) };
}
export const FIXED = [(key) => ({ ...build({ a: 4, b: 6, L: 12, type: 'SHARE' }, 1, 5, [24, 12, 48], key), okind: 'ALL' })];
export function makeDeck(r = Math.random) {
  const nt = bag(r, LCD_TYPES), no = bag(r, OPTS, [2, 2, 1]);
  return withFixed(r, deckOf(r, () => `${nt()}|${no()}`, make, 'h'), FIXED);
}

/* step 1 */
export const opts1 = (it) => it.opts.map((v) => ({ key: String(v), text: `[[${v}]]` }));
export const right1 = (it) => String(it.L);
export function wrong1(it, said) {
  return notMult(Number(said), [it.a, it.b]) || `גם [[${said}]] מתחלק ב-[[${it.a}]] וב-[[${it.b}]], אבל יש כאן מספר קטן יותר שמתאים`;
}
/* step 2 */
export const line2 = (it) => `כופלים את שני האגפים ב-[[${it.L}]]:`;
export const check2 = (it, vals) => slotBoxes([it.L / it.a, it.L / it.b, it.c * it.L], vals, (vs) => mulMsgs(it, vs));
export const solved2 = (it) => `[[${it.mult}]]`;
/* step 3 */
export const leftAt = (it, v) => sumQ([[v, it.a], [it.s * v, it.b]]);
export const check3 = (it, vals) => oneX(it.x, vals, (v) => (Number.isInteger(v) ? subMsg(v, leftAt(it, v), it.c) : TEXT.whole));
export const solved3 = (it) => `[[x = ${num(it.x)}]]`;
export function lesson(it) {
  const k = it.L / it.a + (it.s * it.L) / it.b, C = it.c * it.L;
  return `כופלים ב-[[${it.L}]] ומקבלים [[${it.mult}]]${k === 1 ? '' : `, כלומר [[${term(k, 'x')} = ${C}]]`}, ולכן [[x = ${num(it.x)}]]`;
}
