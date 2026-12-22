/* "שתי דרכים" (qtypes pr-3-7-e), tab "תרגול נוסף" of chapter "3. פרמטרי", group "ז. ביטוי מעורב" (plan-tapline.md T2 + Fable
   review). (v^a · v^b)^n ÷ v^c: two legal first steps, one answer. Step 1: which of three first steps is WRONG (the numbers in
   the exponents are left as "3 + 2", "3 · 4", so the choice never prints an answer of steps 2 and 3); the wrong one multiplies
   inside the brackets (IN) or adds n (OUT), 1 : 1, places shuffled. Steps 2 and 3: the whole way, brackets first / the outer
   exponent first, each up to its own final exponent.
   a ≠ b, 2…6, n 2…5, c 2…15, the result's exponent E 2…20. Left out: a or b = n = 2 (a + n = a · n), a + b + 2n = (a + b)n
   (the OUT line would be equal in value), and P ÷ c = P − c. His card (x^3 · x^2)^4 ÷ x^8 is dealt once among the first 8.
   Pure logic, no React. Screen: ./PowSteps.jsx (via ./TwoWays.jsx). Tests: node --test src/topics/powers-roots/two-ways.test.mjs */
import { sp, readAll, BASE_TEXT, countLine } from './pow-typed.js';
import { bag, deckOf, withFixed, pick, shuffle } from '../equations-advanced/more-kit.js';

export const LETTERS = ['x', 'y', 'm', 'a'];
export const TEXT = {
  ...BASE_TEXT,
  title: 'שתי דרכים, אותה תשובה',
  intro: 'פשטו את הביטוי בשתי דרכים שונות.',
  labels: ['1. הצעד הראשון', '2. דרך אחת', '3. דרך שנייה'],
  ask: ['איזה צעד ראשון שגוי?', 'מתחילים בתוך הסוגריים', 'מתחילים מהחזקה שמחוץ לסוגריים'],
};
export { countLine };
export const NOTE = 'כתבו בכל תיבה מספר שלם';
const RULE = {
  add: 'בכפל חזקות עם אותו בסיס מחברים את המעריכים', mul: 'בחזקה של חזקה כופלים את המעריכים', sub: 'בחילוק חזקות עם אותו בסיס מחסרים את המעריכים',
};

function buildItems() {
  const out = [];
  for (let a = 2; a <= 6; a++) for (let b = 2; b <= 6; b++) for (let n = 2; n <= 5; n++) for (let c = 2; c <= 15; c++) {
    const P = (a + b) * n, E = P - c;
    if (a === b || E < 2 || E > 20 || (n === 2 && (a === 2 || b === 2)) || a + b + 2 * n === P || P === c * E) continue;
    out.push({ a, b, n, c, S: a + b, A: a * n, B: b * n, P, E });
  }
  return out;
}
export const ITEMS = buildItems();
const P = (v, e) => `${v}^{${e}}`;
export const question = (it, v) => `(${P(v, it.a)} · ${P(v, it.b)})^${it.n} ÷ ${P(v, it.c)}`;
/** the three first steps: A, B legal; W the wrong one */
export function options(it, v, bad) {
  const { a, b, n, c } = it, d = ` ÷ ${P(v, c)}`;
  return {
    A: `(${P(v, `${a} + ${b}`)})^${n}${d}`,
    B: `${P(v, `${a} · ${n}`)} · ${P(v, `${b} · ${n}`)}${d}`,
    W: bad === 'IN' ? `(${P(v, `${a} · ${b}`)})^${n}${d}` : `${P(v, `${a} + ${n}`)} · ${P(v, `${b} + ${n}`)}${d}`,
  };
}
export const okText = (key) => `הצעד הזה נכון: ${key === 'A' ? 'בתוך הסוגריים יש כפל, ולכן מחברים את המעריכים' : 'המעריך שמחוץ לסוגריים חל על שתי החזקות, ולכן כופלים את המעריכים'}`;
export const solvedText = (bad) => (bad === 'IN' ? `הצעד השגוי כפל את המעריכים בתוך הסוגריים. ${RULE.add}` : `הצעד השגוי חיבר את המעריך שמחוץ לסוגריים. ${RULE.mul}`);

