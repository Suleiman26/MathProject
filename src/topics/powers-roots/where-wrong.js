/* "איפה השתבש?" (qtypes pr-3-7-b), tab "תרגול נוסף" of chapter "3. פרמטרי", group "ז. ביטוי מעורב".
   The exercise and a written solution of three lines ("= …"); exactly one line has a mistake, and the lines after it
   follow correctly from it. Step 1: tap the wrong line itself; step 2: type the right result K·v^E.
   Board #205 (Sulaiman, 2026-12-25): the lines had numbers 1–4 with buttons "שורה 2 / 3 / 4" under them, and line 1 was
   the exercise. For 8t⁴ · 4t² → 12t⁶ the slip 8 · 4 = 12 is made FROM line 3 and SHOWS in line 4, so "line 3" felt right
   and was refused. Now nothing is numbered, the line is tapped, and the question says which line is meant: the one that
   does not equal the line above it. (In the code lines still count from 1 = the exercise.)
   Pure logic, no React. Screen: ./PowSteps.jsx with the lines of ./WhereWrong.jsx (Picks).
   Tests: node --test src/topics/powers-roots/where-wrong.test.mjs
     T1 (fraction)  {(c v^a)^n · d v^b | f v^g} → {c^n v^{an} · d v^b | f v^g} → {c^n d v^{an+b} | f v^g} → K v^E
     T2 (negative)  (c v^a)^n · v^{−b} · d v^g → c^n v^{an} · v^{−b} · d v^g → c^n v^{an−b} · d v^g → K v^E
   Mistakes: line 2 COEF (c not raised) / EXPADD (a+n) / COEFMUL (c·n); T1 line 3 MULEXP (exponents multiplied) /
   ADDCOEF (coefficients added), line 4 DIVEXP (exponents added) / DIVDIV (exponents
   divided) / SUBCOEF (coefficients subtracted); T2 line 3
   NEGSIGN (an+b) / NEGDROP (v^{−b} dropped), line 4 MULEXP / ADDCOEF. T1/T2 half each, the wrong line 2/3/4 a third
   each at random (never the same place three times running), the mistake even within its line. Every coefficient shown is a whole number ≥ 2, every exponent ≥ 1. */
import { ri, pw, sp, readAll, deckOf, BASE_TEXT, countLine } from './pow-typed.js';

export const LETTERS = ['x', 'y', 'a', 'b', 'm', 'n', 't'];
export const ERRS = {
  T1: { 2: ['COEF', 'EXPADD', 'COEFMUL'], 3: ['MULEXP', 'ADDCOEF'], 4: ['DIVEXP', 'DIVDIV', 'SUBCOEF'] },
  T2: { 2: ['COEF', 'EXPADD', 'COEFMUL'], 3: ['NEGSIGN', 'NEGDROP'], 4: ['MULEXP', 'ADDCOEF'] },
};

/** the shown chain (err = null: the right one) → numbers of lines 2–4, or null when something is not shown cleanly */
export function chain(it, err) {
  const { T, c, n, a, d, b, f, g } = it;
  const e = (line, kind) => !!err && err.line === line && err.kind === kind;
  const C = c ** n;
  const C2 = e(2, 'COEF') ? c : e(2, 'COEFMUL') ? c * n : C;
  const A2 = e(2, 'EXPADD') ? a + n : a * n;
  if (T === 'T1') {
    const P3 = e(3, 'ADDCOEF') ? C2 + d : C2 * d;
    const S3 = e(3, 'MULEXP') ? A2 * b : A2 + b;
    if (!e(4, 'SUBCOEF') && P3 % f) return null;
    const K4 = e(4, 'SUBCOEF') ? P3 - f : P3 / f;
    if (e(4, 'DIVDIV') && (g < 2 || S3 % g)) return null; // a student divides exponents only when it comes out whole
    const E4 = e(4, 'DIVEXP') ? S3 + g : e(4, 'DIVDIV') ? S3 / g : S3 - g;
    if (K4 < 2 || E4 < 1) return null;
    return { C2, A2, P3, S3, K4, E4 };
  }
  const A3 = e(3, 'NEGSIGN') ? A2 + b : e(3, 'NEGDROP') ? A2 : A2 - b;
  const K4 = e(4, 'ADDCOEF') ? C2 + d : C2 * d;
  const E4 = e(4, 'MULEXP') ? A3 * g : A3 + g;
  if (A3 < 1 || E4 < 1) return null;
  return { C2, A2, C3: C2, A3, K4, E4 };
}

