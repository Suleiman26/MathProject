/* "כפל או חיבור?" (qtypes pr-3-1-b), tab "תרגול נוסף" of chapter "3. פרמטרי" (unit "א. כפל פשוט").
   Four equalities with addition, with multiplication and with two different letters; each one is
   marked נכון / לא נכון. Pure logic, no React. Tests: node --test src/topics/powers-roots/mul-or-add.test.mjs
   Math inside Hebrew is [[…]] (drawn by M, src/topics/new/rich.jsx): "^n" a raised exponent ("^{12}" when
   longer than one digit), "·" a dot. No minus anywhere.

   The kinds (v, w = the card's two letters; n ≠ m, both 2–6):
     true   S2  v^n + v^n = 2v^n        MS  v^n · v^m = v^{n+m}      MD  v^n · w^n = (vw)^n
     false  SX  v^n + v^n = v^{2n}      MM  v^n · v^m = v^{n·m}      M2  v^n · v^n = 2v^n
            DX  v^n · w^n = (vw)^{2n}   MX  v^n · w^m = (vw)^{n+m}   AD  v^n + v^m = v^{n+m}
   A card: 1–3 true (bag 1, 2, 2, 3), four different kinds, at least one "+" and one "·".
   Measured look rules (test): "+", "(", "starts with 2", "one letter times itself" are each true 46–62% (chance 50%). */

export const PAIRS = [['x', 'y'], ['a', 'b'], ['m', 'n'], ['p', 'q']];
export const TRUE_KINDS = ['S2', 'MS', 'MD'];
export const FALSE_KINDS = ['SX', 'MM', 'M2', 'DX', 'MX', 'AD'];
export const ADD_KINDS = new Set(['S2', 'SX', 'AD']);
// M2 twice: "a right side that starts with 2" is then as often true (S2) as false (M2)
const FALSE_BAG = ['SX', 'MM', 'M2', 'M2', 'DX', 'MX', 'AD'];
const NB = ' ';

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const ex = (e) => (String(e).length > 1 ? `{${e}}` : String(e));
const pw = (b, e) => `${b}^${ex(e)}`;
const sp = (s) => s.replace(/ /g, NB); // math never breaks inside

function shuffle(r, a) {
  const x = a.slice();
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}

/** one statement of a kind: { kind, truth, add, left, right, fix } (fix = the right writing, or null) */
export function statement(kind, v, w, n, m) {
  const P = (b, e) => pw(b, e);
  switch (kind) {
    case 'S2': return { kind, truth: true, add: true, left: `${P(v, n)} + ${P(v, n)}`, right: `2${P(v, n)}`, n, m: n };
    case 'MS': return { kind, truth: true, add: false, left: `${P(v, n)} · ${P(v, m)}`, right: P(v, n + m), n, m };
    case 'MD': return { kind, truth: true, add: false, left: `${P(v, n)} · ${P(w, n)}`, right: `(${v}${w})^${ex(n)}`, n, m: n };
    case 'SX': return { kind, truth: false, add: true, left: `${P(v, n)} + ${P(v, n)}`, right: P(v, 2 * n), fix: `2${P(v, n)}`, n, m: n };
    case 'MM': return { kind, truth: false, add: false, left: `${P(v, n)} · ${P(v, m)}`, right: P(v, n * m), fix: P(v, n + m), n, m };
    case 'M2': return { kind, truth: false, add: false, left: `${P(v, n)} · ${P(v, n)}`, right: `2${P(v, n)}`, fix: P(v, 2 * n), n, m: n };
    case 'DX': return { kind, truth: false, add: false, left: `${P(v, n)} · ${P(w, n)}`, right: `(${v}${w})^${ex(2 * n)}`, fix: `(${v}${w})^${ex(n)}`, n, m: n };
    case 'MX': return { kind, truth: false, add: false, left: `${P(v, n)} · ${P(w, m)}`, right: `(${v}${w})^${ex(n + m)}`, fix: null, n, m };
    case 'AD': return { kind, truth: false, add: true, left: `${P(v, n)} + ${P(v, m)}`, right: P(v, n + m), fix: null, n, m };
    default: throw new Error(kind);
  }
}
export const shownMath = (st) => `${st.left} = ${st.right}`;

/** after a right mark on a false statement: what is right to write */
export function fixLine(st, v, w) {
  if (st.truth) return null;
  if (st.kind === 'MX') return `[[${sp(st.left)}]] נשאר כך: אין כאן חזקה אחת של [[${v}${w}]]`;
  if (st.kind === 'AD') return `[[${sp(st.left)}]] נשאר כך: אלה לא איברים דומים`;
  return `נכון לכתוב: [[${sp(`${st.left} = ${st.fix}`)}]]`;
}

