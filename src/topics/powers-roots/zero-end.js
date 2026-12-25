/* "אפס שמתגלה בסוף" (qtypes pr-3-5-g), tab "תרגול נוסף" of chapter "3. פרמטרי", group "ה. חזקה אפס".
   An expression with several laws and NO written zero; step 1: simplify to v^e (type e), step 2: the value at v = c.
   Forms: F1 (v^a)^b · v^c ÷ v^d · F2 v^a · v^b ÷ (v^c)^d · F3 {(v^a)^b · v^c | v^d} · F4 (v^a · v^b)^c ÷ v^d.
   a, b, c 2–5 (a power of a power never 2, 2: 2 · 2 = 2 + 2). e: 0 on 40% (the zero that comes out at the end),
   1 / 2 / 3 on 20% each (so "always 0" is not a rule). Value: e = 0 → c 2–12 (value 1); e ≥ 1 → c^e ≤ 125, never
   c = e = 2. Pure logic, no React. Screen: ./PowSteps.jsx (via ./ZeroEnd.jsx).
   Tests: node --test src/topics/powers-roots/zero-end.test.mjs */
import { ri, pw, sp, readAll, deckOf, weighted, BASE_TEXT, countLine } from './pow-typed.js';

export const LETTERS = ['x', 'y', 'a', 'b', 'm', 'n', 't'];
export const E_SHARE = [[0, 40], [1, 20], [2, 20], [3, 20]];
const P = (v, e) => `${v}^{${e}}`;

function buildItems() {
  const out = [];
  const R = [2, 3, 4, 5];
  for (const a of R) for (const b of R) for (const c of R) {
    if (!(a === 2 && b === 2)) for (let e = 0; e <= 3; e++) {
      const d = a * b + c - e;
      out.push({ form: 'F1', a, b, c, d, e }, { form: 'F3', a, b, c, d, e });
    }
    if ((a + b) * c <= 40) for (let e = 0; e <= 3; e++) out.push({ form: 'F4', a, b, c, d: (a + b) * c - e, e });
  }
  for (const a of R) for (const b of R) for (const c of R) for (const d of R) {
    if (c === 2 && d === 2) continue;
    const e = a + b - c * d;
    if (e >= 0 && e <= 3) out.push({ form: 'F2', a, b, c, d, e });
  }
  return out;
}
export const ITEMS = buildItems();

export function question(it, v) {
  const { a, b, c, d } = it;
  if (it.form === 'F1') return `(${P(v, a)})^${b} · ${P(v, c)} ÷ ${P(v, d)}`;
  if (it.form === 'F2') return `${P(v, a)} · ${P(v, b)} ÷ (${P(v, c)})^${d}`;
  if (it.form === 'F3') return `{(${P(v, a)})^${b} · ${P(v, c)}|${P(v, d)}}`;
  return `(${P(v, a)} · ${P(v, b)})^${c} ÷ ${P(v, d)}`;
}
const bw = (v, e) => `${v} בחזקת ${e}`;
export function aria(it, v) {
  const { a, b, c, d } = it;
  if (it.form === 'F1') return `${bw(v, a)} בסוגריים בחזקת ${b}, כפול ${bw(v, c)}, חלקי ${bw(v, d)}`;
  if (it.form === 'F2') return `${bw(v, a)} כפול ${bw(v, b)}, חלקי ${bw(v, c)} בסוגריים בחזקת ${d}`;
  if (it.form === 'F3') return `שבר: במונה ${bw(v, a)} בסוגריים בחזקת ${b}, כפול ${bw(v, c)}. במכנה ${bw(v, d)}`;
  return `${bw(v, a)} כפול ${bw(v, b)}, בסוגריים בחזקת ${c}, חלקי ${bw(v, d)}`;
}
const res = (it, v) => P(v, it.e);
export function solved1(it, v) {
  const { a, b, c, d } = it;
  const q = question(it, v);
  if (it.form === 'F1') return `${q} = ${P(v, a * b)} · ${P(v, c)} ÷ ${P(v, d)} = ${P(v, a * b + c)} ÷ ${P(v, d)} = ${res(it, v)}`;
  if (it.form === 'F2') return `${q} = ${P(v, a + b)} ÷ ${P(v, c * d)} = ${res(it, v)}`;
  if (it.form === 'F3') return `${q} = {${P(v, a * b + c)}|${P(v, d)}} = ${res(it, v)}`;
  return `${q} = (${P(v, a + b)})^${c} ÷ ${P(v, d)} = ${P(v, (a + b) * c)} ÷ ${P(v, d)} = ${res(it, v)}`;
}
export function solved2(it, v, c) {
  if (it.e === 0) return `${c}^0 = 1`;
  if (it.e === 1) return `${v} = ${c}`;
  return `${c}^${it.e} = ${c ** it.e}`;
}
export const ask2 = (v, c) => `כמה שווה הביטוי כאשר [[${sp(`${v} = ${c}`)}]]?`;
export function lesson(it, v) {
  if (it.e === 0) return `האפס לא היה כתוב בתרגיל, הוא יצא בסוף הפישוט. [[${sp(`${v}^0 = 1`)}]] לכל [[${v}]] שאינו 0, ולכן המספר שמציבים לא משנה.`;
  return `מפשטים עד הסוף לפני שמציבים: קודם הסוגריים, אחר כך הכפל ובסוף החילוק. כאן נשאר [[${sp(pw(v, it.e))}]], ולכן התוצאה תלויה ב-[[${v}]]`;
}

