/* "אפס בתוך תרגיל" (qtypes pr-2-5-g), tab "תרגול נוסף" of chapter "2. חוקי חזקות", group "5. חזקה אפס".
   An arithmetic exercise with one zero power among other powers; the student types the value (order of operations).
   Kinds (equal weights): S a^0 + a^1 + a^2 (or reversed) · M b^n · c^0 − k · A k + c^0 · b^n · P (x + y)^0 · m ·
   N (−a)^0 + a^2 (or a^2 ± (−a)^0). Each item keeps the value, and the value a student gets reading the zero power as 0 (zero) or as
   its base (base): both always differ from the answer, so each mistake gets its own message.
   Pure logic, no React. Screen: ./PowSteps.jsx (via ./ZeroInside.jsx). Tests: node --test src/topics/powers-roots/zero-inside.test.mjs */
import { ri, sp, readAll, deckOf, BASE_TEXT, countLine } from './pow-typed.js';

export const KINDS = ['S', 'M', 'A', 'P', 'N'];

function buildItems() {
  const out = [];
  for (let a = 2; a <= 9; a++) for (const rev of [false, true]) {
    const t = [`${a}^0`, `${a}^1`, `${a}^2`], v = ['1', `${a}`, `${a * a}`];
    if (rev) { t.reverse(); v.reverse(); }
    out.push({ kind: 'S', zb: a, q: t.join(' + '), mid: v.join(' + '), val: 1 + a + a * a, zero: a + a * a, base: 2 * a + a * a });
  }
  for (let b = 2; b <= 5; b++) for (let n = 2; n <= 4; n++) {
    const bn = b ** n;
    if (bn > 125) continue;
    for (let c = 2; c <= 9; c++) for (let k = 1; k <= 9; k++) {
      if (c === b) continue;
      out.push({ kind: 'M', zb: c, q: `${b}^${n} · ${c}^0 - ${k}`, mid: `${bn} · 1 - ${k}`, val: bn - k, zero: -k, base: bn * c - k });
      out.push({ kind: 'A', zb: c, q: `${k} + ${c}^0 · ${b}^${n}`, mid: `${k} + 1 · ${bn}`, val: k + bn, zero: k, base: k + c * bn });
    }
  }
  for (let x = 2; x <= 9; x++) for (let y = 2; y <= 9; y++) for (let m = 2; m <= 12; m++) {
    out.push({ kind: 'P', zb: `(${x} + ${y})`, q: `(${x} + ${y})^0 · ${m}`, mid: `1 · ${m}`, val: m, zero: 0, base: (x + y) * m });
  }
  for (let a = 2; a <= 9; a++) {
    const z = { kind: 'N', zb: `(-${a})` };
    out.push({ ...z, q: `(-${a})^0 + ${a}^2`, mid: `1 + ${a * a}`, val: 1 + a * a, zero: a * a, base: -a + a * a, neg1: a * a - 1 });
    out.push({ ...z, q: `${a}^2 + (-${a})^0`, mid: `${a * a} + 1`, val: 1 + a * a, zero: a * a, base: -a + a * a, neg1: a * a - 1 });
    out.push({ ...z, q: `${a}^2 - (-${a})^0`, mid: `${a * a} - 1`, val: a * a - 1, zero: a * a, base: a * a + a, neg1: a * a + 1 });
  }
  return out;
}
export const ITEMS = buildItems();

export const solvedLine = (it) => `${it.q} = ${it.mid} = ${it.val}`;
export const aria = (it) => it.q.replace(/\^(\d)/g, ' בחזקת $1').replace(/·/g, 'כפול').replace(/ - /g, ' פחות ').replace(/\(-/g, '(מינוס ');
export const lesson = (it) => `כל מספר (חוץ מ-0) בחזקת 0 שווה 1, גם בתוך תרגיל ארוך: [[${sp(`${it.zb}^0 = 1`)}]], לא 0 ולא [[${it.zb}]]`;

export const NOTE = 'כתבו בתיבה מספר שלם (עם הסימן, אם צריך).';

/** { empty } | { note } | { ok } | { msg } */
export function check(it, vals) {
  const r = readAll(vals, 1, NOTE);
  if (!r.nums) return r;
  const [x] = r.nums;
  if (x === it.val) return { ok: true };
  const z = `[[${sp(`${it.zb}^0 = 1`)}]]`;
  if (x === it.zero) return { msg: `${z}, לא 0. כך יוצא [[${sp(`${it.q} = ${it.mid}`)}]]` };
  if (x === it.base) return { msg: `${z}, לא [[${it.zb}]]. כך יוצא [[${sp(`${it.q} = ${it.mid}`)}]]` };
  // kind N's own trap: (−3)⁰ read as −1
  if (it.neg1 !== undefined && x === it.neg1) return { msg: `${z}, לא [[-1]]: גם מספר שלילי בחזקת 0 שווה 1` };
  return { msg: `חשבו קודם כל חזקה (וזכרו ש-${z}), ואז לפי סדר הפעולות: [[${sp(`${it.q} = ${it.mid}`)}]]` };
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'אפס בתוך תרגיל',
  intro: 'תרגיל שבו אחת החזקות היא חזקה אפס. חשבו לפי סדר הפעולות וכתבו את התוצאה.',
  label: 'חשבו את הערך',
};
export { countLine };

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
      steps: [{ label: TEXT.label, row: [{ t: 'm', s: `${it.q} =` }, { t: 'in', aria: 'הערך', wide: true, max: 5 }], check: (vals) => check(it, vals), solved: solvedLine(it) }],
    };
  };
}
