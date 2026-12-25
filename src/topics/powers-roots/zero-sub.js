/* "פשטו ואז הציבו" (qtypes pr-3-5-c), tab "תרגול נוסף" of chapter "3. פרמטרי", group "ה. חזקה אפס".
   Two steps: simplify an expression with a zero power to v^e (type e), then put v = c and compute (type c^e).
   Pure logic, no React. Screen: ./PowSteps.jsx (via ./ZeroSub.jsx). Tests: node --test src/topics/powers-roots/zero-sub.test.mjs
   Forms: Z1 v^a · v^0 ÷ v^b · Z2 (v^z)^0 · v^a ÷ v^b · Z3 v^a · k^0 ÷ v^b · Z4 (kv)^0 · v^a ÷ v^b.
   e = a − b: 0 (10%), 1 (5%), 2 (45%), 3 (40%); b 2–5; c 2–5 with c^e ≤ 125, never c = e = 2 (c · e = c^e). */
import { ri, pw, sp, readAll, deckOf, weighted, BASE_TEXT, countLine } from './pow-typed.js';

export const LETTERS = ['x', 'y', 'a', 'b', 'm', 'n', 't'];
export const FORMS = ['Z1', 'Z2', 'Z3', 'Z4'];
export const E_SHARE = [[0, 10], [1, 5], [2, 45], [3, 40]]; // e = 1 rare: there step 2 is "x = 3" copied

function buildItems() {
  const out = [];
  for (const form of FORMS) for (let e = 0; e <= 3; e++) for (let b = 2; b <= 5; b++) for (let c = 2; c <= 5; c++) {
    if (c ** e > 125 || (c === 2 && e === 2)) continue;
    const extras = form === 'Z2' ? [2, 3, 4] : form === 'Z1' ? [0] : [2, 3, 5, 7, 9];
    for (const z of extras) out.push({ form, e, a: e + b, b, c, z, val: c ** e });
  }
  return out;
}
export const ITEMS = buildItems();

export function zeroPiece(it, v) {
  if (it.form === 'Z1') return `${v}^0`;
  if (it.form === 'Z2') return `(${v}^${it.z})^0`;
  if (it.form === 'Z3') return `${it.z}^0`;
  return `(${it.z}${v})^0`;
}
function parts(it, v, zero) {
  const A = pw(v, it.a), B = pw(v, it.b);
  return it.form === 'Z1' || it.form === 'Z3' ? `${A} · ${zero} ÷ ${B}` : `${zero} · ${A} ÷ ${B}`;
}
export const question = (it, v) => parts(it, v, zeroPiece(it, v));
export function aria(it, v) {
  const z = { Z1: `${v} בחזקת 0`, Z2: `${v} בחזקת ${it.z}, הכל בחזקת 0`, Z3: `${it.z} בחזקת 0`, Z4: `${it.z}${v} בסוגריים, בחזקת 0` }[it.form];
  const A = `${v} בחזקת ${it.a}`, B = `${v} בחזקת ${it.b}`;
  return it.form === 'Z1' || it.form === 'Z3' ? `${A} כפול ${z} חלקי ${B}` : `${z} כפול ${A} חלקי ${B}`;
}
const result = (it, v) => (it.e === 0 ? `${v}^0` : pw(v, it.e));
export const solved1 = (it, v) => `${question(it, v)} = ${parts(it, v, '1')} = ${result(it, v)}${it.e === 0 ? ' = 1' : ''}`;
export function solved2(it, v) {
  if (it.e === 1) return `${v} = ${it.c}`;
  return `${result(it, v)} = ${it.c}^${it.e} = ${it.val}`;
}
export const ask2 = (it, v) => `כמה יוצא כאשר [[${sp(`${v} = ${it.c}`)}]]?`;
export const lesson = () => 'כל מספר (שאינו 0) בחזקת 0 שווה 1, ולכן הוא נעלם מהכפל. מפשטים קודם, ואז ההצבה קלה.';

export const NOTE1 = 'כתבו בתיבה מספר שלם: המעריך.';
export const NOTE2 = 'כתבו בתיבה מספר שלם: התוצאה.';

