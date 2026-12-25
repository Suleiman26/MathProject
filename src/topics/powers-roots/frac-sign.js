/* "שבר וסימן מינוס" (qtypes pr-2-4-b), tab "תרגול נוסף" of chapter "2. חוקי חזקות", group "4. חזקה של מכפלה".
   A power of a fraction, and a power of a product with a negative number; the student types the value.
   Kinds (weight): F (a/b)^n 20 · FN (−a/b)^n 20 · P (−a · b)^n 30 · Q (−a)^n · b^n 30. In FN, P and Q the
   exponent is even or odd 50/50, so "a minus is always there at the end" is right on half of the signed cards.
   Fractions: a < b coprime, n 2–3, b^n ≤ 1000; the answer (numerator box over denominator box) is judged by its
   exact value (−8/27 and 8/−27 are both right; a^n/b^n is already in lowest terms). Products: a 2–5, b 2–9,
   n 2–4, |value| ≤ 9999. Pure logic, no React. Screen: ./PowSteps.jsx (via ./FracSign.jsx).
   Tests: node --test src/topics/powers-roots/frac-sign.test.mjs */
import { ri, sp, readAll, deckOf, weighted, BASE_TEXT, countLine } from './pow-typed.js';

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const KINDS = [['F', 20], ['FN', 20], ['P', 30], ['Q', 30]];

function buildItems() {
  const out = [];
  for (let a = 1; a <= 8; a++) for (let b = a + 1; b <= 10; b++) for (let n = 2; n <= 3; n++) {
    if (gcd(a, b) !== 1 || b ** n > 1000) continue;
    out.push({ kind: 'F', a, b, n, num: a ** n, den: b ** n });
    out.push({ kind: 'FN', a, b, n, num: (n % 2 ? -1 : 1) * a ** n, den: b ** n });
  }
  for (let a = 2; a <= 5; a++) for (let b = 2; b <= 9; b++) for (let n = 2; n <= 4; n++) {
    const v = (a * b) ** n;
    if (v > 9999) continue;
    for (const kind of ['P', 'Q']) out.push({ kind, a, b, n, num: (n % 2 ? -1 : 1) * v, den: 1 });
  }
  return out;
}
export const ITEMS = buildItems();
export const isFrac = (it) => it.kind === 'F' || it.kind === 'FN';

export function question(it) {
  const { a, b, n } = it;
  if (it.kind === 'F') return `({${a}|${b}})^${n}`;
  if (it.kind === 'FN') return `(-{${a}|${b}})^${n}`;
  if (it.kind === 'P') return `(-${a} · ${b})^${n}`;
  return `(-${a})^${n} · ${b}^${n}`;
}
export function aria(it) {
  const { a, b, n } = it;
  if (it.kind === 'F') return `בסוגריים ${a} חלקי ${b}, בחזקת ${n}`;
  if (it.kind === 'FN') return `בסוגריים מינוס ${a} חלקי ${b}, בחזקת ${n}`;
  if (it.kind === 'P') return `בסוגריים מינוס ${a} כפול ${b}, בחזקת ${n}`;
  return `מינוס ${a} בסוגריים בחזקת ${n}, כפול ${b} בחזקת ${n}`;
}
const fracOut = (it) => `${it.num < 0 ? '-' : ''}{${Math.abs(it.num)}|${it.den}}`;
export function solvedLine(it) {
  const { a, b, n } = it;
  const q = question(it);
  if (it.kind === 'F') return `${q} = {${a}^${n}|${b}^${n}} = ${fracOut(it)}`;
  if (it.kind === 'FN') return `${q} = {(-${a})^${n}|${b}^${n}} = ${fracOut(it)}`;
  if (it.kind === 'P') return `${q} = (-${a})^${n} · ${b}^${n} = ${(-a) ** n} · ${b ** n} = ${it.num}`;
  return `${q} = (-${a} · ${b})^${n} = (-${a * b})^${n} = ${it.num}`;
}
export const lesson = () => 'כל גורם בסוגריים מקבל את המעריך: גם המכנה, וגם המינוס. מינוס במעריך זוגי נעלם, ובמעריך אי-זוגי הוא נשאר.';

export const NOTE_F = 'כתבו מספר שלם במונה ובמכנה (המינוס, אם יש, במונה).';
export const NOTE_P = 'כתבו בתיבה מספר שלם (עם הסימן).';

