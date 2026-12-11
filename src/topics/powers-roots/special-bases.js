/* "בסיסים מיוחדים" (qtypes pr-1-2-a), tab "תרגול נוסף" of chapter "1. הבנת חזקות".
   One power with a special base (a fraction, a decimal, 10, 1 or 0); the student types its value.
   Pure logic, no React. Tests: node --test src/topics/powers-roots/special-bases.test.mjs

   All arithmetic is exact: every number is a BigInt fraction { p, q } (q > 0, reduced), never a float.
   Text convention: math inside Hebrew is [[…]] (drawn by Rich, src/topics/new/rich.jsx):
   "{a|b}" is a stacked fraction, "^n" a raised exponent, "·" a dot. Every exponent is ≥ 2
   (chapter 2 has "חזקה אפס"): never 0⁰ and never an exponent 0 or 1. */

/* ── Exact fractions ───────────────────────────────────────────────────── */
const big = (x) => BigInt(x);
const babs = (x) => (x < 0n ? -x : x);
function gcd(a, b) { a = babs(a); b = babs(b); while (b) { [a, b] = [b, a % b]; } return a; }
export function frac(p, q = 1n) {
  p = big(p); q = big(q);
  if (q === 0n) throw new Error('denominator 0');
  if (q < 0n) { p = -p; q = -q; }
  const g = gcd(p, q) || 1n;
  return { p: p / g, q: q / g };
}
export const feq = (x, y) => x.p * y.q === y.p * x.q;
const fneg = (x) => ({ p: -x.p, q: x.q });
const fmul = (x, y) => frac(x.p * y.p, x.q * y.q);
const fadd = (x, y) => frac(x.p * y.q + y.p * x.q, x.q * y.q);
export const fcmp = (x, y) => { const d = x.p * y.q - y.p * x.q; return d < 0n ? -1 : d > 0n ? 1 : 0; };
const fpow = (x, n) => { let r = frac(1); for (let i = 0; i < n; i++) r = fmul(r, x); return r; };
const ONE = frac(1);

/* ── The items ─────────────────────────────────────────────────────────── */
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = (n) => String(n).split('').map((d) => SUP[d]).join('');
const ex = (n) => (n >= 10 ? `{${n}}` : String(n));           // exponent in [[…]]
const thousands = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** decimal m/10 (one digit after the point) raised to n, written with exactly n digits after the point */
function decimalOf(m, n) {
  const digits = String(big(m) ** big(n)).padStart(n + 1, '0');
  return `${digits.slice(0, -n)}.${digits.slice(-n)}`;
}

/** One item. fam: 'F' fraction a/b, 'D' decimal m/10, 'T' ten, 'One', 'Zero'. */
export function makeItem(fam, x, n) {
  let base, baseTx, plain, s, aria, valueTx;
  if (fam === 'F') {
    const [a, b] = x;
    base = frac(a, b);
    baseTx = `{${a}|${b}}`;
    plain = `(${a}/${b})^${n}`;
    s = `(${baseTx})^${ex(n)}`;
    aria = `(${a}/${b})${sup(n)}`;
    valueTx = `{${big(a) ** big(n)}|${big(b) ** big(n)}}`;
  } else if (fam === 'D') {
    const m = x;
    base = frac(m, 10);
    baseTx = `${Math.floor(m / 10)}.${m % 10}`;
    plain = `${baseTx}^${n}`;
    s = `${baseTx}^${ex(n)}`;
    aria = `${baseTx}${sup(n)}`;
    valueTx = decimalOf(m, n);
  } else {
    const b = fam === 'T' ? 10 : fam === 'One' ? 1 : 0;
    base = frac(b);
    baseTx = String(b);
    plain = `${b}^${n}`;
    s = `${b}^${ex(n)}`;
    aria = `${b}${sup(n)}`;
    valueTx = thousands(String(big(b) ** big(n)));
  }
  const value = fpow(base, n);
  const id = `${fam}:${plain}`;
  return { id, fam, x, n, base, baseTx, plain, s, aria, value, valueTx };
}