const m = (s) => `[[${sp(s)}]]`;
/** way one: x^S, x^P, x^E */
export function msgA(it, [s, p, e]) {
  const { a, b, n, c, S, P: T } = it;
  if (s !== S) return `${RULE.add}: ${m(`${a} + ${b}`)}`;
  if (p !== T) return `${RULE.mul}: ${m(`${S} · ${n}`)}`;
  return e === it.E ? '' : `${RULE.sub}: ${m(`${T} − ${c}`)}`;
}
/** way two: x^A, x^B, x^E */
export function msgB(it, [x, y, e]) {
  const { a, b, n, c, A, B, P: T } = it;
  if (x !== A && y === b) return `${RULE.mul}, וגם ${m(P(it.v, b))} עולה בחזקה`;
  if (x !== A) return `${RULE.mul}: ${m(`${a} · ${n}`)}`;
  if (y === b) return `המעריך שמחוץ לסוגריים חל גם על ${m(P(it.v, b))}`;
  if (y !== B) return `${RULE.mul}: ${m(`${b} · ${n}`)}`;
  if (e === A * B - c) return `${RULE.add}, לא כופלים אותם`;
  if (e === T) return `נשאר עוד לחלק ב-${m(P(it.v, c))}`;
  return `בכפל מחברים את המעריכים ובחילוק מחסרים: ${m(`${A} + ${B} − ${c}`)}`;
}
const checker = (want, msg, swap) => (vals) => {
  const r = readAll(vals, want.length, NOTE);
  if (!r.nums) return r;
  const { nums } = r;
  if (nums.every((x, i) => x === want[i])) return { ok: true };
  if (swap && nums[0] === want[1] && nums[1] === want[0]) return { note: swap };
  return { msg: msg(nums) };
};

export function card(key, base, v, bad, order) {
  const it = { ...base, v }, { a, b, n, c, S, A, B, P: T, E } = it, O = options(it, v, bad), d = `÷ ${P(v, c)}`;
  const pow = (aria) => ({ t: 'pow', base: v, aria });
  return {
    key, it, bad, sig: `${a},${b},${n},${c}`,
    q: question(it, v), qAria: `${v} בחזקת ${a} כפול ${v} בחזקת ${b}, בסוגריים, בחזקת ${n}, חלקי ${v} בחזקת ${c}`,
    lesson: `שתי הדרכים נותנות ${m(P(v, E))}, ולכן אפשר לבחור את הדרך הנוחה`,
    steps: [
      { label: TEXT.labels[0], ask: TEXT.ask[0], choices: order.map((k) => ({ key: k, s: O[k] })), check: (k) => (k === 'W' ? { ok: true } : { msg: okText(k) }), solved: '', solvedText: solvedText(bad) },
      {
        label: TEXT.labels[1], ask: TEXT.ask[1],
        rows: [[{ t: 'm', s: '(' }, pow('המעריך בתוך הסוגריים'), { t: 'm', s: `)^${n} ${d}` }], [{ t: 'm', s: '=' }, pow('המעריך אחרי החזקה'), { t: 'm', s: d }], [{ t: 'm', s: '=' }, pow('המעריך של התוצאה')]],
        check: checker([S, T, E], (x) => msgA(it, x)),
        solved: [`(${P(v, S)})^${n} ${d} = ${P(v, T)} ${d} = ${P(v, E)}`],
      },
      {
        label: TEXT.labels[2], ask: TEXT.ask[2],
        rows: [[pow('המעריך של החזקה הראשונה'), { t: 'm', s: '·' }, pow('המעריך של החזקה השנייה'), { t: 'm', s: d }], [{ t: 'm', s: '=' }, pow('המעריך של התוצאה')]],
        check: checker([A, B, E], (x) => msgB(it, x), `כתבו לפי הסדר: קודם את החזקה של ${m(P(v, a))}`),
        solved: [`${P(v, A)} · ${P(v, B)} ${d} = ${P(v, E)}`],
      },
    ],
  };
}
export const FIXED = [(key) => card(key, ITEMS.find((i) => i.a === 3 && i.b === 2 && i.n === 4 && i.c === 8), 'x', 'IN', ['A', 'W', 'B'])];
export function makeDeck(r = Math.random) {
  const letters = bag(r, LETTERS);
  return withFixed(r, deckOf(r, bag(r, ['IN', 'OUT']), (rr, bad, key) => card(key, pick(rr, ITEMS), letters(), bad, shuffle(rr, ['A', 'B', 'W'])), 'tw'), FIXED);
}