function signMsg(it) {
  const { a, n } = it;
  return n % 2
    ? `מעריך אי-זוגי: המינוס נשאר, [[${sp(`(-${a})^${n} = ${(-a) ** n}`)}]]`
    : `מעריך זוגי: מינוס כפול מינוס הוא פלוס, [[${sp(`(-${a})^${n} = ${a ** n}`)}]]`;
}
const rep = (x, n) => `[[${sp(`${x}^${n}`)}]] הוא [[${sp(Array(n).fill(x).join(' · '))}]], לא [[${sp(`${x} · ${n}`)}]]`;

/** { empty } | { note } | { ok } | { msg } */
export function check(it, vals) {
  const { a, b, n } = it;
  if (isFrac(it)) {
    const r = readAll(vals, 2, NOTE_F);
    if (!r.nums) return r;
    const [x, y] = r.nums;
    if (y === 0) return { note: 'במכנה אי אפשר לכתוב 0.' };
    if (x * it.den === it.num * y) return { ok: true };
    const ax = Math.abs(x), ay = Math.abs(y);
    if (ax * it.den === Math.abs(it.num) * ay) {
      // kind F has no minus at all: the signed-card message would confirm the minus and show a −a not on the card
      if (it.kind === 'F') return { msg: `אין כאן מינוס: [[{${a}|${b}}]] חיובי, וגם החזקה שלו חיובית` };
      return { msg: signMsg(it) };
    }
    if (ax === a ** n && ay === b) return { msg: `גם המכנה מקבל את המעריך: [[${sp(`${question(it)} = {${it.kind === 'FN' ? `(-${a})` : a}^${n}|${b}^${n}}`)}]]` };
    if (ax === a * n && a * n !== a ** n) return { msg: rep(a, n) };
    if (ay === b * n && b * n !== b ** n) return { msg: rep(b, n) }; // b = n = 2: 2 · 2 = 2², no such slip
    return { msg: `המונה והמכנה מקבלים כל אחד את המעריך: [[${sp(`${question(it)} = {${it.kind === 'FN' ? `(-${a})` : a}^${n}|${b}^${n}}`)}]]` };
  }
  const r = readAll(vals, 1, NOTE_P);
  if (!r.nums) return r;
  const [x] = r.nums;
  if (x === it.num) return { ok: true };
  const ax = Math.abs(x);
  if (ax === Math.abs(it.num)) return { msg: signMsg(it) };
  if (ax === (a * b) * n) return { msg: rep(a * b, n) };
  if (it.kind === 'P') {
    if (ax === a ** n * b) return { msg: `גם [[${b}]] בתוך הסוגריים מקבל את המעריך: [[${sp(`(-${a} · ${b})^${n} = (-${a})^${n} · ${b}^${n}`)}]]` };
    if (ax === a * b ** n) return { msg: `גם [[-${a}]] בתוך הסוגריים מקבל את המעריך: [[${sp(`(-${a} · ${b})^${n} = (-${a})^${n} · ${b}^${n}`)}]]` };
    return { msg: `כל גורם בסוגריים מקבל את המעריך: [[${sp(`(-${a} · ${b})^${n} = (-${a})^${n} · ${b}^${n}`)}]]` };
  }
  return { msg: `אותו מעריך: אפשר לכפול קודם את הבסיסים, [[${sp(`${question(it)} = (-${a} · ${b})^${n}`)}]]` };
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'שבר וסימן מינוס',
  intro: 'חזקה של שבר וחזקה של מכפלה עם מספר שלילי. שימו לב לסימן, וכתבו את התוצאה.',
  label: 'חשבו את התוצאה',
};
export { countLine };

export function makeDeck(r = Math.random) {
  const by = {};
  for (const it of ITEMS) {
    const key = it.kind === 'F' ? 'F' : `${it.kind}${it.n % 2}`;
    (by[key] = by[key] || []).push(it);
  }
  const next = deckOf((rr) => {
    const kind = weighted(rr, KINDS);
    const pool = by[kind === 'F' ? 'F' : `${kind}${rr() < 0.5 ? 0 : 1}`];
    return pool[ri(rr, 0, pool.length - 1)];
  }, r, 10, (x, y) => x === y);
  return () => {
    const it = next();
    const row = isFrac(it)
      ? [{ t: 'm', s: `${question(it)} =` }, { t: 'frac', aria: ['המונה', 'המכנה'] }]
      : [{ t: 'm', s: `${question(it)} =` }, { t: 'in', aria: 'התוצאה', wide: true, max: 6 }];
    return {
      key: `fs,${it.kind},${it.a},${it.b},${it.n},${r()}`,
      it,
      q: question(it),
      qAria: aria(it),
      lesson: lesson(it),
      steps: [{ label: TEXT.label, row, check: (vals) => check(it, vals), solved: solvedLine(it) }],
    };
  };
}
