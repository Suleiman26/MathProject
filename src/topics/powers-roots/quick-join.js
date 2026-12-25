/* "חשבון מהיר הפוך" (qtypes pr-2-4-a), tab "תרגול נוסף" of chapter "2. חוקי חזקות", group "4. חזקה של מכפלה".
   a^n · b^n with the same exponent, easy only after joining: (a·b)^n, where a·b is 10, 20, 50, 100 or 1000.
   Step 1: type a·b in (□)^n; step 2: type the value (up to 9 digits; commas and spaces are ignored).
   Pure logic, no React. Screen: ./PowSteps.jsx (via ./QuickJoin.jsx).
   Tests: node --test src/topics/powers-roots/quick-join.test.mjs */
import { ri, sp, readAll, deckOf, BASE_TEXT, countLine } from './pow-typed.js';

export const PAIRS = [[2, 5], [5, 2], [4, 5], [5, 4], [2, 25], [25, 2], [4, 25], [25, 4], [2, 50], [50, 2], [5, 20], [20, 5],
  [8, 125], [125, 8], [40, 25], [25, 40]];

function buildItems() {
  const out = [];
  for (const [a, b] of PAIRS) for (let n = 2; n <= 6; n++) {
    const c = a * b;
    const v = BigInt(c) ** BigInt(n);
    if (v > 100000000n || a ** n < 8 || b ** n < 8 || v < 1000n) continue;
    out.push({ a, b, n, c, v });
  }
  return out;
}
export const ITEMS = buildItems();

/** 1234567 → "1,234,567" */
export const fmt = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/** '' | BigInt | NaN — commas and spaces ignored, up to 10 digits */
export function readBig(s) {
  const t = String(s == null ? '' : s).replace(/[,\s ]/g, '').trim();
  if (!t) return '';
  return /^\d{1,10}$/.test(t) ? BigInt(t) : NaN;
}
const isTen = (v) => /^10*$/.test(String(v));
const zeros = (v) => String(v).length - 1;

export const question = (it) => `${it.a}^${it.n} · ${it.b}^${it.n}`;
export const qAria = (it) => `${it.a} בחזקת ${it.n} כפול ${it.b} בחזקת ${it.n}`;
export const joinSolved = (it) => `${question(it)} = (${it.a} · ${it.b})^${it.n} = ${it.c}^${it.n}`;
export const valueSolved = (it) => `${it.c}^${it.n} = ${fmt(it.v)}`;
export const lesson = (it) => `כשהמעריכים שווים, אפשר לכפול קודם את הבסיסים: [[${sp(`${question(it)} = (${it.a} · ${it.b})^${it.n}`)}]], ואת [[${sp(`${it.c}^${it.n}`)}]] קל לחשב בראש.`;

export const NOTE1 = 'כתבו בתיבה מספר שלם: הבסיס של החזקה המאוחדת.';
export const NOTE2 = 'כתבו בתיבה מספר שלם, בלי נקודה.';

export function checkJoin(it, vals) {
  const r = readAll(vals, 1, NOTE1);
  if (!r.nums) return r;
  const [c] = r.nums;
  if (c === it.c) return { ok: true };
  if (c === it.a + it.b) return { msg: `את הבסיסים כופלים, לא מחברים: [[${sp(`${it.a} · ${it.b}`)}]]` };
  return { msg: `אותו מעריך [[${it.n}]]: כופלים את הבסיסים, [[${sp(`${it.a} · ${it.b} = ?`)}]]` };
}
export function checkValue(it, vals) {
  const x = readBig(vals[0]);
  if (x === '') return { empty: true };
  if (Number.isNaN(x)) return { note: NOTE2 };
  if (x === it.v) return { ok: true };
  const rep = `[[${sp(`${it.c}^${it.n}`)}]] הוא [[${sp(Array(it.n).fill(it.c).join(' · '))}]]`;
  if (x === BigInt(it.c * it.n)) return { msg: `${rep}, לא [[${sp(`${it.c} · ${it.n}`)}]]` };
  if (isTen(it.c) && isTen(x)) return { msg: `ספרו את האפסים: ב-[[${it.c}]] יש ${zeros(it.c) === 1 ? 'אפס אחד' : `${zeros(it.c)} אפסים`}, וב-[[${sp(Array(it.n).fill(it.c).join(' · '))}]] יש [[${it.n}]] פעמים ${zeros(it.c) === 1 ? 'אפס אחד' : `${zeros(it.c)} אפסים`}: ${zeros(it.v)} אפסים.` };
  return { msg: `בדקו שוב: ${rep}` };
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'חשבון מהיר הפוך',
  intro: 'בלי מחשבון: לשתי החזקות אותו מעריך, אז מאחדים אותן לחזקה אחת ומחשבים.',
  label1: 'מאחדים לחזקה אחת',
  label2: 'מחשבים',
};
export { countLine };

export function makeDeck(r = Math.random) {
  const next = deckOf((rr) => ITEMS[ri(rr, 0, ITEMS.length - 1)], r, 10, (x, y) => x === y);
  return () => {
    const it = next();
    return {
      key: `qj,${it.a},${it.b},${it.n},${r()}`,
      it,
      q: question(it),
      qAria: qAria(it),
      lesson: lesson(it),
      steps: [
        {
          label: TEXT.label1,
          ask: 'לשתי החזקות אותו מעריך. כתבו את המכפלה כחזקה אחת:',
          row: [{ t: 'm', s: '(' }, { t: 'in', aria: 'הבסיס של החזקה האחת', wide: true }, { t: 'm', s: `)^${it.n}`, cls: 'pq2-close' }],
          check: (vals) => checkJoin(it, vals),
          solved: joinSolved(it),
        },
        {
          label: TEXT.label2,
          row: [{ t: 'm', s: `${it.c}^${it.n} =` }, { t: 'in', aria: 'התוצאה', max: 13, cls: 'pq2-long' }],
          check: (vals) => checkValue(it, vals),
          solved: valueSolved(it),
        },
      ],
    };
  };
}
