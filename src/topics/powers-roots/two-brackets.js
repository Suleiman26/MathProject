/* "שני סוגריים" (qtypes pr-3-2-g), tab "תרגול נוסף" of chapter "3. פרמטרי", group "ב. חזקה של חזקה + כפל".
   (v^a)^b · (v^c)^d = v^(ab + cd): the student types the final exponent. Pure logic, no React.
   Screen: ./PowSteps.jsx (via ./TwoBrackets.jsx). Tests: node --test src/topics/powers-roots/two-brackets.test.mjs
   Numbers: a, c 2–6; b, d 2–4; the brackets differ; total ≤ 40; dropped when a usual mistake gives the right number. */
import { ri, pw, sp, readAll, deckOf, BASE_TEXT, countLine } from './pow-typed.js';

export const LETTERS = ['x', 'y', 'a', 'b', 'm', 'n', 't'];

/** the usual wrong exponents (named, for the messages and the tests) */
export const slips = ({ a, b, c, d }) => ({
  added: a + b + c + d,
  timesBoth: a * b * c * d,
  cross: (a + c) * (b + d),
  firstOnly: a * b + c + d,
  secondOnly: a + b + c * d,
});

function buildItems() {
  const out = [];
  for (let a = 2; a <= 6; a++) for (let b = 2; b <= 4; b++) for (let c = 2; c <= 6; c++) for (let d = 2; d <= 4; d++) {
    if (a === c && b === d) continue;
    const e = a * b + c * d;
    if (e > 40) continue;
    const it = { a, b, c, d, e };
    if (Object.values(slips(it)).includes(e)) continue;
    out.push(it);
  }
  return out;
}
export const ITEMS = buildItems();

export const question = (it, v) => `(${v}^${it.a})^${it.b} · (${v}^${it.c})^${it.d}`;
export const aria = (it, v) => `${v} בחזקת ${it.a}, הכל בחזקת ${it.b}, כפול ${v} בחזקת ${it.c}, הכל בחזקת ${it.d}`;
export const solvedLine = (it, v) => `${question(it, v)} = ${pw(v, it.a * it.b)} · ${pw(v, it.c * it.d)} = ${pw(v, it.e)}`;
export const lesson = (it) => `בתוך כל סוגריים כופלים את המעריכים, ובין הסוגריים (כפל) מחברים: [[${sp(`${it.a} · ${it.b} + ${it.c} · ${it.d} = ${it.e}`)}]].`;

export const NOTE = 'כתבו בתיבה מספר שלם: המעריך.';

export function check(it, v, vals) {
  const r = readAll(vals, 1, NOTE);
  if (!r.nums) return r;
  const [e] = r.nums;
  if (e === it.e) return { ok: true };
  const s = slips(it);
  const { a, b, c, d } = it;
  const p1 = `[[${sp(`(${v}^${a})^${b} = ${v}^{${a} · ${b}}`)}]]`;
  if (e === s.added) return { msg: `בחזקה של חזקה כופלים את המעריכים, לא מחברים: ${p1}.` };
  if (e === s.timesBoth) return { msg: 'בין הסוגריים יש כפל, ובכפל חזקות עם אותו בסיס מחברים את המעריכים, לא כופלים.' };
  if (e === s.firstOnly || e === s.secondOnly) return { msg: 'פשטו כל אחד מהסוגריים לחוד: בכל סוגריים כופלים את המעריכים. אחר כך מחברים.' };
  return { msg: `בדקו: [[${sp(`(${v}^${a})^${b} = ${v}^{?}`)}]] ו-[[${sp(`(${v}^${c})^${d} = ${v}^{?}`)}]], ואז מחברים את שני המעריכים.` };
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'שני סוגריים',
  intro: 'פשטו כל סוגריים, ואז כפלו. כתבו את המעריך של התוצאה.',
  label: 'מה המעריך?',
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
      key: `tb,${it.a},${it.b},${it.c},${it.d},${v},${r()}`,
      it, v,
      q: question(it, v),
      qAria: aria(it, v),
      lesson: lesson(it),
      steps: [{
        label: TEXT.label,
        row: [{ t: 'pow', base: v, aria: 'המעריך', wide: true }],
        check: (vals) => check(it, v, vals),
        solved: solvedLine(it, v),
      }],
    };
  };
}
