/* "אותה מנה, שלוש דרכים" (qtypes pr-2-2-e), tab "תרגול נוסף" of chapter "2. חוקי חזקות", group "2. חילוק חזקות".
   Two sliders set n and m in bⁿ ÷ bᵐ (1–10), the quotient shows live; reach the target quotient with three
   different pairs. The quotient depends only on n − m.
   Pure logic, no React. Tests: node --test src/topics/powers-roots/same-quot.test.mjs
   Text convention: math inside Hebrew is [[…]] (M, src/topics/new/rich.jsx); {p|q} a fraction. */

export const EMIN = 1;
export const EMAX = 10;
export const NEED = 3;
// (base, difference): the target is base^d; d ≤ 6 so at least 4 pairs exist with exponents 1–10
export const CARDS = [
  ...[1, 2, 3, 4, 5, 6].map((d) => ({ b: 2, d })),
  ...[1, 2, 3, 4].map((d) => ({ b: 3, d })),
  ...[1, 2, 3].map((d) => ({ b: 5, d })),
  ...[1, 2, 3].map((d) => ({ b: 10, d })),
];
const IDEA = { b: 2, d: 4 };

export const big = (b, e) => BigInt(b) ** BigInt(e);
export const target = (it) => big(it.b, it.d);
export const keyOf = (n, m) => `${n}:${m}`;

/** every winning pair (n, m) of a card */
export function pairsOf(it) {
  const out = [];
  for (let n = EMIN; n <= EMAX; n++) for (let m = EMIN; m <= EMAX; m++) if (n - m === it.d) out.push([n, m]);
  return out;
}

/** the quotient bⁿ ÷ bᵐ as shown math: a whole number, or {1|…} below 1 */
export function value(b, n, m) { return n >= m ? `${big(b, n - m)}` : `{1|${big(b, m - n)}}`; }
export const lhs = (b, n, m) => `${b}^${n} ÷ ${b}^${m}`;

export const TEXT = {
  title: 'אותה מנה, שלוש דרכים',
  intro: 'הזיזו את שני המחוונים. כשהמנה שווה למטרה לחצו "בדיקה". צריך שלושה זוגות שונים.',
  label: 'מצאו שלוש דרכים',
  nLabel: 'המעריך הראשון',
  mLabel: 'המעריך השני',
  slot: (k) => `דרך ${k}`,
  check: 'בדיקה',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  dup: 'את הזוג הזה כבר מצאתם. הזיזו את המחוונים לזוג אחר.',
  win: 'כל הכבוד! מצאתם שלוש דרכים.',
};
export const question = (it) => `הגיעו למנה [[${target(it)}]] בשלוש דרכים שונות.`;

/** first visit: the idea's own card; then shuffled bags, never a card again within 6 */
export function makeDeck(rand = Math.random, { idea = false } = {}) {
  const pick = (k) => Math.floor(rand() * k) % k;
  let first = idea ? [IDEA] : [];
  let bag = [];
  const recent = [];
  const id = (c) => `${c.b}:${c.d}`;
  return () => {
    let c;
    if (first.length) c = first.shift();
    else {
      if (!bag.length) {
        bag = CARDS.slice();
        for (let i = bag.length - 1; i > 0; i--) { const j = pick(i + 1); [bag[i], bag[j]] = [bag[j], bag[i]]; }
      }
      let i = bag.findIndex((x) => !recent.includes(id(x)));
      if (i < 0) i = 0;
      c = bag.splice(i, 1)[0];
    }
    recent.push(id(c)); if (recent.length > 6) recent.shift();
    return { ...c };
  };
}

/** the sliders at (n, m); found = keys already saved; wrongBefore = counted wrong tries →
    { dup } | { ok, left } | { trap, msg } */
export function check(it, n, m, found = [], wrongBefore = 0) {
  const { b, d } = it;
  const T = target(it);
  if (n - m === d) {
    if (found.includes(keyOf(n, m))) return { dup: true };
    return { ok: true, left: NEED - found.length - 1 };
  }
  if (n === m) return { trap: 'same', msg: `[[${lhs(b, n, m)} = 1]]: מספר חלקי עצמו. המעריך הראשון צריך להיות גדול מהשני.` };
  if (n < m) return { trap: 'small', msg: `[[${lhs(b, n, m)} = ${value(b, n, m)}]], קטן מ-1. המעריך הראשון צריך להיות גדול מהשני.` };
  if (n % m === 0 && n / m === d) {
    return { trap: 'div', msg: `[[${n} ÷ ${m} = ${d}]], אבל בחילוק חזקות מחסרים את המעריכים: [[${lhs(b, n, m)} = ${b}^${n - m} = ${value(b, n, m)}]], ולא ${T}.` };
  }
  let msg = `[[${lhs(b, n, m)} = ${b}^${n - m} = ${value(b, n, m)}]], ולא ${T}.`;
  if (wrongBefore >= 1) msg += ` שימו לב: [[${T} = ${b}^${d}]].`;
  return { trap: n - m < d ? 'low' : 'high', msg };
}

const LEFT = ['', 'עוד דרך אחת.', 'עוד שתי דרכים.'];
export const okLine = (it, n, m, left) => `נמצא: [[${lhs(it.b, n, m)} = ${target(it)}]]. ${LEFT[left] || ''}`.trim();

/** the closing line: the three differences, then the rule */
export function lesson(it, pairs) {
  const diffs = pairs.map(([n, m]) => `[[${n} − ${m} = ${it.d}]]`).join(', ');
  return `בכל הזוגות ההפרש בין המעריכים הוא ${it.d}: ${diffs}. המנה תלויה רק בהפרש: [[${it.b}^{n} ÷ ${it.b}^{m} = ${it.b}^{n − m}]].`;
}

/* the screen (./PairHunt.jsx): sliders x = n, y = m; the readout in two pieces (they may wrap apart on a phone) */
export const SL = {
  x: { name: 'n', label: TEXT.nLabel, min: EMIN, max: EMAX, start: 1 },
  y: { name: 'm', label: TEXT.mLabel, min: EMIN, max: EMAX, start: 1 },
};
export const readout = (it, n, m) => [lhs(it.b, n, m), `= ${value(it.b, n, m)}`];
export const slotMath = (it, n, m) => lhs(it.b, n, m);
export const slotSub = (it, n, m) => `${n} − ${m} = ${n - m}`;