const mono = (k, v, e) => `${k}${pw(v, e)}`;
/** the four line strings (M syntax) of a chain */
export function lines(it, ch, v) {
  const { c, n, a, d, b, f, g } = it;
  const head = `(${c}${pw(v, a)})^${n}`;
  if (it.T === 'T1') {
    const den = mono(f, v, g);
    return [
      `{${head} · ${mono(d, v, b)}|${den}}`,
      `{${mono(ch.C2, v, ch.A2)} · ${mono(d, v, b)}|${den}}`,
      `{${mono(ch.P3, v, ch.S3)}|${den}}`,
      mono(ch.K4, v, ch.E4),
    ];
  }
  const neg = `${v}^{-${b}}`;
  return [
    `${head} · ${neg} · ${mono(d, v, g)}`,
    `${mono(ch.C2, v, ch.A2)} · ${neg} · ${mono(d, v, g)}`,
    `${mono(ch.C3, v, ch.A3)} · ${mono(d, v, g)}`,
    mono(ch.K4, v, ch.E4),
  ];
}

function build() {
  const out = { T1: { 2: [], 3: [], 4: [] }, T2: { 2: [], 3: [], 4: [] } };
  for (const c of [2, 3]) for (const n of [2, 3]) for (let a = 1; a <= 3; a++) for (let d = 2; d <= 5; d++) {
    for (let b = 1; b <= 4; b++) for (const f of [2, 3, 4, 6]) for (let g = 1; g <= 6; g++) {
      const it = { T: 'T1', c, n, a, d, b, f, g };
      const ok = chain(it, null);
      if (ok && ok.E4 <= 12) for (const line of [2, 3, 4]) for (const kind of ERRS.T1[line]) {
        const w = chain(it, { line, kind });
        if (w && differs(it, ok, w, line)) out.T1[line].push({ ...it, line, kind });
      }
    }
    for (let b = 1; b <= 6; b++) for (let d = 2; d <= 5; d++) for (let g = 1; g <= 4; g++) {
      const it = { T: 'T2', c, n, a, d, b, f: 0, g };
      const ok = chain(it, null);
      if (ok && ok.E4 <= 12) for (const line of [2, 3, 4]) for (const kind of ERRS.T2[line]) {
        const w = chain(it, { line, kind });
        if (w && differs(it, ok, w, line)) out.T2[line].push({ ...it, line, kind });
      }
    }
  }
  return out;
}
/* the wrong line really differs from the right one, and the shown result is not the right result */
function differs(it, ok, w, line) {
  const L = lines(it, ok, 'x'), W = lines(it, w, 'x');
  return L[line - 1] !== W[line - 1] && L[3] !== W[3];
}
export const ITEMS = build();

export const TEXT = {
  ...BASE_TEXT,
  title: 'איפה השתבש?',
  intro: 'מתחת לתרגיל כתוב פתרון, ובאחת השורות שלו יש טעות. מצאו אותה, ואז כתבו את התוצאה הנכונה.',
  which: 'לחצו על השורה השגויה',
  askWhich: 'איזו שורה לא שווה לשורה שמעליה? את השורה הראשונה משווים לתרגיל.',
  fix: 'התוצאה הנכונה',
  askFix: 'כתבו את התוצאה הנכונה של התרגיל.',
  fine: 'אין כאן טעות',
  wrongLine: 'כאן הטעות',
  lesson: 'בתרגיל ארוך בודקים כל שורה מול השורה שלפניה: טעות אחת מקלקלת את כל מה שאחריה.',
};
export { countLine };
export const NOTE = 'כתבו בכל תיבה מספר שלם: המקדם והמעריך.';

/** a line that is NOT the wrong one was tapped: why it equals the line above it (its arithmetic, on the shown chain) */
export function fineText(it, w, k) {
  const { c, n, a, d, b, f, g } = it;
  let s;
  if (k === 2) s = `[[${sp(`${c}^${n} = ${w.C2}`)}]] ו-[[${sp(`${a} · ${n} = ${w.A2}`)}]]`;
  else if (it.T === 'T1' && k === 3) s = `[[${sp(`${w.C2} · ${d} = ${w.P3}`)}]] ו-[[${sp(`${w.A2} + ${b} = ${w.S3}`)}]]`;
  else if (it.T === 'T1') s = `[[${sp(`${w.P3} ÷ ${f} = ${w.K4}`)}]] ו-[[${sp(`${w.S3} − ${g} = ${w.E4}`)}]]`;
  else if (k === 3) s = `[[${sp(`${w.A2} − ${b} = ${w.A3}`)}]]`;
  else s = `[[${sp(`${w.C3} · ${d} = ${w.K4}`)}]] ו-[[${sp(`${w.A3} + ${g} = ${w.E4}`)}]]`;
  return `בשורה שלחצתם עליה אין טעות: היא שווה לשורה שמעליה: ${s}`;
}

