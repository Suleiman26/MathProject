/* "מקדם שלילי" (qtypes pr-3-3-a), tab "תרגול נוסף" of chapter "3. פרמטרי", group "ג. חזקה עם מקדם".
   A minus inside the brackets (raised with them), outside them (not raised), or both. The student types the
   coefficient (with its sign) and the exponent. Pure logic, no React.
   Screen: ./PowSteps.jsx (via ./SignCoef.jsx). Tests: node --test src/topics/powers-roots/sign-coef.test.mjs
   Kinds (share): A (−k v^a)^even → + (28) · B (−k v^a)^odd → − (26) · C −(k v^a)^even → − (16) ·
   D −(−k v^a)^odd → + (15) · E −(−k v^a)^even → − (15). D and E keep every one-feature sign rule
   ("odd → minus", "minus outside → minus", "always minus", "odd count of minus signs → minus") at ≤ 62%.
   Numbers: k 2–5, a 1–4, n 2–4, k^n ≤ 125. */
import { ri, pw, sp, readAll, deckOf, weighted, BASE_TEXT, countLine } from './pow-typed.js';

export const LETTERS = ['x', 'y', 'a', 'b', 'm', 'n', 't'];
export const KINDS = {
  A: { inside: true, outside: false, odd: false, w: 28 },
  B: { inside: true, outside: false, odd: true, w: 26 },
  C: { inside: false, outside: true, odd: false, w: 16 },
  D: { inside: true, outside: true, odd: true, w: 15 },
  E: { inside: true, outside: true, odd: false, w: 15 },
};

function buildItems() {
  const out = [];
  for (const kind of Object.keys(KINDS)) {
    const K = KINDS[kind];
    for (let k = 2; k <= 5; k++) for (let a = 1; a <= 4; a++) for (let n = 2; n <= 4; n++) {
      if ((n % 2 === 1) !== K.odd || k ** n > 125) continue;
      const neg = (K.inside && K.odd) !== K.outside;
      out.push({ kind, k, a, n, K: k ** n, c: (neg ? -1 : 1) * k ** n, e: a * n });
    }
  }
  return out;
}
export const ITEMS = buildItems();

const inner = (it, v) => `${KINDS[it.kind].inside ? '-' : ''}${it.k}${pw(v, it.a)}`;
export const question = (it, v) => `${KINDS[it.kind].outside ? '-' : ''}(${inner(it, v)})^${it.n}`;
export function aria(it, v) {
  const K = KINDS[it.kind];
  const body = `${K.inside ? 'מינוס ' : ''}${it.k}${v}${it.a > 1 ? ` בחזקת ${it.a}` : ''}`;
  return `${K.outside ? 'מינוס, ' : ''}בסוגריים ${body}, הכל בחזקת ${it.n}`;
}
const mono = (c, v, e) => `${c}${pw(v, e)}`;
const vpow = (it, v) => (it.a === 1 ? `${v}^${it.n}` : `(${v}^${it.a})^${it.n}`);
export function solvedLine(it, v) {
  const K = KINDS[it.kind];
  const res = mono(it.c, v, it.e);
  if (!K.outside) return `${question(it, v)} = (-${it.k})^${it.n} · ${vpow(it, v)} = ${res}`;
  const inside = mono(K.inside && K.odd ? -it.K : it.K, v, it.e);
  return `${question(it, v)} = -(${inside}) = ${res}`;
}
const LESSON_IN = 'מינוס בתוך הסוגריים מקבל את המעריך: במעריך זוגי יוצא פלוס, במעריך אי-זוגי המינוס נשאר.';
/** kinds D / E (minus inside AND outside): the outer minus flips what came out of the brackets ("stays at the end"
    read as a contradiction next to −(−4b)³ = 64b³) */
export const lesson = (it) => (it && KINDS[it.kind] && KINDS[it.kind].inside && KINDS[it.kind].outside
  ? `${LESSON_IN} מינוס מחוץ לסוגריים לא מקבל את המעריך, והוא הופך את הסימן של מה שיצא מהסוגריים.`
  : `${LESSON_IN} מינוס מחוץ לסוגריים לא מקבל את המעריך, והוא נשאר בסוף.`);

