/* "אפס בתוך תרגיל" (qtypes pr-2-5-g), tab "תרגול נוסף" of chapter "2. חוקי חזקות", group "5. חזקה אפס".
   An arithmetic exercise with one zero power among other powers, solved piece by piece (board #198, Sulaiman):
   first every power on its own (4² = 16, (−4)⁰ = 1), then the product if there is one, and last the sum or difference
   (16 − 1 = 15). Who sees it at once can switch to one box for the result (card.alt; the choice stays for the next cards).
   Kinds (equal weights): S a^0 + a^1 + a^2 (or reversed) · M b^n · c^0 − k · A k + c^0 · b^n · P (x + y)^0 · m ·
   N (−a)^0 + a^2 (or a^2 ± (−a)^0). Steps: S, N, P two; M, A three (the product before the sum).
   Each item keeps the value, and the value a student gets reading the zero power as 0 (zero) or as
   its base (base): both always differ from the answer, so each mistake gets its own hint. No hint states a result.
   Pure logic, no React. Screen: ./PowSteps.jsx (via ./ZeroInside.jsx). Tests: node --test src/topics/powers-roots/zero-inside.test.mjs */
import { ri, sp, readInt, readAll, deckOf, BASE_TEXT, countLine } from './pow-typed.js';

export const KINDS = ['S', 'M', 'A', 'P', 'N'];

/** one power of the exercise: b^n as shown (b a string: "4", "(-4)", "(5 + 3)"), its number and its value */
const power = (b, num, n) => ({ s: `${b}^${n}`, b, num, n, val: num ** n });

function buildItems() {
  const out = [];
  for (let a = 2; a <= 9; a++) for (const rev of [false, true]) {
    const pows = [0, 1, 2].map((n) => power(`${a}`, a, n));
    if (rev) pows.reverse();
    const mid = pows.map((p) => p.val).join(' + ');
    out.push({ kind: 'S', zb: `${a}`, pows, q: pows.map((p) => p.s).join(' + '), mid, last: mid, val: 1 + a + a * a, zero: a + a * a, base: 2 * a + a * a });
  }
  for (let b = 2; b <= 5; b++) for (let n = 2; n <= 4; n++) {
    const bn = b ** n;
    if (bn > 125) continue;
    for (let c = 2; c <= 9; c++) for (let k = 1; k <= 9; k++) {
      if (c === b) continue;
      const B = power(`${b}`, b, n), Z = power(`${c}`, c, 0);
      out.push({ kind: 'M', zb: `${c}`, k, bn, pows: [B, Z], q: `${B.s} · ${Z.s} - ${k}`, mid: `${bn} · 1 - ${k}`, mul: `${bn} · 1`, last: `${bn} - ${k}`, val: bn - k, zero: -k, base: bn * c - k });
      out.push({ kind: 'A', zb: `${c}`, k, bn, pows: [Z, B], q: `${k} + ${Z.s} · ${B.s}`, mid: `${k} + 1 · ${bn}`, mul: `1 · ${bn}`, last: `${k} + ${bn}`, val: k + bn, zero: k, base: k + c * bn });
    }
  }
  for (let x = 2; x <= 9; x++) for (let y = 2; y <= 9; y++) for (let m = 2; m <= 12; m++) {
    const Z = power(`(${x} + ${y})`, x + y, 0);
    out.push({ kind: 'P', zb: Z.b, k: m, pows: [Z], q: `${Z.s} · ${m}`, mid: `1 · ${m}`, last: `1 · ${m}`, val: m, zero: 0, base: (x + y) * m });
  }
  for (let a = 2; a <= 9; a++) {
    const Z = power(`(-${a})`, -a, 0), S = power(`${a}`, a, 2), sq = a * a;
    const z = { kind: 'N', zb: Z.b };
    out.push({ ...z, pows: [Z, S], q: `${Z.s} + ${S.s}`, mid: `1 + ${sq}`, last: `1 + ${sq}`, val: 1 + sq, zero: sq, base: -a + sq, neg1: sq - 1 });
    out.push({ ...z, pows: [S, Z], q: `${S.s} + ${Z.s}`, mid: `${sq} + 1`, last: `${sq} + 1`, val: 1 + sq, zero: sq, base: -a + sq, neg1: sq - 1 });
    out.push({ ...z, pows: [S, Z], minus: true, q: `${S.s} - ${Z.s}`, mid: `${sq} - 1`, last: `${sq} - 1`, val: sq - 1, zero: sq, base: sq + a, neg1: sq + 1 });
  }
  return out;
}
export const ITEMS = buildItems();

