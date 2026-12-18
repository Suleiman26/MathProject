/* "איזה מעריך חסר?" (qtypes pr-2-5-h), tab "תרגול נוסף" of chapter "2. חוקי חזקות", group "5. חזקה אפס".
   An equality with one missing exponent whose result points to a zero power; the student types the exponent.
   Zero answers (50%): Z b^? · k = k · E b^n · b^? = b^n · G (b^n)^? = 1 · H b^n ÷ b^? = b^n.
   Non-zero answers (50%): D b^n ÷ b^? = 1 → n · F b^? ÷ b^n = 1 → n · T b^m · b^? ÷ b^{m+n} = 1 → n.
   Weights (KINDS) keep "always 0" at half the cards and "copy the exponent you see" (D, F) at a quarter. b 2–10, n 2–9, m 2–6, k 2–20 (k ≠ b).
   Pure logic, no React. Screen: ./PowSteps.jsx (via ./ZeroExp.jsx). Tests: node --test src/topics/powers-roots/zero-exp.test.mjs */
import { ri, sp, readAll, deckOf, weighted, BASE_TEXT, countLine } from './pow-typed.js';

const P = (b, e) => `${b}^{${e}}`;
export const ZERO = ['Z', 'E', 'G', 'H'];
export const NONZERO = ['D', 'F', 'T'];
/* weights: G and T doubled, so the look rule "result unchanged → 0, result 1 → copy the exponent you see" (right on
   Z, E, H, D, F only) stays near half */
export const KINDS = [['Z', 1], ['E', 1], ['H', 1], ['G', 2], ['D', 1.25], ['F', 1.25], ['T', 2.5]];

/** item: { kind, b, n, m, k, ans, pre, base, post, rhs } — the equality is `${pre}${base}^{?}${post} = ${rhs}` */
function make(kind, b, n, m, k) {
  const it = { kind, b, n, m, k };
  if (kind === 'Z') Object.assign(it, { ans: 0, pre: '', base: `${b}`, post: ` · ${k}`, rhs: `${k}` });
  if (kind === 'E') Object.assign(it, { ans: 0, pre: `${P(b, n)} · `, base: `${b}`, post: '', rhs: P(b, n) });
  if (kind === 'G') Object.assign(it, { ans: 0, pre: '', base: `(${P(b, n)})`, post: '', rhs: '1' });
  if (kind === 'H') Object.assign(it, { ans: 0, pre: `${P(b, n)} ÷ `, base: `${b}`, post: '', rhs: P(b, n) });
  if (kind === 'D') Object.assign(it, { ans: n, pre: `${P(b, n)} ÷ `, base: `${b}`, post: '', rhs: '1' });
  if (kind === 'F') Object.assign(it, { ans: n, pre: '', base: `${b}`, post: ` ÷ ${P(b, n)}`, rhs: '1' });
  if (kind === 'T') Object.assign(it, { ans: n, pre: `${P(b, m)} · `, base: `${b}`, post: ` ÷ ${P(b, m + n)}`, rhs: '1' });
  return it;
}
function buildItems() {
  const out = [];
  for (let b = 2; b <= 10; b++) for (let n = 2; n <= 9; n++) {
    for (const kind of ['E', 'G', 'H', 'D', 'F']) out.push(make(kind, b, n));
    for (let m = 2; m <= 6; m++) out.push(make('T', b, n, m));
  }
  for (let b = 2; b <= 10; b++) for (let k = 2; k <= 20; k++) if (k !== b) out.push(make('Z', b, 0, 0, k));
  return out;
}
export const ITEMS = buildItems();

/** the equality with the exponent e in place of "?" (e = '?' gives the shown question) */
export const filled = (it, e) => `${it.pre}${it.base}^{${e}}${it.post} = ${it.rhs}`;
export const question = (it) => filled(it, '?');