export const NOTE = 'כתבו בכל תיבה מספר שלם: המקדם (עם הסימן) והמעריך.';

/** { empty } | { note } | { ok } | { msg } — coefficient size, then its sign, then the exponent */
export function check(it, v, vals) {
  const r = readAll(vals, 2, NOTE);
  if (!r.nums) return r;
  const [c, e] = r.nums;
  if (c === it.c && e === it.e) return { ok: true };
  const { k, n, a, K } = it;
  if (Math.abs(c) !== K) {
    if (Math.abs(c) === k * n) return { msg: `[[${sp(`${k}^${n}`)}]] הוא [[${sp(Array(n).fill(k).join(' · '))}]], לא [[${sp(`${k} · ${n}`)}]]` };
    if (Math.abs(c) === k) return { msg: `גם המקדם שבסוגריים מקבל את המעריך [[${n}]]` };
    return { msg: `בדקו את גודל המקדם: [[${sp(`${k}^${n} = ?`)}]]` };
  }
  if (c !== it.c) {
    if (it.kind === 'A') return { msg: `מעריך זוגי: מינוס כפול מינוס הוא פלוס, [[${sp(`(-${k})^${n} = ${K}`)}]]` };
    if (it.kind === 'B') return { msg: `מעריך אי-זוגי: המינוס נשאר, [[${sp(`(-${k})^${n} = -${K}`)}]]` };
    if (it.kind === 'C') return { msg: 'המינוס נמצא מחוץ לסוגריים, ולכן הוא לא מקבל את המעריך: קודם מעלים את הסוגריים בחזקה, ואז המינוס נשאר.' };
    if (it.kind === 'D') return { msg: `קודם הסוגריים: [[${sp(`(-${k})^${n} = -${K}`)}]]. אחר כך המינוס שבחוץ הופך את הסימן: [[${sp(`-(-${K}) = ${K}`)}]]` };
    return { msg: `קודם הסוגריים: [[${sp(`(-${k})^${n} = ${K}`)}]]. אחר כך המינוס שבחוץ נשאר: [[-${K}]]` };
  }
  if (a === 1 && e === 1 + n) return { msg: `המקדם נכון. [[${v}]] הוא [[${sp(`${v}^1`)}]], ובחזקה של חזקה כופלים את המעריכים.` };
  if (e === a + n) return { msg: `המקדם נכון. בחזקה של חזקה כופלים את המעריכים, לא מחברים: [[${sp(`(${v}^${a})^${n} = ${v}^{${a} · ${n}}`)}]]` };
  return { msg: `המקדם נכון. בדקו את המעריך: [[${sp(`${vpow(it, v)} = ${v}^{?}`)}]]` };
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'מקדם שלילי',
  intro: 'שימו לב לסימן: מינוס בתוך הסוגריים או מחוץ להם. כתבו את המקדם (עם הסימן) ואת המעריך.',
  label: 'פשטו את הביטוי',
};
export { countLine };

export function makeDeck(r = Math.random) {
  let lastV = null;
  const byKind = {};
  for (const it of ITEMS) (byKind[it.kind] = byKind[it.kind] || []).push(it);
  const pairs = Object.keys(KINDS).map((kd) => [kd, KINDS[kd].w]);
  const next = deckOf((rr) => { const pool = byKind[weighted(rr, pairs)]; return pool[ri(rr, 0, pool.length - 1)]; }, r, 10, (x, y) => x === y);
  return () => {
    const it = next();
    let v;
    do v = LETTERS[ri(r, 0, LETTERS.length - 1)]; while (v === lastV);
    lastV = v;
    return {
      key: `sc,${it.kind},${it.k},${it.a},${it.n},${v},${r()}`,
      it, v,
      q: question(it, v),
      qAria: aria(it, v),
      lesson: lesson(it),
      steps: [{
        label: TEXT.label,
        row: [{ t: 'in', aria: 'המקדם', ph: 'מקדם', coef: true }, { t: 'pow', base: v, aria: 'המעריך' }],
        check: (vals) => check(it, v, vals),
        solved: solvedLine(it, v),
      }],
    };
  };
}