/** the whole chain, every line of it: "2^3 · 7^0 - 5 = 8 · 1 - 5 = 8 - 5 = 3" */
export const solvedLine = (it) => [it.q, it.mid, ...(it.last !== it.mid ? [it.last] : []), it.val].join(' = ');
export const aria = (it) => it.q.replace(/\^(\d)/g, ' בחזקת $1').replace(/·/g, 'כפול').replace(/ - /g, ' פחות ').replace(/\(-/g, '(מינוס ');
export const lesson = (it) => `כל מספר (חוץ מ-0) בחזקת 0 שווה 1, גם בתוך תרגיל ארוך: [[${sp(`${it.zb}^0 = 1`)}]], לא 0 ולא [[${it.zb}]]`;

export const NOTE = 'כתבו בתיבה מספר שלם (עם הסימן, אם צריך).';
export const NOTE_ALL = 'כתבו מספר בכל אחת מהתיבות, ואז בדקו.';

const m = (s) => `[[${sp(s)}]]`;

/* why b^0 is what it is, without saying the result: a number divided by itself */
const selfDiv = (b) => `חשבו על חילוק: ${m(`${b}^0 = ${b}^2 ÷ ${b}^2`)}, מספר חלקי עצמו. כמה זה?`;
/** the hint on one power: x = what the student wrote for it */
export function powHint(p, x) {
  if (p.n === 0) {
    if (x === 0) return `${m(p.s)} הוא לא 0. ${selfDiv(p.b)}`;
    if (x === p.num) return `${m(`${p.b}^1 = ${p.num}`)}, אבל כאן המעריך הוא 0. ${selfDiv(p.b)}`;
    if (p.num < 0 && x < 0) return `גם כשהבסיס שלילי, ${m(p.s)} לא שלילי. ${selfDiv(p.b)}`;
    return `בדקו את ${m(p.s)}: ${selfDiv(p.b)}`;
  }
  if (p.n === 1) return `בדקו את ${m(p.s)}: המעריך 1 אומר שהמספר ${m(p.b)} מופיע פעם אחת בלבד.`;
  const mul = Array(p.n).fill(p.b).join(' · ');
  if (x === p.num * p.n) return `${m(p.s)} הוא ${m(mul)}, ולא ${m(`${p.b} · ${p.n}`)}`;
  return `בדקו את ${m(p.s)}: כתבו אותו ככפל וחשבו, ${m(mul)}`;
}

/** step "every power on its own" */
export function checkPows(it, vals) {
  const got = it.pows.map((_, i) => readInt(vals[i]));
  if (got.every((x) => x === '')) return { empty: true };
  if (got.some((x) => x === '')) return { note: NOTE_ALL };
  if (got.some((x) => Number.isNaN(x))) return { note: NOTE };
  const bad = it.pows.map((p, i) => (p.val === got[i] ? -1 : i)).filter((i) => i >= 0);
  if (!bad.length) return { ok: true };
  return { bad, msg: powHint(it.pows[bad[0]], got[bad[0]]) };
}

const LATER = { M: 'החיסור יבוא בשלב הבא.', A: 'החיבור יבוא בשלב הבא.' };
/** step "the product first" (kinds M, A) */
export function checkMul(it, vals) {
  const r = readAll(vals, 1, NOTE);
  if (!r.nums) return r;
  const [x] = r.nums;
  if (x === it.bn) return { ok: true };
  if (x === 0) return { msg: `כופלים כאן ב-1, לא ב-0: ${m(it.mul)}` };
  if (x === it.val) return { msg: `כאן כותבים רק את תוצאת הכפל ${m(it.mul)}. ${LATER[it.kind]}` };
  if (it.kind === 'A' && x === (it.k + 1) * it.bn) return { msg: `כפל קודם לחיבור: חשבו קודם את ${m(it.mul)}` };
  if (x === it.bn + 1) return { msg: `כאן כופלים ב-1, לא מחברים 1: ${m(it.mul)}` };
  return { msg: `חשבו רק את הכפל: ${m(it.mul)}` };
}

/** the last step: one sum, difference or (kind P) product of plain numbers */
export function checkLast(it, vals) {
  const r = readAll(vals, 1, NOTE);
  if (!r.nums) return r;
  const [x] = r.nums;
  if (x === it.val) return { ok: true };
  if (it.kind === 'P') return { msg: x === it.val + 1 ? `כאן כופלים ב-1, לא מחברים 1: ${m(it.last)}` : `מה קורה למספר כשכופלים אותו ב-1? חשבו: ${m(it.last)}` };
  if (it.kind === 'M' || it.minus) {
    const [a, b] = it.last.split(' - ').map(Number);
    if (x === a + b) return { msg: `שימו לב לסימן: כאן מחסרים, לא מחברים. ${m(it.last)}` };
    if (x === b - a) return { msg: a < b ? `מתחילים מ-${a} ומורידים ${b}: עוברים את ה-0. מה הסימן של התוצאה?` : `מתחילים מ-${a} ומורידים ${b}. מה הסימן של התוצאה?` };
    return { msg: `חשבו שוב את החיסור: ${m(it.last)}` };
  }
  if (it.kind === 'S' && x === it.zero) return { msg: `חברו את כל שלושת המספרים, גם את ה-1: ${m(it.last)}` };
  return { msg: `חשבו שוב את החיבור: ${m(it.last)}` };
}

/** the result at once (card.alt) */
export function check(it, vals) {
  const r = readAll(vals, 1, NOTE);
  if (!r.nums) return r;
  const [x] = r.nums;
  if (x === it.val) return { ok: true };
  const z = it.pows.find((p) => p.n === 0);
  if (x === it.zero) return { msg: powHint(z, 0) };
  if (x === it.base) return { msg: powHint(z, z.num) };
  // kind N's own trap: (−3)⁰ read as −1
  if (it.neg1 !== undefined && x === it.neg1) return { msg: powHint(z, -1) };
  return { msg: 'עוד לא. חשבו קודם כל חזקה לבד, ואחר כך לפי סדר הפעולות. אפשר גם לעבור לפתרון שלב שלב.' };
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'אפס בתוך תרגיל',
  intro: 'תרגיל שבו אחת החזקות היא חזקה אפס. חשבו שלב שלב, לפי סדר הפעולות.',
  pows: 'חשבו כל חזקה לבד',
  pow1: 'חשבו את החזקה',
  mul: 'קודם הכפל',
  sum: 'ולסיום, החיבור',
  diff: 'ולסיום, החיסור',
  prod: 'ולסיום, הכפל',
  label: 'כתבו את התוצאה',
  altOn: 'יודעים כבר? כתבו ישר את התוצאה',
  altOff: 'לפתור שלב שלב',
};
export { countLine };

const box = (aria) => ({ t: 'in', aria, wide: true, max: 5 });
const sayPow = (p) => aria({ q: p.s });
/** the steps of an item, piece by piece */
export function stepsOf(it) {
  const steps = [{
    label: it.pows.length > 1 ? TEXT.pows : TEXT.pow1,
    rows: it.pows.map((p) => [{ t: 'm', s: `${p.s} =` }, box(sayPow(p))]),
    check: (vals) => checkPows(it, vals),
    solved: it.pows.map((p) => `${p.s} = ${p.val}`),
  }];
  if (it.mul) {
    // the rest of the exercise stays in the row, so the student sees what waits: "8 · 1 − 5 = □ − 5"
    const row = it.kind === 'M'
      ? [{ t: 'm', s: `${it.mid} =` }, box('תוצאת הכפל'), { t: 'm', s: `- ${it.k}` }]
      : [{ t: 'm', s: `${it.mid} = ${it.k} +` }, box('תוצאת הכפל')];
    steps.push({ label: TEXT.mul, row, check: (vals) => checkMul(it, vals), solved: `${it.mid} = ${it.last}` });
  }
  steps.push({
    label: it.kind === 'P' ? TEXT.prod : it.kind === 'M' || it.minus ? TEXT.diff : TEXT.sum,
    row: [{ t: 'm', s: `${it.last} =` }, box('התוצאה')],
    check: (vals) => checkLast(it, vals),
    solved: solvedLine(it),
  });
  return steps;
}

export function makeDeck(r = Math.random) {
  const by = {};
  for (const it of ITEMS) (by[it.kind] = by[it.kind] || []).push(it);
  const next = deckOf((rr) => { const pool = by[KINDS[ri(rr, 0, KINDS.length - 1)]]; return pool[ri(rr, 0, pool.length - 1)]; }, r, 10, (x, y) => x === y);
  return () => {
    const it = next();
    return {
      key: `zi,${it.q},${r()}`,
      it,
      q: it.q,
      qAria: aria(it),
      lesson: lesson(it),
      steps: stepsOf(it),
      alt: {
        on: TEXT.altOn,
        off: TEXT.altOff,
        steps: [{ label: TEXT.label, row: [{ t: 'm', s: `${it.q} =` }, box('התוצאה')], check: (vals) => check(it, vals), solved: solvedLine(it) }],
      },
    };
  };
}
