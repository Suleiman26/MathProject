/* "כופלים או מחברים?" (qtypes pr-2-3-g), tab "תרגול נוסף" of chapter "2. חוקי חזקות", group "3. חזקה של חזקה".
   Two exercises side by side with the same numbers: a power of a power (v^m)^n and a product v^m · v^n.
   The student types the exponent of each (two steps, order random). Pure logic, no React.
   Screen: ./PowSteps.jsx (via ./PowOrMul.jsx). Tests: node --test src/topics/powers-roots/pow-or-mul.test.mjs
   Kinds: pair (80%) (v^m)^n with v^m · v^n, m 2–7, n 2–5, never m = n = 2 (m·n = m+n);
   twin (20%) (v^m)^2 with v^m · v^m, m 3–7: both 2m, so "they always differ" is not a rule. */
import { ri, pw, sp, readAll, deckOf, BASE_TEXT, countLine } from './pow-typed.js';

export const BASES = ['x', 'a', 'y', 'm', 't', '2', '3', '10'];
const isNum = (v) => /^\d+$/.test(v);

function buildItems() {
  const out = [];
  for (let m = 2; m <= 7; m++) for (let n = 2; n <= 5; n++) { if (m === 2 && n === 2) continue; out.push({ twin: false, m, n }); }
  for (let m = 3; m <= 7; m++) out.push({ twin: true, m, n: 2 });
  return out;
}
export const ITEMS = buildItems();

export const powQ = (it, v) => `(${pw(v, it.m)})^${it.n}`;
export const mulQ = (it, v) => `${pw(v, it.m)} · ${pw(v, it.twin ? it.m : it.n)}`;
const powAria = (it, v) => `בסוגריים ${v} בחזקת ${it.m}, הכל בחזקת ${it.n}`;
const mulAria = (it, v) => `${v} בחזקת ${it.m} כפול ${v} בחזקת ${it.twin ? it.m : it.n}`;
export const powE = (it) => it.m * it.n;
export const mulE = (it) => it.m + (it.twin ? it.m : it.n);
const val = (v, e) => (isNum(v) && Number(v) ** e <= 10000 ? ` = ${Number(v) ** e}` : '');
export function powSolved(it, v) {
  const mid = it.n <= 3 ? Array(it.n).fill(pw(v, it.m)).join(' · ') : `${v}^{${it.m} · ${it.n}}`;
  return `${powQ(it, v)} = ${mid} = ${pw(v, powE(it))}${val(v, powE(it))}`;
}
export function mulSolved(it, v) {
  const b = it.twin ? it.m : it.n;
  return `${mulQ(it, v)} = ${v}^{${it.m} + ${b}} = ${pw(v, mulE(it))}${val(v, mulE(it))}`;
}
export function lesson(it, v) {
  const twin = it.twin ? ` כאן יצא אותו דבר, כי [[${sp(`${powQ(it, v)} = ${mulQ(it, v)}`)}]].` : '';
  return `חזקה של חזקה: כופלים את המעריכים, [[${sp(`${powQ(it, v)} = ${pw(v, powE(it))}`)}]]. כפל חזקות עם אותו בסיס: מחברים את המעריכים, [[${sp(`${mulQ(it, v)} = ${pw(v, mulE(it))}`)}]].${twin}`;
}

export const NOTE = 'כתבו בתיבה מספר שלם: המעריך.';

export function checkPow(it, v, vals) {
  const r = readAll(vals, 1, NOTE);
  if (!r.nums) return r;
  const [e] = r.nums;
  if (e === powE(it)) return { ok: true };
  const once = `[[${sp(powQ(it, v))}]] הוא [[${sp(pw(v, it.m))}]] כפול עצמו [[${it.n}]] פעמים`;
  if (e === it.m + it.n) return { msg: `כאן יש חזקה של חזקה: ${once}, ולכן כופלים את המעריכים.` };
  return { msg: `בדקו שוב: ${once}.` };
}
export function checkMul(it, v, vals) {
  const r = readAll(vals, 1, NOTE);
  if (!r.nums) return r;
  const [e] = r.nums;
  if (e === mulE(it)) return { ok: true };
  const b = it.twin ? it.m : it.n;
  if (e === it.m * b) return { msg: `כאן כופלים שתי חזקות עם אותו בסיס, ולכן מחברים את המעריכים: [[${sp(`${it.m} + ${b}`)}]].` };
  return { msg: `כפל חזקות עם אותו בסיס: מחברים את המעריכים, [[${sp(`${it.m} + ${b} = ?`)}]].` };
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'כופלים או מחברים?',
  intro: 'שני תרגילים דומים עם אותם מספרים. כתבו את המעריך של התוצאה בכל אחד מהם.',
  label1: 'התרגיל הראשון',
  label2: 'התרגיל השני',
};
export { countLine };

export function makeDeck(r = Math.random) {
  let lastV = null;
  const pick = (rr) => (rr() < 0.2 ? ITEMS.filter((x) => x.twin) : ITEMS.filter((x) => !x.twin));
  const next = deckOf((rr) => { const pool = pick(rr); return pool[ri(rr, 0, pool.length - 1)]; }, r, 10, (x, y) => x === y);
  return () => {
    const it = next();
    let v;
    do v = BASES[ri(r, 0, BASES.length - 1)]; while (v === lastV);
    lastV = v;
    const powFirst = r() < 0.5;
    const P = { row: [{ t: 'm', s: `${powQ(it, v)} =` }, { t: 'pow', base: v, aria: 'המעריך' }], check: (vals) => checkPow(it, v, vals), solved: powSolved(it, v) };
    const S = { row: [{ t: 'm', s: `${mulQ(it, v)} =` }, { t: 'pow', base: v, aria: 'המעריך' }], check: (vals) => checkMul(it, v, vals), solved: mulSolved(it, v) };
    const [s1, s2] = powFirst ? [P, S] : [S, P];
    return {
      key: `pm,${it.twin},${it.m},${it.n},${v},${powFirst},${r()}`,
      it, v, powFirst,
      q: powFirst ? [powQ(it, v), mulQ(it, v)] : [mulQ(it, v), powQ(it, v)],
      qAria: powFirst ? `${powAria(it, v)}, וגם ${mulAria(it, v)}` : `${mulAria(it, v)}, וגם ${powAria(it, v)}`,
      lesson: lesson(it, v),
      steps: [{ label: TEXT.label1, ...s1 }, { label: TEXT.label2, ...s2 }],
    };
  };
}