/** what the mistake is (shown when step 1 closes) */
export function mistakeText(it, ok, v) {
  const { c, n, a, d, b, f, g, kind } = it;
  const C = c ** n, A = a * n;
  const m = (x) => `[[${sp(x)}]]`;
  const pre = 'זו השורה השגויה: ';
  switch (kind) {
    case 'COEF': return `${pre}גם המקדם עולה בחזקה, ${m(`${c}^${n} = ${C}`)}`;
    case 'EXPADD': return `${pre}בחזקה של חזקה כופלים את המעריכים, ${m(`${a} · ${n} = ${A}`)}`;
    case 'COEFMUL': return `${pre}${m(`${c}^${n} = ${C}`)}, ולא ${m(`${c} · ${n} = ${c * n}`)}`;
    case 'MULEXP': return it.T === 'T1'
      ? `${pre}בכפל מחברים את המעריכים, ${m(`${A} + ${b} = ${A + b}`)}`
      : `${pre}בכפל מחברים את המעריכים, ${m(`${A - b} + ${g} = ${ok.E4}`)}`;
    case 'ADDCOEF': return `${pre}את המקדמים כופלים, ${m(`${C} · ${d} = ${C * d}`)}`;
    case 'DIVEXP': return `${pre}בחילוק מחסרים את המעריכים, ${m(`${ok.S3} − ${g} = ${ok.E4}`)}`;
    case 'DIVDIV': return `${pre}בחילוק מחסרים את המעריכים ולא מחלקים אותם, ${m(`${ok.S3} − ${g} = ${ok.E4}`)}`;
    case 'SUBCOEF': return `${pre}את המקדמים מחלקים, ${m(`${ok.P3} ÷ ${f} = ${ok.K4}`)}`;
    case 'NEGSIGN': return `${pre}כופלים ב-${m(`${v}^{-${b}}`)}, ולכן מחסרים ${m(String(b))} מהמעריך: ${m(`${A} − ${b} = ${A - b}`)}`;
    default: return `${pre}${m(`${v}^{-${b}}`)} נעלם, אבל הוא חלק מהמכפלה: ${m(`${A} − ${b} = ${A - b}`)}`;
  }
}

/** step 2: the right result K v^E */
export function checkFix(it, ok, w, vals) {
  const r = readAll(vals, 2, NOTE);
  if (!r.nums) return r;
  const [k, e] = r.nums;
  if (k === ok.K4 && e === ok.E4) return { ok: true };
  if (k === w.K4 && e === w.E4) return { msg: `זו התוצאה שבפתרון, והיא יוצאת מהשורה השגויה. תקנו קודם את השורה המסומנת, והמשיכו ממנה.` };
  const { c, n, a, d, b, f, g } = it;
  if (k !== ok.K4) return { msg: `בדקו את המקדם: [[${sp(it.T === 'T1' ? `${c}^${n} · ${d} ÷ ${f}` : `${c}^${n} · ${d}`)}]]` };
  return { msg: `המקדם נכון. בדקו את המעריך: [[${sp(it.T === 'T1' ? `${a} · ${n} + ${b} − ${g}` : `${a} · ${n} − ${b} + ${g}`)}]]` };
}

/** the math as words for a screen reader */
const say = (s) => s.replace(/\{([^|{}]*)\|([^{}]*)\}/g, '$1 חלקי $2').replace(/·/g, 'כפול').replace(/\^\{?-(\d+)\}?/g, ' בחזקת מינוס $1').replace(/\^\{?(\d+)\}?/g, ' בחזקת $1');
export function makeDeck(r = Math.random) {
  const lately = []; // the places of the last two mistakes
  const pick = deckOf((rr) => {
    const T = rr() < 0.5 ? 'T1' : 'T2';
    let line;
    do line = 2 + Math.floor(rr() * 3); while (lately.length === 2 && lately.every((x) => x === line));
    const kinds = ERRS[T][line];
    const kind = kinds[Math.floor(rr() * kinds.length)];
    const list = ITEMS[T][line].filter((x) => x.kind === kind);
    return list[ri(rr, 0, list.length - 1)];
  }, r, 10);
  let lastV = null;
  return () => {
    const it = pick();
    lately.push(it.line); if (lately.length > 2) lately.shift();
    let v;
    do v = LETTERS[ri(r, 0, LETTERS.length - 1)]; while (v === lastV);
    lastV = v;
    const ok = chain(it, null);
    const w = chain(it, { line: it.line, kind: it.kind });
    const shown = lines(it, w, v);
    const right = lines(it, ok, v);
    return {
      key: `ww,${JSON.stringify(it)},${v},${r()}`,
      it, v, lines: shown, wrong: it.line,
      q: shown[0],
      qAria: `התרגיל: ${say(shown[0])}`,
      lesson: TEXT.lesson,
      steps: [
        {
          label: TEXT.which,
          ask: TEXT.askWhich,
          choices: [2, 3, 4].map((k) => ({ key: k, s: shown[k - 1], aria: say(shown[k - 1]) })),
          check: (key) => (key === it.line ? { ok: true } : { msg: fineText(it, w, key) }),
          solvedText: mistakeText(it, ok, v),
        },
        {
          label: TEXT.fix,
          ask: TEXT.askFix,
          row: [{ t: 'in', aria: 'המקדם', ph: 'מקדם', coef: true }, { t: 'pow', base: v, aria: 'המעריך' }],
          check: (vals) => checkFix(it, ok, w, vals),
          solved: right.join(' = '),
        },
      ],
    };
  };
}