/** the message of a wrong mark (counted), with this statement's numbers */
export function wrongText(st, v, w) {
  const { n, m } = st;
  const L = sp(st.left);
  switch (st.kind) {
    case 'S2': return `זה נכון: [[${sp(`${pw(v, n)} + ${pw(v, n)}`)}]] הם שני איברים דומים, ולכן יוצא [[${sp(`2${pw(v, n)}`)}]].`;
    case 'MS': return `זה נכון: בכפל חזקות עם אותו בסיס מחברים את המעריכים, [[${sp(`${n} + ${m} = ${n + m}`)}]].`;
    case 'MD': return `זה נכון: המעריכים שווים, ולכן כופלים את הבסיסים ומשאירים את המעריך: [[${sp(`${L} = (${v}${w})^${ex(n)}`)}]].`;
    case 'SX': return `זה לא נכון: בחיבור לא מחברים מעריכים. מחברים איברים דומים: [[${sp(`${L} = 2${pw(v, n)}`)}]].`;
    case 'MM': return `זה לא נכון: בכפל חזקות עם אותו בסיס מחברים את המעריכים ולא כופלים אותם: [[${sp(`${L} = ${pw(v, n + m)}`)}]].`;
    case 'M2': return `זה לא נכון: [[${sp(`2${pw(v, n)}`)}]] הוא [[${sp(`${pw(v, n)} + ${pw(v, n)}`)}]], חיבור. בכפל מחברים את המעריכים: [[${sp(`${L} = ${pw(v, 2 * n)}`)}]].`;
    case 'DX': return `זה לא נכון: כשכופלים בסיסים שונים עם אותו מעריך, המעריך לא מתחבר: [[${sp(`${L} = (${v}${w})^${ex(n)}`)}]].`;
    case 'MX': return `זה לא נכון: המעריכים שונים, ולכן אין כאן חזקה אחת של [[${v}${w}]]. התוצאה נשארת [[${L}]].`;
    case 'AD': return `זה לא נכון: [[${pw(v, n)}]] ו-[[${pw(v, m)}]] אינם איברים דומים, ואת הסכום אי אפשר לכתוב כחזקה אחת.`;
    default: return '';
  }
}

/** the closing line, with the card's first letter */
export function lesson(v) {
  return `בחיבור מחברים רק איברים דומים, והמעריך לא משתנה: [[${sp(`${pw(v, 3)} + ${pw(v, 3)} = 2${pw(v, 3)}`)}]]. בכפל עם אותו בסיס מחברים את המעריכים: [[${sp(`${pw(v, 3)} · ${pw(v, 3)} = ${pw(v, 6)}`)}]].`;
}

/** one card: { key, v, w, rows: [statement × 4] } */
export function makeCard(r = Math.random, pair = PAIRS[0]) {
  const [v, w] = pair;
  for (;;) {
    const t = [1, 2, 2, 3][ri(r, 0, 3)];
    const kinds = shuffle(r, [...shuffle(r, TRUE_KINDS).slice(0, t), ...[...new Set(shuffle(r, FALSE_BAG))].slice(0, 4 - t)]);
    if (!kinds.some((k) => ADD_KINDS.has(k)) || kinds.every((k) => ADD_KINDS.has(k))) continue;
    const rows = kinds.map((k) => {
      const n = ri(r, 2, 6);
      let m = ri(r, 2, 6);
      while (m === n) m = ri(r, 2, 6);
      return statement(k, v, w, n, m);
    });
    return { key: rows.map(shownMath).join('|'), v, w, rows };
  }
}

/** a deck: never the same letters twice in a row, never the same card twice within 10 */
export function makeDeck(r = Math.random) {
  let last = -1;
  const seen = [];
  return () => {
    let i;
    do i = ri(r, 0, PAIRS.length - 1); while (i === last);
    last = i;
    let c;
    do c = makeCard(r, PAIRS[i]); while (seen.includes(c.key));
    seen.push(c.key);
    if (seen.length > 10) seen.shift();
    return c;
  };
}

export const TEXT = {
  title: 'כפל או חיבור?',
  intro: 'ארבעה שוויונות עם חיבור ועם כפל. לכל אחד לחצו נכון או לא נכון.',
  label: 'נכון או לא נכון?', // fixed: it is the step name in the answer stats
  yes: 'נכון',
  no: 'לא נכון',
  win: 'כל הכבוד! כל הסימונים נכונים.',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
