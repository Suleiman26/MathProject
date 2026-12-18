/* "כפל עם מקדמים" (qtypes pr-3-1-a), tab "תרגול נוסף" of chapter "3. פרמטרי", group "א. כפל פשוט".
   a·v^m · b·v^n = (a·b)·v^(m+n): the student types the coefficient and the exponent. Pure logic, no React.
   Screen: ./PowSteps.jsx (via ./CoefMul.jsx). Tests: node --test src/topics/powers-roots/coef-mul.test.mjs
   Numbers: a, b 2–9 (never a = b = 2: a + b = a · b there); m, n 1–7 (never m = n = 2: m + n = m · n; never both 1). */
import { ri, pw, sp, readAll, deckOf, BASE_TEXT, countLine } from './pow-typed.js';

export const LETTERS = ['x', 'y', 'a', 'b', 'm', 'n', 't'];

function buildItems() {
  const out = [];
  for (let a = 2; a <= 9; a++) for (let b = 2; b <= 9; b++) for (let m = 1; m <= 7; m++) for (let n = 1; n <= 7; n++) {
    if (a === 2 && b === 2) continue;
    if (m === 2 && n === 2) continue;
    if (m === 1 && n === 1) continue;
    out.push({ a, b, m, n, c: a * b, e: m + n });
  }
  return out;
}
export const ITEMS = buildItems();

export const question = (it, v) => `${it.a}${pw(v, it.m)} · ${it.b}${pw(v, it.n)}`;
const say = (v, e) => (e === 1 ? v : `${v} בחזקת ${e}`);
export const aria = (it, v) => `${it.a}${say(v, it.m)} כפול ${it.b}${say(v, it.n)}`;
export const solvedLine = (it, v) => `${question(it, v)} = ${it.a} · ${it.b} · ${pw(v, it.m)} · ${pw(v, it.n)} = ${it.c}${pw(v, it.e)}`;
export const lesson = (it) => `כופלים את המקדמים ומחברים את המעריכים: [[${sp(`${it.a} · ${it.b} = ${it.c}`)}]], [[${sp(`${it.m} + ${it.n} = ${it.e}`)}]]`;

export const NOTE = 'כתבו בכל תיבה מספר שלם: המקדם והמעריך.';

/** { empty } | { note } | { ok } | { msg } — the coefficient is judged first */
export function check(it, v, vals) {
  const r = readAll(vals, 2, NOTE);
  if (!r.nums) return r;
  const [c, e] = r.nums;
  if (c === it.c && e === it.e) return { ok: true };
  const { a, b, m, n } = it;
  const ab = `[[${sp(`${a} · ${b}`)}]]`;
  if (c !== it.c) {
    if (c === a + b) return { msg: `את המקדמים כופלים, לא מחברים: ${ab}.` };
    if (c === a || c === b) return { msg: `שני המקדמים נכפלים זה בזה: ${ab}.` };
    return { msg: `בדקו את המקדם: כופלים את שני המקדמים, ${ab}.` };
  }
  // first: with m or n = 1, m · n = m + n − 1, so the "forgot the ^1" slip would be read as "multiplied"
  if ((m === 1 || n === 1) && e === m + n - 1) return { msg: `המקדם נכון. ל-[[${v}]] בלי מעריך יש מעריך [[1]]: [[${sp(`${v} = ${v}^1`)}]]` };
  if (e === m * n) return { msg: 'המקדם נכון. בכפל חזקות עם אותו בסיס מחברים את המעריכים, לא כופלים.' };
  return { msg: `המקדם נכון. בדקו את המעריך: [[${sp(`${pw(v, m)} · ${pw(v, n)} = ${v}^{?}`)}]]` };
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'כפל עם מקדמים',
  intro: 'כפלו את שני החד-איברים. כתבו את המקדם ואת המעריך של התוצאה.',
  label: 'פשטו את המכפלה',
};
export { countLine };

export function makeDeck(r = Math.random) {
  let lastV = null;
  const next = deckOf((rr) => ITEMS[ri(rr, 0, ITEMS.length - 1)], r, 10, (x, y) => x === y);
  return () => {
    const it = next();
    let v;
    do v = LETTERS[ri(r, 0, LETTERS.length - 1)]; while (v === lastV);
    lastV = v;
    return {
      key: `cm,${it.a},${it.b},${it.m},${it.n},${v},${r()}`,
      it, v,
      q: question(it, v),
      qAria: aria(it, v),
      lesson: lesson(it),
      steps: [{
        label: TEXT.label,
        row: [{ t: 'in', aria: 'המקדם', ph: 'מקדם', coef: true }, { t: 'pow', base: v, aria: 'המעריך' }],
        check: (vals) => check(it, v, vals),
        solved: solvedLine(it, v),
      }],
    };
  };
}