/* The table (brief): (1/2)² is left out (1/(2·2) = (1/2)², so "×n" could not be told apart). */
const F_LIST = [
  ...[3, 4, 5, 6].map((n) => [[1, 2], n]),
  ...[2, 3, 4].map((n) => [[1, 3], n]),
  ...[[1, 4], [1, 5], [1, 10], [2, 3], [3, 4], [2, 5]].flatMap((ab) => [2, 3].map((n) => [ab, n])),
  [[3, 5], 2],
];
const D_LIST = [
  ...[2, 3, 4].map((n) => [1, n]),
  ...[2, 3, 5].flatMap((m) => [2, 3].map((n) => [m, n])),
  ...[4, 6, 7, 8, 9, 11, 12, 15].map((m) => [m, 2]),
];
const BIG_N = [10, 20, 50, 100];
export const ITEMS = {
  F: F_LIST.map(([ab, n]) => makeItem('F', ab, n)),
  D: D_LIST.map(([m, n]) => makeItem('D', m, n)),
  T: [2, 3, 4, 5, 6, 7, 8, 9].map((n) => makeItem('T', null, n)),
  One: [5, 6, 7, 8, 9, ...BIG_N].map((n) => makeItem('One', null, n)),
  Zero: [2, 3, 4, 5, 6, 7, 8, 9, ...BIG_N].map((n) => makeItem('Zero', null, n)),
};

/* ── The deck ──────────────────────────────────────────────────────────────
   Shuffled bags of 10: F×3, D×3, T×2, One×1, Zero×1. Never the same family twice in a row (also
   across bags), never the same item within 10 items. */
export const BAG = ['F', 'F', 'F', 'D', 'D', 'D', 'T', 'T', 'One', 'Zero'];
export function specialDeck(rand = Math.random) {
  const pick = (n) => Math.floor(rand() * n) % n;
  let bag = [];
  let lastFam = null;
  const recent = [];
  function newBag() {
    for (let guard = 0; guard < 500; guard++) {
      const b = BAG.slice();
      for (let i = b.length - 1; i > 0; i--) { const j = pick(i + 1); [b[i], b[j]] = [b[j], b[i]]; }
      if (b[0] !== lastFam && b.every((f, i) => i === 0 || f !== b[i - 1])) return b;
    }
    // never reached in practice; a fixed safe order
    const safe = ['F', 'D', 'T', 'F', 'D', 'One', 'F', 'D', 'T', 'Zero'];
    return safe[0] === lastFam ? ['D', 'F', 'T', 'D', 'F', 'One', 'D', 'F', 'T', 'Zero'] : safe;
  }
  return () => {
    if (!bag.length) bag = newBag();
    const fam = bag.shift();
    const free = ITEMS[fam].filter((it) => !recent.includes(it.id));
    const list = free.length ? free : ITEMS[fam];
    const it = list[pick(list.length)];
    recent.push(it.id);
    if (recent.length > 9) recent.shift();
    lastFam = fam;
    return it;
  };
}

/* ── Reading a typed value ─────────────────────────────────────────────────
   Accepts 1/8, " 1 / 8 ", (1/8), .125, 0.1250, 1,000,000, 1 000 000, a mixed number 2 1/4,
   −/– as minus, direction marks, a leading +.
   → { v: fraction } or { err: 'empty' | 'comma' | 'calc' | 'num' } */
