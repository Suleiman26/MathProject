/* "המעריך הפנימי" (qtypes pr-3-2-b), tab "תרגול נוסף" of chapter "3. פרמטרי", group "ב. חזקה של חזקה + כפל".
   The result is known and the exponent inside the brackets is missing: solve backwards, type it in the bracket.
   Forms (weight): A (v^?)^k · v^m = v^T 40 · B v^m · (v^?)^k = v^T 30 · C (v^?)^k · (v^j)^l = v^T 30.
   k 2–5, p 2–6 (never k = p = 2: k · p = k + p), m k–9 (m ≥ k, so "T ÷ k, drop the remainder" never gives p),
   j, l 2–4 (never 2, 2). Pure logic, no React. Screen: ./PowSteps.jsx (via ./InnerExp.jsx).
   Tests: node --test src/topics/powers-roots/inner-exp.test.mjs */
import { ri, sp, readAll, deckOf, weighted, BASE_TEXT, countLine } from './pow-typed.js';

export const LETTERS = ['x', 'y', 'a', 'b', 'm', 'n', 't'];
export const FORMS = [['A', 40], ['B', 30], ['C', 30]];
const P = (v, e) => `${v}^{${e}}`;

function buildItems() {
  const out = [];
  for (let k = 2; k <= 5; k++) for (let p = 2; p <= 6; p++) {
    if (k === 2 && p === 2) continue;
    for (let m = k; m <= 9; m++) {
      out.push({ form: 'A', k, p, m, add: m, T: k * p + m });
      out.push({ form: 'B', k, p, m, add: m, T: k * p + m });
    }
    for (let j = 2; j <= 4; j++) for (let l = 2; l <= 4; l++) {
      if (j === 2 && l === 2) continue;
      out.push({ form: 'C', k, p, j, l, add: j * l, T: k * p + j * l });
    }
  }
  return out;
}
export const ITEMS = buildItems();

/** the known part that is multiplied in */
const known = (it, v) => (it.form === 'C' ? `(${P(v, it.j)})^${it.l}` : P(v, it.m));
/** the left side with exponent e inside the brackets ('?' for the question) */
export function left(it, v, e) {
  const br = `(${P(v, e)})^${it.k}`;
  return it.form === 'B' ? `${known(it, v)} · ${br}` : `${br} · ${known(it, v)}`;
}
export const question = (it, v) => `${left(it, v, '?')} = ${P(v, it.T)}`;
export function aria(it, v) {
  const br = `${v} בחזקת מעריך חסר, בסוגריים, בחזקת ${it.k}`;
  const kn = it.form === 'C' ? `${v} בחזקת ${it.j}, בסוגריים, בחזקת ${it.l}` : `${v} בחזקת ${it.m}`;
  return `${it.form === 'B' ? `${kn} כפול ${br}` : `${br} כפול ${kn}`}, שווה ${v} בחזקת ${it.T}`;
}
/** the chain for exponent e: left = v^{ke} · known = v^{ke + add} */
function chain(it, v, e) {
  const inner = P(v, it.k * e);
  const kn = it.form === 'C' ? P(v, it.add) : P(v, it.m);
  const mid = it.form === 'B' ? `${kn} · ${inner}` : `${inner} · ${kn}`;
  return `${left(it, v, e)} = ${mid} = ${P(v, it.k * e + it.add)}`;
}
export function solved(it, v) {
  const sum = it.form === 'C' ? `${it.k} · ${it.p} + ${it.j} · ${it.l} = ${it.T}` : `${it.k} · ${it.p} + ${it.m} = ${it.T}`;
  return [chain(it, v, it.p), sum];
}
export function lesson(it) {
  const kp = it.T - it.add;
  return `פותרים אחורה: מורידים את מה שהכפל הוסיף, [[${sp(`${it.T} − ${it.add} = ${kp}`)}]], ואז מחלקים במעריך שמחוץ לסוגריים, [[${sp(`${kp} ÷ ${it.k} = ${it.p}`)}]].`;
}

export const NOTE = 'כתבו בתיבה מספר שלם: המעריך שבתוך הסוגריים.';

/** { empty } | { note } | { ok } | { msg } */
export function check(it, v, vals) {
  const r = readAll(vals, 1, NOTE);
  if (!r.nums) return r;
  const [e] = r.nums;
  if (e === it.p) return { ok: true };
  const { k, T, add } = it;
  if (e === T - add) {
    return { msg: `[[${T - add}]] הוא המעריך של כל הסוגריים. בחזקה של חזקה כופלים את המעריכים, ולכן מחלקים אותו במעריך [[${k}]].` };
  }
  if (e + k + add === T) return { msg: `בחזקה של חזקה כופלים את המעריכים, לא מחברים: [[${sp(`(${P(v, '?')})^${k}`)}]] הוא [[${sp(`${v}^{${k} · ?}`)}]].` };
  return { msg: `בדקו את התשובה: [[${sp(chain(it, v, e))}]], ולא [[${sp(P(v, T))}]].` };
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'המעריך הפנימי',
  intro: 'התוצאה ידועה, וחסר המעריך שבתוך הסוגריים. פתרו אחורה וכתבו אותו.',
  label: 'מה המעריך החסר?',
};
export { countLine };

export function makeDeck(r = Math.random) {
  let lastV = null;
  const by = {};
  for (const it of ITEMS) (by[it.form] = by[it.form] || []).push(it);
  const next = deckOf((rr) => { const pool = by[weighted(rr, FORMS)]; return pool[ri(rr, 0, pool.length - 1)]; }, r, 10, (x, y) => x === y);
  return () => {
    const it = next();
    let v;
    do v = LETTERS[ri(r, 0, LETTERS.length - 1)]; while (v === lastV);
    lastV = v;
    return {
      key: `ie,${it.form},${it.k},${it.p},${it.add},${v},${r()}`,
      it, v,
      q: question(it, v),
      qAria: aria(it, v),
      lesson: lesson(it),
      steps: [{
        label: TEXT.label,
        row: [{ t: 'm', s: '(' }, { t: 'pow', base: v, aria: 'המעריך שבתוך הסוגריים' }, { t: 'm', s: `)^${it.k}`, cls: 'pq2-close' }],
        check: (vals) => check(it, v, vals),
        solved: solved(it, v),
      }],
    };
  };
}
