/* "שבר בחזקה שלילית" (qtypes pr-2-6-b), tab "תרגול נוסף" of chapter "2. חוקי חזקות", group "6. חזקה שלילית".
   A fraction to a negative exponent: flip the fraction and raise it; the student types the value (numerator box over
   denominator box, or one box when the value is whole). Kinds (weight): U proper a/b 50 · I improper a/b 30 (the value
   is then < 1, so "the result is always > 1" fails) · N (−a/b) proper 20 (n even / odd 50/50).
   a, b 1–9 coprime (b ≥ 2), n 1–3, a^n and b^n ≤ 1000. Answers judged by exact value (equal fractions accepted, the
   minus in either box). Pure logic, no React. Screen: ./PowSteps.jsx (via ./FracNeg.jsx).
   Tests: node --test src/topics/powers-roots/frac-neg.test.mjs */
import { ri, sp, readAll, deckOf, weighted, BASE_TEXT, countLine } from './pow-typed.js';

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const KINDS = [['U', 50], ['I', 30], ['N', 20]];

function buildItems() {
  const out = [];
  for (let a = 1; a <= 9; a++) for (let b = 2; b <= 9; b++) for (let n = 1; n <= 3; n++) {
    if (a === b || gcd(a, b) !== 1 || a ** n > 1000 || b ** n > 1000) continue;
    const s = n % 2 ? -1 : 1;
    if (a < b) {
      out.push({ kind: 'U', a, b, n, num: b ** n, den: a ** n });
      out.push({ kind: 'N', a, b, n, num: s * b ** n, den: a ** n });
    } else out.push({ kind: 'I', a, b, n, num: b ** n, den: a ** n });
  }
  return out;
}
export const ITEMS = buildItems();
export const whole = (it) => it.den === 1;

const neg = (it) => it.kind === 'N';
const fr = (x, y) => (y === 1 ? `${x}` : `{${x}|${y}}`);
export const question = (it) => `(${neg(it) ? '-' : ''}{${it.a}|${it.b}})^{-${it.n}}`;
const flipped = (it) => (it.a === 1 ? `${neg(it) ? `(-${it.b})` : it.b}` : `(${neg(it) ? '-' : ''}{${it.b}|${it.a}})`);
const flippedPow = (it) => (it.n === 1 ? (it.a === 1 ? `${neg(it) ? -it.b : it.b}` : `${neg(it) ? '-' : ''}{${it.b}|${it.a}}`) : `${flipped(it)}^${it.n}`);
const valueText = (it) => `${it.num < 0 ? '-' : ''}${fr(Math.abs(it.num), it.den)}`;
export function solvedLine(it) {
  const { a, b, n } = it;
  const parts = [question(it), flippedPow(it)];
  if (n > 1 && a > 1) parts.push(`{${neg(it) ? `(-${b})` : b}^${n}|${a}^${n}}`);
  const v = valueText(it);
  if (parts[parts.length - 1] !== v) parts.push(v);
  return parts.join(' = ');
}
export function aria(it) {
  return `בסוגריים ${neg(it) ? 'מינוס ' : ''}${it.a} חלקי ${it.b}, בחזקת מינוס ${it.n}`;
}
export const lesson = (it) => `מעריך שלילי הופך את השבר: [[${sp(`${question(it)} = ${flippedPow(it)}`)}]]. ${neg(it) ? 'הסימן נקבע רק לפי המינוס שבסוגריים והמעריך.' : 'המינוס במעריך לא הופך את התוצאה לשלילית.'}`;

export const NOTE_F = 'כתבו מספר שלם במונה ובמכנה (המינוס, אם יש, במונה).';
export const NOTE_W = 'כתבו בתיבה מספר שלם (עם הסימן, אם צריך).';

const rep = (x, n) => `[[${sp(`${x}^${n}`)}]] הוא [[${sp(Array(n).fill(x).join(' · '))}]], לא [[${sp(`${x} · ${n}`)}]]`;
/** is x/y equal to p/q (exact)? */
const same = (x, y, p, q) => x * q === p * y;

