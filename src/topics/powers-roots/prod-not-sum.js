/* "מכפלה כן, סכום לא" (qtypes pr-2-4-c), tab "תרגול נוסף" of chapter "2. חוקי חזקות", group "4. חזקה של מכפלה".
   Two look-alike equalities: (a · b)^n = a^n · b^n (always true) and (a + b)^n = a^n + b^n or (b − a)^n = b^n − a^n
   (never true). For each: type both sides (one step), then "נכון" / "לא נכון" (a choice step). Order random.
   Numbers: 2 ≤ a < b ≤ 9, n = 2 (75%) or 3 (25%), every value ≤ 9999. Pure logic, no React.
   Screen: ./PowSteps.jsx (via ./ProdNotSum.jsx). Tests: node --test src/topics/powers-roots/prod-not-sum.test.mjs */
import { ri, sp, readAll, deckOf, BASE_TEXT, countLine } from './pow-typed.js';

function buildItems() {
  const out = [];
  for (let a = 2; a <= 9; a++) for (let b = a + 1; b <= 9; b++) for (const n of [2, 3]) {
    if ((a * b) ** n > 9999 || (a + b) ** n > 9999) continue;
    for (const other of ['sum', 'diff']) out.push({ a, b, n, other });
  }
  return out;
}
export const ITEMS = buildItems();

/** one equality: { kind, L, R, lv, rv, op } — the strings as shown, the exact values */
export function equality(it, kind) {
  const { a, b, n } = it;
  if (kind === 'prod') return { kind, L: `(${a} · ${b})^${n}`, R: `${a}^${n} · ${b}^${n}`, lv: (a * b) ** n, rv: a ** n * b ** n, op: '·' };
  if (kind === 'sum') return { kind, L: `(${a} + ${b})^${n}`, R: `${a}^${n} + ${b}^${n}`, lv: (a + b) ** n, rv: a ** n + b ** n, op: '+' };
  return { kind, L: `(${b} - ${a})^${n}`, R: `${b}^${n} - ${a}^${n}`, lv: (b - a) ** n, rv: b ** n - a ** n, op: '-' };
}
const inner = (it, e) => (e.kind === 'prod' ? [it.a, it.b, it.a * it.b] : e.kind === 'sum' ? [it.a, it.b, it.a + it.b] : [it.b, it.a, it.b - it.a]);
export function leftSolved(it, e) { const [, , c] = inner(it, e); return `${e.L} = ${c}^${it.n} = ${e.lv}`; }
export function rightSolved(it, e) { const [x, y] = inner(it, e); return `${e.R} = ${x ** it.n} ${e.op} ${y ** it.n} = ${e.rv}`; }
export const isTrue = (e) => e.lv === e.rv;

export const NOTE = 'כתבו בכל תיבה מספר שלם: התוצאה של כל אגף.';
const VERB = { '·': 'כופלים', '+': 'מחברים', '-': 'מחסרים' };

export function checkSides(it, e, vals) {
  const r = readAll(vals, 2, NOTE);
  if (!r.nums) return r;
  const [x, y] = r.nums;
  if (x === e.lv && y === e.rv) return { ok: true };
  const [p, q, c] = inner(it, e);
  if (x !== e.lv) return { msg: `בשורה הראשונה קודם מה שבסוגריים: [[${sp(`${p} ${e.op} ${q} = ${c}`)}]], ואז [[${sp(`${c}^${it.n}`)}]]` };
  return { msg: `בשורה השנייה מחשבים כל חזקה לבד, [[${sp(`${p}^${it.n} = ${p ** it.n}`)}]] ו-[[${sp(`${q}^${it.n} = ${q ** it.n}`)}]], ואז ${VERB[e.op]}.` };
}
/** the screen reader's words for a line: (2 · 3)^2 = 2^2 · 3^2 → "סוגריים 2 כפול 3, בחזקת 2 שווה …" */
export const words = (t) => t.replace(/\(([^)]*)\)\^(\d)/g, 'סוגריים $1, בחזקת $2,').replace(/\^(\d)/g, ' בחזקת $1')
  .replace(/·/g, 'כפול').replace(/\+/g, 'ועוד').replace(/ - /g, ' פחות ').replace(/=/g, 'שווה').replace(/,\s*שווה/g, ' שווה').replace(/\s+/g, ' ').trim();
export function checkTruth(e, key) {
  if ((key === 'T') === isTrue(e)) return { ok: true };
  if (isTrue(e)) return { msg: `שני האגפים יצאו [[${e.lv}]], ולכן השוויון נכון.` };
  return { msg: `[[${e.lv}]] ו-[[${e.rv}]] הם מספרים שונים, ולכן השוויון לא נכון.` };
}
export const truthText = (e) => (isTrue(e) ? `נכון: [[${sp(`${e.lv} = ${e.rv}`)}]]` : `לא נכון: [[${sp(`${e.lv} != ${e.rv}`)}]]`);
export function lesson(it, other) {
  const p = equality(it, 'prod'), o = equality(it, other);
  const name = other === 'sum' ? 'סכום' : 'הפרש';
  return `חזקה של מכפלה: כל גורם מקבל את המעריך, [[${sp(`${p.L} = ${p.R}`)}]]. על ${name} החוק לא עובד: [[${sp(`${o.L} != ${o.R}`)}]]`;
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'מכפלה כן, סכום לא',
  intro: 'שני שוויונות דומים. בכל אחד חשבו את שני האגפים, ואז בחרו אם הוא נכון.',
  sides: (i) => `שוויון ${i}: חשבו את שני האגפים`,
  truth: (i) => `שוויון ${i}: נכון או לא נכון?`,
  yes: 'נכון',
  no: 'לא נכון',
};
export { countLine };

export function makeDeck(r = Math.random) {
  const next = deckOf((rr) => {
    const want = rr() < 0.7 ? 'sum' : 'diff', n = rr() < 0.75 ? 2 : 3;
    const pool = ITEMS.filter((x) => x.other === want && x.n === n);
    return pool[ri(rr, 0, pool.length - 1)];
  }, r, 10, (x, y) => x === y);
  return () => {
    const it = next();
    const prodFirst = r() < 0.5;
    const eqs = prodFirst ? [equality(it, 'prod'), equality(it, it.other)] : [equality(it, it.other), equality(it, 'prod')];
    const steps = [];
    eqs.forEach((e, i) => {
      steps.push({
        label: TEXT.sides(i + 1),
        rows: [
          [{ t: 'm', s: `${e.L} =` }, { t: 'in', aria: 'אגף שמאל', wide: true, max: 5 }],
          [{ t: 'm', s: `${e.R} =` }, { t: 'in', aria: 'אגף ימין', wide: true, max: 5 }],
        ],
        check: (vals) => checkSides(it, e, vals),
        solved: [leftSolved(it, e), rightSolved(it, e)],
      });
      steps.push({
        label: TEXT.truth(i + 1),
        ask: `[[${sp(`${e.L} = ${e.R}`)}]]`,
        choices: [{ key: 'T', text: TEXT.yes }, { key: 'F', text: TEXT.no }],
        check: (key) => checkTruth(e, key),
        solvedText: truthText(e),
      });
    });
    return {
      key: `ps,${it.a},${it.b},${it.n},${it.other},${prodFirst},${r()}`,
      it, prodFirst, eqs,
      q: eqs.map((e) => `${e.L} = ${e.R}`),
      qAria: eqs.map((e) => words(`${e.L} = ${e.R}`)).join(', וגם '),
      lesson: lesson(it, it.other),
      steps,
    };
  };
}