export const NOTE = {
  comma: 'כתבו את המספר בלי פסיקים. במספר עשרוני כותבים נקודה, למשל [[0.25]].',
  calc: 'כתבו רק את התוצאה, בלי פעולות חשבון.',
  num: 'כתבו מספר אחד: מספר שלם, מספר עשרוני כמו [[0.25]] או שבר כמו [[3/4]].',
};
function unsigned(r) {
  let m;
  if (/^[1-9]\d{0,2}(,\d{3})+$/.test(r)) return frac(r.replace(/,/g, ''));
  if (/^\d{1,3}( \d{3})+$/.test(r)) return frac(r.replace(/ /g, ''));
  if ((m = /^(\d*)\.(\d+)$/.exec(r)) || (m = /^(\d+)\.?()$/.exec(r))) {
    const [, w, d] = m;
    return frac(big((w || '0') + d), 10n ** big(d.length));
  }
  if ((m = /^(\d+) ?\/ ?(\d+)$/.exec(r))) return /^0+$/.test(m[2]) ? null : frac(m[1], m[2]);
  if ((m = /^(\d+) (\d+) ?\/ ?(\d+)$/.exec(r))) return /^0+$/.test(m[3]) ? null : fadd(frac(m[1]), frac(m[2], m[3]));
  return null;
}
export function readQ(src) {
  let s = String(src == null ? '' : src)
    .replace(/[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
    .replace(/[−–—‒﹣－]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
  if (!s) return { err: 'empty' };
  let sign = 1;
  let r = s;
  let m = /^([-+]?) ?\(([^()]*)\)$/.exec(r);   // one outer pair of brackets, a sign may stand before it
  if (m) { if (m[1] === '-') sign = -1; r = m[2].trim(); }
  m = /^([-+]) ?(.*)$/.exec(r);
  if (m) { if (m[1] === '-') sign = -sign; r = m[2]; }
  const v = unsigned(r);
  if (v) return { v: sign < 0 ? fneg(v) : v };
  const tight = s.replace(/ /g, '');
  if (/^[-+]?[\d.]+\/[\d.]*$/.test(tight)) return { err: 'num' };       // a decimal inside a fraction, 1/0, a half-typed 1/
  if (/[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(tight) ||
      /^[-+(]*[\d.,]+\)*(?:[-+*/×÷:·⋅•^xX][-+(]*[\d.,]*\)*)+$/.test(tight)) return { err: 'calc' };
  if (/,/.test(s)) return { err: 'comma' };
  return { err: 'num' };
}

/* ── Checking ──────────────────────────────────────────────────────────── */
const fill = (t, it) => t.replace(/\{n\}/g, it.n >= 10 ? `{${it.n}}` : it.n).replace(/\{N\}/g, it.n)
  .replace(/\{base\}/g, it.baseTx).replace(/\{expr\}/g, it.s);
const factors = (f, n) => Array.from({ length: n }, () => f).join(' · ');

export const MSG = {
  sign: 'חזקה של מספר חיובי היא תמיד חיובית.',
  asis: 'זה הבסיס עצמו. בחזקה כופלים את הבסיס בעצמו: [[{N}]] גורמים, כל אחד [[{base}]].',
  numOnly: 'בחזקה של שבר מעלים בחזקה גם את המונה וגם את המכנה.',
  flip: 'המונה נשאר למעלה והמכנה למטה. בדקו שוב את השבר.',
  point: 'הספרות נכונות, אבל הנקודה לא במקום. כל כפל ב-[[{base}]] מוסיף ספרה אחת אחרי הנקודה.',
  zeros: '[[10^{n}]] זה 10 כפול עצמו [[{N}]] פעמים, וכל כפל ב-10 מוסיף אפס אחד. ספרו שוב את האפסים.',
  one: '[[1^{n}]] זה 1 כפול עצמו [[{N}]] פעמים. מה יוצא כשכופלים 1 ב-1?',
  zero: '[[0^{n}]] זה 0 כפול עצמו [[{N}]] פעמים. מה יוצא בכל כפל ב-0?',
  small: '[[{base}]] קטן מ-1, ולכן כשכופלים אותו בעצמו התוצאה קטנה ממנו, ולא גדולה ממנו.',
  large: '[[{base}]] גדול מ-1, ולכן החזקה שלו גדולה ממנו.',
  other: 'בדקו שוב את החישוב.',
};
export function timesMsg(it) {
  return it.n <= 3
    ? fill(`[[{expr}]] זה [[${factors('{base}', it.n)}]], ולא כפל ב-[[{N}]].`, it)
    : fill('[[{expr}]] זה [[{base}]] כפול עצמו [[{N}]] פעמים, ולא כפל ב-[[{N}]].', it);
}
/** the "×n" values of an item (what a student gets by multiplying by n instead of raising to n) */
export function timesValues(it) {
  const n = big(it.n);
  if (it.fam === 'F') { const [a, b] = it.x; return [frac(a, big(b) * n), frac(big(a) * n, b)]; }
  if (it.fam === 'D' || it.fam === 'T' || it.fam === 'One') return [fmul(it.base, frac(n))];
  return [];
}
/** the first trap a typed value fits, in the advisor's order; null if none */
export function trapOf(it, v) {
  const { fam, n } = it;
  if (fcmp(it.value, frac(0)) !== 0 && feq(v, fneg(it.value))) return 'sign';
  if (feq(v, it.base)) return 'asis';
  if (fam === 'F') {
    const [a, b] = it.x.map(big), N = big(n);
    if (feq(v, frac(a ** N, b)) || feq(v, frac(a, b ** N))) return 'numOnly';
    if (feq(v, frac(b ** N, a ** N))) return 'flip';
  }
  if (fam === 'D') {
    const mn = big(it.x) ** big(n);
    for (let j = 0; j <= 9; j++) if (j !== n && feq(v, frac(mn, 10n ** big(j)))) return 'point';
  }
  if (timesValues(it).some((t) => feq(v, t))) return 'times';
  if (fam === 'T') for (let j = 0; j <= 12; j++) if (j !== n && feq(v, frac(10n ** big(j)))) return 'zeros';
  if (fam === 'One') return 'one';
  if (fam === 'Zero') return 'zero';
  const c = fcmp(it.base, ONE);
  if (c < 0 && fcmp(v, it.base) > 0) return 'small';
  if (c > 0 && fcmp(v, it.base) < 0) return 'large';
  return 'other';
}
export const trapMsg = (it, trap) => (trap === 'times' ? timesMsg(it) : fill(MSG[trap], it));

/** One press of "בדיקה".
    → { empty } (say nothing, the page points at the box) | { format: note } (not a try)
    | { ok: true } | { ok: false, trap, msg } */
export function checkValue(it, src) {
  const r = readQ(src);
  if (r.err === 'empty') return { empty: true };
  if (r.err) return { format: NOTE[r.err] };
  if (feq(r.v, it.value)) return { ok: true };
  const trap = trapOf(it, r.v);
  return { ok: false, trap, msg: trapMsg(it, trap) };
}

/* ── After the answer ──────────────────────────────────────────────────── */
/** what follows the power in the solved line: "= ½ · ½ · ½ = ⅛" (factors for F and D when n ≤ 3) */
export function resultRest(it) {
  const mid = (it.fam === 'F' || it.fam === 'D') && it.n <= 3 ? ` = ${factors(it.baseTx, it.n)}` : '';
  return `${mid} = ${it.valueTx}`.trim();
}
/** the whole solved line as one [[…]] (tests, and anywhere the tall brackets are not needed) */
export const result = (it) => `[[${it.s} ${resultRest(it)}]]`;

/** The closing line (banner, or the end card after a shown answer). */
export function lesson(it) {
  const { fam, n } = it;
  if (fam === 'F') return `[[${it.valueTx}]] קטן מ-[[${it.baseTx}]]: כשכופלים מספר שבין 0 ל-1 בעצמו, התוצאה קטנה ממנו.`;
  if (fam === 'D') {
    if (fcmp(it.base, ONE) < 0) return `כל כפל ב-[[${it.baseTx}]] מוסיף ספרה אחת אחרי הנקודה, ולכן ב-[[${it.valueTx}]] יש [[${n}]] ספרות אחרי הנקודה.`;
    return `[[${it.baseTx}]] גדול מ-1, ולכן החזקה שלו גדולה ממנו: [[${it.valueTx}]].`;
  }
  if (fam === 'T') return `ב-[[10^${ex(n)}]] המעריך סופר את האפסים: [[${it.valueTx}]] הוא 1 ואחריו ${n} אפסים.`;
  if (fam === 'One') return '1 כפול 1 הוא תמיד 1, ולכן כל חזקה של 1 שווה 1.';
  return `כל כפל ב-0 נותן 0, ולכן [[0^${ex(n)} = 0]].`;
}

export const TEXT = {
  title: 'בסיסים מיוחדים',
  intro: 'כמה שווה החזקה? כתבו את הערך שלה.',
  label: 'מה הערך?',
  box: 'הערך',
  hint: 'שבר כותבים עם קו נטוי, למשל [[3/4]].',
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