/** the exponents a student gets with the usual slips (each is a counted mistake with its own message) */
export function slips(it) {
  const { a, b, c, d, e } = it;
  const out = [];
  if (it.form === 'F1' || it.form === 'F3') {
    out.push([a + b + c - d, 'pp']);
    out.push([e + 2 * d, 'div']);
  } else if (it.form === 'F2') {
    out.push([a + b - (c + d), 'pp']);
    out.push([e + 2 * c * d, 'div']);
    out.push([a * b - c * d, 'mul']);
  } else {
    out.push([a + b + c - d, 'pp']);
    out.push([a + b * c - d, 'part']);
    out.push([a * c + b - d, 'part']);
    out.push([a * b * c - d, 'mul']);
    out.push([e + 2 * d, 'div']);
  }
  return out.filter(([x]) => x !== e);
}

export const NOTE1 = 'כתבו בתיבה מספר שלם: המעריך.';
export const NOTE2 = 'כתבו בתיבה מספר שלם: התוצאה.';

/** step 1: the exponent after simplifying */
export function check1(it, v, vals) {
  const r = readAll(vals, 1, NOTE1);
  if (!r.nums) return r;
  const [x] = r.nums;
  if (x === it.e) return { ok: true };
  const hit = slips(it).find(([y]) => y === x);
  const k = hit && hit[1];
  const { a, b, c, d } = it;
  if (k === 'pp') {
    const pp = it.form === 'F2' ? `(${P(v, c)})^${d} = ${P(v, c * d)}` : it.form === 'F4' ? `(${P(v, a + b)})^${c} = ${P(v, (a + b) * c)}` : `(${P(v, a)})^${b} = ${P(v, a * b)}`;
    return { msg: `בחזקה של חזקה כופלים את המעריכים, לא מחברים: [[${sp(pp)}]]` };
  }
  if (k === 'div') return { msg: 'בחילוק חזקות עם אותו בסיס מחסרים את המעריכים, לא מחברים.' };
  if (k === 'part') return { msg: `המעריך שמחוץ לסוגריים חל על כל מה שבתוכם: [[${sp(`(${P(v, a)} · ${P(v, b)})^${c} = (${P(v, a + b)})^${c}`)}]]` };
  if (k === 'mul') return { msg: 'בכפל חזקות עם אותו בסיס מחברים את המעריכים, לא כופלים.' };
  return { msg: 'פשטו לפי הסדר: קודם הסוגריים, אחר כך הכפל ובסוף החילוק. כתבו את המעריך שנשאר.' };
}