/** step 1: the exponent of the simplified expression */
export function check1(it, v, vals) {
  const r = readAll(vals, 1, NOTE1);
  if (!r.nums) return r;
  const [e] = r.nums;
  if (e === it.e) return { ok: true };
  const zero = zeroPiece(it, v);
  if ((it.form === 'Z1' || it.form === 'Z4') && e === it.e + 1) return { msg: `[[${sp(`${zero} = 1`)}]], ולכן הוא לא מוסיף [[${v}]] למעריך.` };
  if (it.form === 'Z2' && e === it.e + it.z) return { msg: `[[${sp(`${zero} = 1`)}]]: כל ביטוי (שאינו 0) בחזקת 0 שווה 1.` };
  if (e === it.a + it.b) return { msg: 'בחילוק חזקות עם אותו בסיס מחסרים את המעריכים, לא מחברים.' };
  if (it.a % it.b === 0 && e === it.a / it.b) return { msg: 'בחילוק חזקות עם אותו בסיס מחסרים את המעריכים, לא מחלקים.' };
  return { msg: `בדקו: [[${sp(`${zero} = 1`)}]], ואז [[${sp(`${pw(v, it.a)} ÷ ${pw(v, it.b)} = ${v}^{?}`)}]]` };
}

/** step 2: the value at v = c */
export function check2(it, v, vals) {
  const r = readAll(vals, 1, NOTE2);
  if (!r.nums) return r;
  const [x] = r.nums;
  if (x === it.val) return { ok: true };
  const { c, e } = it;
  if (e === 0) return { msg: `[[${sp(`${c}^0`)}]] הוא [[1]]: כל מספר (שאינו 0) בחזקת 0 שווה 1.` };
  if (e === 1) return { msg: `[[${sp(`${v}^1 = ${v}`)}]], ולכן התוצאה היא המספר שהצבתם במקום [[${v}]]` };
  if (x === c * e) return { msg: `[[${sp(`${c}^${e}`)}]] הוא [[${sp(Array(e).fill(c).join(' · '))}]], לא [[${sp(`${c} · ${e}`)}]]` };
  if (x === e ** c) return { msg: `הבסיס הוא [[${c}]] והמעריך [[${e}]]: [[${sp(`${c}^${e}`)}]], לא [[${sp(`${e}^${c}`)}]]` };
  if (x === c + e) return { msg: `חזקה היא כפל חוזר, לא חיבור: [[${sp(`${c}^${e}`)}]] הוא [[${e}]] פעמים [[${c}]] בכפל.` };
  return { msg: `חשבו [[${sp(`${c}^${e}`)}]]: כפל של [[${e}]] פעמים [[${c}]]` };
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'פשטו ואז הציבו',
  intro: 'קודם פשטו את הביטוי, ואחר כך הציבו את המספר וחשבו.',
  label1: 'פשטו את הביטוי',
  label2: 'הציבו וחשבו',
};
export { countLine };

export function makeDeck(r = Math.random) {
  let lastV = null;
  const byE = {};
  for (const it of ITEMS) (byE[it.e] = byE[it.e] || []).push(it);
  const next = deckOf((rr) => { const pool = byE[weighted(rr, E_SHARE)]; return pool[ri(rr, 0, pool.length - 1)]; }, r, 10, (x, y) => x === y);
  return () => {
    const it = next();
    let v;
    do v = LETTERS[ri(r, 0, LETTERS.length - 1)]; while (v === lastV);
    lastV = v;
    return {
      key: `zs,${it.form},${it.a},${it.b},${it.c},${it.z},${v},${r()}`,
      it, v,
      q: question(it, v),
      qAria: aria(it, v),
      lesson: lesson(it),
      steps: [
        { label: TEXT.label1, row: [{ t: 'pow', base: v, aria: 'המעריך' }], check: (vals) => check1(it, v, vals), solved: solved1(it, v) },
        {
          label: TEXT.label2, ask: ask2(it, v),
          row: [{ t: 'm', s: `${result(it, v)} =` }, { t: 'in', aria: 'התוצאה', ph: 'תוצאה', wide: true }],
          check: (vals) => check2(it, v, vals), solved: solved2(it, v),
        },
      ],
    };
  };
}