/** { empty } | { note } | { ok } | { msg } */
export function check(it, vals) {
  const { a, b, n } = it;
  let x, y;
  // always numerator / denominator boxes (one box told the student "the answer is whole"); a number with an empty
  // denominator is read as a whole number, so 8 and 8/1 are both right on a whole card
  const v = vals || [];
  const filled = (i) => String(v[i] == null ? '' : v[i]).trim() !== '';
  const r = readAll(filled(0) && !filled(1) ? [v[0], '1'] : v, 2, NOTE_F); if (!r.nums) return r; [x, y] = r.nums;
  if (y === 0) return { note: 'במכנה אי אפשר לכתוב 0.' };
  if (same(x, y, it.num, it.den)) return { ok: true };
  // with exponent −1 the flipped fraction IS the answer: say the rule without numbers
  const flip = n === 1 ? 'המונה יורד למכנה, והמכנה עולה למונה' : `[[${sp(`${question(it)} = ${flippedPow(it)}`)}]]`;
  const ax = Math.abs(x), ay = Math.abs(y), sx = Math.sign(x) * Math.sign(y);
  const A = a ** n, B = b ** n;
  const signNote = () => (neg(it) ? (n % 2 ? 'ובמעריך אי-זוגי המינוס שבסוגריים נשאר.' : 'ובמעריך זוגי המינוס שבסוגריים נעלם.') : 'והמינוס במעריך לא הופך את המספר לשלילי.');
  if (same(ax, ay, A, B)) return { msg: `מעריך שלילי הופך את השבר: ${flip}${n === 1 ? '.' : ''}${sx * Math.sign(it.num) < 0 ? ` ${signNote()}` : ''}` };
  if (same(ax, ay, B, A)) {
    if (!neg(it)) return { msg: `המינוס במעריך לא הופך את המספר לשלילי, הוא רק הופך את השבר: ${flip}${n === 1 ? '.' : ''}` };
    return { msg: n % 2 ? `מעריך אי-זוגי: המינוס שבתוך הסוגריים נשאר, ${flip}${n === 1 ? '.' : ''}` : `מעריך זוגי: מינוס כפול מינוס הוא פלוס, ${flip}${n === 1 ? '.' : ''}` };
  }
  // flipped but not raised (2/3 → 3/2): the most common slip. Before the "multiplied" test, which compared by ratio
  // and so read (b·n)/(a·n) = b/a as "b · n"
  if (n > 1 && same(ax, ay, b, a)) return { msg: `הפכתם את השבר, ועכשיו מעלים בחזקה: ${flip}${n === 1 ? '.' : ''}` };
  const bn = ax === b * n && (ay === a * n || ay === A), an = a > 1 && ax === B && ay === a * n;
  if (n > 1 && (bn || an)) return { msg: rep(bn ? b : a, n) };
  if (n > 1 && a > 1 && (same(ax, ay, B, a) || same(ax, ay, b, A))) return { msg: `גם המונה וגם המכנה מקבלים את המעריך: ${flip}${n === 1 ? '.' : ''}` };
  return { msg: `הופכים את השבר ומעלים בחזקה: ${flip}${n === 1 ? '.' : ''}` };
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'שבר בחזקה שלילית',
  intro: 'שבר בחזקה שלילית: הופכים את השבר ומעלים בחזקה. כתבו את התוצאה.',
  label: 'חשבו את התוצאה',
};
export { countLine };

export function makeDeck(r = Math.random) {
  const by = {};
  for (const it of ITEMS) {
    const key = it.kind === 'N' ? `N${it.n % 2}` : it.kind;
    (by[key] = by[key] || []).push(it);
  }
  const next = deckOf((rr) => {
    const kind = weighted(rr, KINDS);
    const pool = by[kind === 'N' ? `N${rr() < 0.5 ? 0 : 1}` : kind];
    return pool[ri(rr, 0, pool.length - 1)];
  }, r, 10, (x, y) => x === y);
  return () => {
    const it = next();
    const row = [{ t: 'm', s: `${question(it)} =` }, { t: 'frac', aria: ['המונה', 'המכנה'], max: 5 }];
    return {
      key: `fn,${it.kind},${it.a},${it.b},${it.n},${r()}`,
      it,
      q: question(it),
      qAria: aria(it),
      lesson: lesson(it),
      steps: [{ label: TEXT.label, row, check: (vals) => check(it, vals), solved: solvedLine(it) }],
    };
  };
}