/** step 2: the value at v = c */
export function check2(it, v, c, vals, before = 0) {
  const r = readAll(vals, 1, NOTE2);
  if (!r.nums) return r;
  const [x] = r.nums;
  const e = it.e;
  const val = c ** e;
  if (x === val) return { ok: true };
  // e = 0: the value (1) only from the second wrong try; first the rule without it
  if (e === 0 && !before) return { msg: `חזקה עם מעריך 0 אינה שווה 0 ואינה שווה לבסיס. כמה זה [[${sp(`${c}^0`)}]]?` };
  if (e === 0) return { msg: `[[${sp(`${c}^0`)}]] הוא [[1]], לא [[${x}]]: כל מספר (שאינו 0) בחזקת 0 שווה 1.` };
  if (e === 1) return { msg: `[[${sp(`${v}^1 = ${v}`)}]], ולכן התוצאה היא המספר שהצבתם במקום [[${v}]]` };
  if (x === c * e) return { msg: `[[${sp(`${c}^${e}`)}]] הוא [[${sp(Array(e).fill(c).join(' · '))}]], לא [[${sp(`${c} · ${e}`)}]]` };
  if (x === e ** c) return { msg: `הבסיס הוא [[${c}]] והמעריך [[${e}]]: [[${sp(`${c}^${e}`)}]], לא [[${sp(`${e}^${c}`)}]]` };
  if (x === c + e) return { msg: `חזקה היא כפל חוזר, לא חיבור: [[${sp(`${c}^${e}`)}]] הוא [[${e}]] פעמים [[${c}]] בכפל.` };
  return { msg: `חשבו [[${sp(`${c}^${e}`)}]]: כפל של [[${e}]] פעמים [[${c}]]` };
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'אפס שמתגלה בסוף',
  intro: 'פשטו את הביטוי עד הסוף, ואחר כך הציבו את המספר וחשבו.',
  label1: 'פשטו את הביטוי',
  label2: 'הציבו וחשבו',
};
export { countLine };

export function pickC(e, r) {
  if (e === 0 || e === 1) return ri(r, 2, 12);
  if (e === 2) return ri(r, 3, 11);
  return ri(r, 2, 5);
}

export function makeDeck(r = Math.random) {
  let lastV = null;
  const byE = {};
  for (const it of ITEMS) (byE[it.e] = byE[it.e] || []).push(it);
  const next = deckOf((rr) => {
    const pool = byE[weighted(rr, E_SHARE)];
    return pool[ri(rr, 0, pool.length - 1)];
  }, r, 10, (x, y) => x === y);
  return () => {
    const it = next();
    let v;
    do v = LETTERS[ri(r, 0, LETTERS.length - 1)]; while (v === lastV);
    lastV = v;
    const c = pickC(it.e, r);
    let tries = 0; // wrong tries of step 2 on this card
    return {
      key: `ze,${it.form},${it.a},${it.b},${it.c},${it.d},${v},${c},${r()}`,
      it, v, c,
      q: question(it, v),
      qAria: aria(it, v),
      lesson: lesson(it, v),
      steps: [
        { label: TEXT.label1, row: [{ t: 'pow', base: v, aria: 'המעריך' }], check: (vals) => check1(it, v, vals), solved: solved1(it, v) },
        // e = 1: step 2 would only copy the x of the question, so the card ends after step 1
        ...(it.e === 1 ? [] : [{
          label: TEXT.label2, ask: ask2(v, c),
          row: [{ t: 'm', s: `${v}^${it.e} =` }, { t: 'in', aria: 'התוצאה', ph: 'תוצאה', wide: true }],
          check: (vals) => { const res = check2(it, v, c, vals, tries); if (res.msg) tries += 1; return res; }, solved: solved2(it, v, c),
        }]),
      ],
    };
  };
}