export function solvedLine(it) {
  const { b, n, m, k } = it;
  const lhs = filled(it, it.ans).split(' = ')[0];
  if (it.kind === 'Z') return `${lhs} = 1 · ${k} = ${k}`;
  if (it.kind === 'E') return `${lhs} = ${P(b, `${n} + 0`)} = ${P(b, n)}`;
  if (it.kind === 'G') return `${lhs} = ${P(b, `${n} · 0`)} = ${P(b, 0)} = 1`;
  if (it.kind === 'H') return `${lhs} = ${P(b, `${n} - 0`)} = ${P(b, n)}`;
  if (it.kind === 'D') return `${lhs} = ${P(b, `${n} - ${n}`)} = ${P(b, 0)} = 1`;
  if (it.kind === 'F') return `${lhs} = ${P(b, `${n} - ${n}`)} = ${P(b, 0)} = 1`;
  return `${lhs} = ${P(b, `${m} + ${n} - ${m + n}`)} = ${P(b, 0)} = 1`;
}
export function aria(it) {
  return question(it).replace(/\^\{\?\}/g, ' בחזקת מעריך חסר').replace(/\^\{(\d+)\}/g, ' בחזקת $1')
    .replace(/·/g, 'כפול').replace(/÷/g, 'חלקי').replace(/=/g, 'שווה');
}
export const lesson = () => 'חזקה של בסיס גדול מ-1 שווה 1 רק כשהמעריך הוא 0: [[a^0 = 1]]. ולהפך: כפל או חילוק ב-[[a^0]] לא משנה את המספר.';

export const NOTE = 'כתבו בתיבה מספר שלם: המעריך.';

/** { empty } | { note } | { ok } | { msg } */
export function check(it, vals) {
  const r = readAll(vals, 1, NOTE);
  if (!r.nums) return r;
  const [x] = r.nums;
  const { b, n, m, k } = it;
  if (x === it.ans) return { ok: true };
  if (it.ans === 0) {
    const one = x !== 1 ? '' : it.kind === 'G' ? `[[${sp(`(${P(b, n)})^1 = ${P(b, n)}`)}]], לא 1. ` : `[[${sp(`${b}^1 = ${b}`)}]], לא 1. `;
    if (it.kind === 'Z') return { msg: `${one}כדי ש-[[${sp(`${b}^{?} · ${k}`)}]] יישאר [[${k}]], [[${sp(`${b}^{?}`)}]] צריך להיות שווה 1. איזה מעריך נותן [[${sp(`${b}^{?} = 1`)}]]?` };
    if (it.kind === 'E') return { msg: `${one}בכפל מחברים מעריכים: [[${sp(`${n} + ? = ${n}`)}]]` };
    if (it.kind === 'H') return { msg: `${one}בחילוק מחסרים מעריכים: [[${sp(`${n} - ? = ${n}`)}]]` };
    return { msg: `${one}חזקה של חזקה: כופלים מעריכים, [[${sp(`(${P(b, n)})^{?} = ${P(b, `${n} · ?`)}`)}]]. היא שווה 1 רק כשהמעריך הוא 0.` };
  }
  if (x === 0) {
    const lhs0 = filled(it, 0).split(' = ')[0];
    return { msg: `[[${sp(`${b}^0 = 1`)}]], ולכן [[${sp(lhs0)}]] לא שווה 1. תוצאה 1 פירושה שהמעריך הסופי הוא 0.` };
  }
  if (it.kind === 'D') return { msg: `בחילוק מחסרים מעריכים, ו-1 הוא [[${sp(`${b}^0`)}]]: [[${sp(`${n} - ? = 0`)}]]` };
  if (it.kind === 'F') return { msg: `בחילוק מחסרים מעריכים, ו-1 הוא [[${sp(`${b}^0`)}]]: [[${sp(`? - ${n} = 0`)}]]` };
  return { msg: `מחברים בכפל ומחסרים בחילוק, ו-1 הוא [[${sp(`${b}^0`)}]]: [[${sp(`${m} + ? - ${m + n} = 0`)}]]` };
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'איזה מעריך חסר?',
  intro: 'בשוויון חסר מעריך אחד. כתבו את המעריך החסר.',
  label: 'מה המעריך החסר?',
};
export { countLine };

export function makeDeck(r = Math.random) {
  const by = {};
  for (const it of ITEMS) (by[it.kind] = by[it.kind] || []).push(it);
  const next = deckOf((rr) => {
    const pool = by[weighted(rr, KINDS)];
    return pool[ri(rr, 0, pool.length - 1)];
  }, r, 10, (x, y) => x === y);
  return () => {
    const it = next();
    const row = [];
    if (it.pre) row.push({ t: 'm', s: it.pre.trim() });
    row.push({ t: 'pow', base: it.base, aria: 'המעריך החסר' });
    row.push({ t: 'm', s: `${it.post.trim()} = ${it.rhs}`.trim() });
    return {
      key: `ze,${it.kind},${it.b},${it.n},${it.m},${it.k},${r()}`,
      it,
      q: question(it),
      qAria: aria(it),
      lesson: lesson(it),
      steps: [{ label: TEXT.label, row, check: (vals) => check(it, vals), solved: solvedLine(it) }],
    };
  };
}
