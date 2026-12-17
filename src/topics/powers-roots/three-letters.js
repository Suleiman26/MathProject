/* "שלוש אותיות" (qtypes pr-3-7-g), tab "תרגול נוסף" of chapter "3. פרמטרי", group "ז. ביטוי מעורב".
   {(L1^a L2^b)^n · L3^c | L1^d L2^f L3^g} = L1^(an−d) L2^(bn−f) L3^(c−g), exactly one of them 0 (that letter
   vanishes). The student types the exponent of each letter. Drawn as a fraction, so the division is never ambiguous.
   Pure logic, no React. Screen: ./PowSteps.jsx (via ./ThreeLetters.jsx). Tests: node --test src/topics/powers-roots/three-letters.test.mjs
   Numbers: a, b 1–3, n 2–3, c 1–4; every letter also in the denominator; results 0–6; the vanishing letter is
   L1, L2 or L3 a third of the time each. */
import { ri, pw, sp, readAll, deckOf, BASE_TEXT, countLine } from './pow-typed.js';

export const TRIPLES = [['x', 'y', 'z'], ['a', 'b', 'c'], ['p', 'q', 'r']];

function buildItems() {
  const out = [];
  for (let a = 1; a <= 3; a++) for (let b = 1; b <= 3; b++) for (let n = 2; n <= 3; n++) for (let c = 1; c <= 4; c++) {
    for (let d = 1; d <= a * n; d++) for (let f = 1; f <= b * n; f++) for (let g = 1; g <= c; g++) {
      const r = [a * n - d, b * n - f, c - g];
      if (r.filter((x) => x === 0).length !== 1 || r.some((x) => x > 6)) continue;
      out.push({ a, b, n, c, d, f, g, r, zero: r.indexOf(0) });
    }
  }
  return out;
}
export const ITEMS = buildItems();

const mono = (L, ex, keepZero = false) => L.map((l, i) => (ex[i] === 0 ? (keepZero ? `${l}^0` : '') : pw(l, ex[i]))).join('');
export const numer = (it, L) => `(${pw(L[0], it.a)}${pw(L[1], it.b)})^${it.n} · ${pw(L[2], it.c)}`;
export const denom = (it, L) => mono(L, [it.d, it.f, it.g]);
export const question = (it, L) => `{${numer(it, L)}|${denom(it, L)}}`;
const say = (l, e) => (e === 1 ? l : `${l} בחזקת ${e}`);
export const aria = (it, L) => `שבר. במונה: ${say(L[0], it.a)} ${say(L[1], it.b)} בסוגריים בחזקת ${it.n}, כפול ${say(L[2], it.c)}. במכנה: ${say(L[0], it.d)} ${say(L[1], it.f)} ${say(L[2], it.g)}`;
export const solvedLine = (it, L) => `${question(it, L)} = {${mono(L, [it.a * it.n, it.b * it.n, it.c])}|${denom(it, L)}} = ${mono(L, it.r, true)} = ${mono(L, it.r)}`;
export const lesson = (it, L) => `עוקבים אחרי כל אות לחוד, במונה ובמכנה. אות שהמעריך שלה יוצא 0 נעלמת, כי [[${sp(`${L[it.zero]}^0 = 1`)}]].`;

export const NOTE = 'כתבו בכל תיבה מספר שלם: המעריך של כל אות (0 לאות שנעלמת).';

/** the message for one wrong letter i (typed e) */
function letterMsg(it, L, i, e) {
  const l = L[i];
  const inBr = i < 2;
  const ex = i === 0 ? it.a : i === 1 ? it.b : it.c;
  const den = i === 0 ? it.d : i === 1 ? it.f : it.g;
  const top = inBr ? ex * it.n : ex;
  if (it.r[i] === 0 && e === 1) return `במונה ובמכנה יש אותה חזקה של [[${l}]], ולכן היא מתבטלת: [[${sp(`${l}^0 = 1`)}]]. כתבו [[0]].`;
  if (e === top + den) return 'בחילוק מחסרים את המעריכים: המעריך שבמונה פחות המעריך שבמכנה.';
  if (inBr) {
    if (ex === 1 && e === 1 + it.n - den) return `[[${l}]] בלי מעריך הוא [[${sp(`${l}^1`)}]], והסוגריים מעלים אותו בחזקת [[${it.n}]].`;
    if (e === ex + it.n - den) return `בחזקה של חזקה כופלים את המעריכים, לא מחברים: [[${sp(`(${l}^${ex})^${it.n} = ${l}^{${ex} · ${it.n}}`)}]].`;
    if (e === ex - den) return `גם [[${l}]] שבתוך הסוגריים מקבל את המעריך [[${it.n}]].`;
  } else if (e === ex * it.n - den) return `[[${l}]] נמצא מחוץ לסוגריים, ולכן הוא לא מקבל את המעריך [[${it.n}]].`;
  return `בדקו את [[${l}]]: מה המעריך שלו במונה${inBr ? ' אחרי פתיחת הסוגריים' : ''}, ומה במכנה?`;
}

export function check(it, L, vals) {
  const r = readAll(vals, 3, NOTE);
  if (!r.nums) return r;
  const i = r.nums.findIndex((e, k) => e !== it.r[k]);
  if (i < 0) return { ok: true };
  return { msg: letterMsg(it, L, i, r.nums[i]) };
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'שלוש אותיות',
  intro: 'עקבו אחרי כל אות לחוד. אות שנעלמת מקבלת מעריך 0.',
  label: 'מה המעריך של כל אות?',
};
export { countLine };

export function makeDeck(r = Math.random) {
  let lastT = -1;
  const byZero = [[], [], []];
  for (const it of ITEMS) byZero[it.zero].push(it);
  const next = deckOf((rr) => { const pool = byZero[ri(rr, 0, 2)]; return pool[ri(rr, 0, pool.length - 1)]; }, r, 10, (x, y) => x === y);
  return () => {
    const it = next();
    let t;
    do t = ri(r, 0, TRIPLES.length - 1); while (t === lastT && r() < 0.6);
    lastT = t;
    const L = TRIPLES[t];
    return {
      key: `tl,${it.a},${it.b},${it.n},${it.c},${it.d},${it.f},${it.g},${t},${r()}`,
      it, L,
      q: question(it, L),
      qAria: aria(it, L),
      lesson: lesson(it, L),
      steps: [{
        label: TEXT.label,
        row: L.map((l, i) => ({ t: 'pow', base: l, aria: `המעריך של ${l}`, gap: i > 0 })),
        check: (vals) => check(it, L, vals),
        solved: solvedLine(it, L),
      }],
    };
  };
}
