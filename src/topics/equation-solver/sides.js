/* "איפה האגפים נפגשים?" (qtypes es-4-2-e) in tab "תרגול נוסף" of chapter "4. פתרון משוואות".
   Each side of ax + b = cx + d is a column as tall as its value. Step 1: guess x (not a check). Step 2: move an x
   slider (0…10) and press "כאן הם שווים" where the columns are equal (a check). Step 3: with x0 known, one pick:
   for x above (or below) x0, which side is bigger? (a check, one pick of two).
   Pure logic, no React. Tests: node --test src/topics/equation-solver/sides.test.mjs
   Component: ./SidesTab.jsx. Brief: design/qtypes-build/_night-build/brief-es-4-2-e.md.
   Exercises: x0 1…9, a ≠ c in 0…5 (one of them 0 in about 1 of 5: a column that never grows), the steeper side's constant 0…12, the other's ≤ 45,
   every value on x = 0…10 is ≥ 0 and ≤ 65; the steeper side is on the left about half of the time.
   Math inside Hebrew is [[…]]. */
import { makeR, num } from '../new/core.js';

export const TAG = 'איפה האגפים נפגשים?';
export const ASK = 'לכל אגף של המשוואה יש עמודה, והגובה שלה הוא הערך של האגף. מחפשים את ה-[[x]] שבו העמודות שוות.';
export const LABELS = { 1: 'שלב 1: מנחשים', 2: 'שלב 2: בודקים במחוון', 3: 'שלב 3: מה קורה מסביב?' };
export const ASK1 = 'לאיזה [[x]] שני האגפים שווים? כתבו ניחוש, בלי לחשב עד הסוף';
export const ASK2 = 'הזיזו את המחוון ועצרו כששתי העמודות באותו גובה';
export const XMIN = 0;
export const XMAX = 10;
export const MAXV = 65;

const side = (a, b) => (a === 0 ? num(b) : `${a === 1 ? '' : a}x${b ? ` + ${b}` : ''}`);
export const val = (s, x) => s.a * x + s.b;

/** one exercise */
export function make(R = makeR(), fixed = null) {
  for (let g = 0; g < 5000; g++) {
    const x0 = fixed ? fixed.x0 : R.int(1, 9);
    const c = R.rand() < 0.2 ? 0 : R.int(1, 4);   // the less steep side (0: a column that never grows)
    const a = R.int(c + 1, 5);
    const b0 = R.int(0, 12);                        // the steeper side's constant
    const d0 = b0 + (a - c) * x0;                   // a·x0 + b0 = c·x0 + d0
    if (d0 > 45) continue;
    let steep = { a, b: b0 }, flat = { a: c, b: d0 };
    if (fixed) { steep = fixed.steep; flat = fixed.flat; }
    if (val(steep, XMAX) > MAXV || val(flat, XMAX) > MAXV) continue;
    if (flat.a === 0 && flat.b === 0) continue;
    if (steep.b === flat.b && steep.a === flat.a) continue;
    const left = fixed ? fixed.left : R.rand() < 0.5 ? 'steep' : 'flat';
    const L = left === 'steep' ? steep : flat, Rt = left === 'steep' ? flat : steep;
    const dir = fixed ? fixed.dir : R.rand() < 0.5 ? 'above' : 'below';
    return build({ x0, L, R: Rt, dir });
  }
  throw new Error('sides: no item');
}

function build(e) {
  const { x0, L, R, dir } = e;
  const lt = side(L.a, L.b), rt = side(R.a, R.b);
  const eq = `${lt} = ${rt}`;
  const v0 = val(L, x0);
  // above x0 the side with more x is bigger; below x0 the other one
  const steepIdx = L.a > R.a ? 0 : 1;
  const answer = dir === 'above' ? steepIdx : 1 - steepIdx;
  const texts = [lt, rt];
  const q3 = `כש-[[x]] ${dir === 'above' ? 'גדול' : 'קטן'} מ-[[${x0}]], איזה אגף גדול יותר?`;
  const S = [L, R][steepIdx], F = [L, R][1 - steepIdx];
  const why = F.a === 0
    ? `[[${texts[1 - steepIdx]}]] לא משתנה, ו-[[${texts[steepIdx]}]] גדל כש-[[x]] גדל. ${dir === 'above' ? `אחרי [[x = ${x0}]] העמודה שלו גבוהה יותר` : `לפני [[x = ${x0}]] העמודה שלו נמוכה יותר`}`
    : `ב-[[${texts[steepIdx]}]] יש יותר [[x]] ([[${S.a}]] לעומת [[${F.a}]]), ולכן כל צעד ימינה מגדיל אותו יותר. ${dir === 'above' ? `אחרי [[x = ${x0}]] הוא גבוה יותר` : `לפני [[x = ${x0}]] הוא נמוך יותר`}`;
  const win = `כל הכבוד! הפתרון הוא [[x = ${x0}]]: שני האגפים שווים [[${v0}]]`;
  return { ...e, lt, rt, eq, key: eq, v0, answer, q3, why, win, opts: [lt, rt] };
}

/** the idea's own example, first in every deck */
export const FIRST = () => build({ x0: 4, L: { a: 2, b: 1 }, R: { a: 1, b: 5 }, dir: 'above' });

export function deck(rand = Math.random) {
  const R = makeR(rand);
  const seen = [];
  let n = 0;
  return () => {
    let ex = n === 0 ? FIRST() : null;
    for (let g = 0; !ex && g < 50; g++) {
      const t = make(R);
      if (!seen.slice(-10).includes(t.key)) ex = t;
    }
    if (!ex) ex = make(R);
    seen.push(ex.key);
    return { ...ex, n: ++n };
  };
}

/** the guess (step 1): a whole number 0…10 → { ok, v } | { ok: false, msg } (never counted) */
export function readGuess(src) {
  const s = String(src == null ? '' : src).replace(/[‎‏‪-‮⁦-⁩\s]/g, '').replace(/[−–—]/g, '-').replace(/^[xX]=/, '');
  if (!s) return { ok: false, msg: 'כתבו ניחוש: מספר מ-[[0]] עד [[10]]' };
  if (!/^-?\d+(\.\d+)?$/.test(s)) return { ok: false, msg: 'כתבו מספר אחד, למשל [[3]]' };
  const v = Number(s);
  if (v < XMIN || v > XMAX) return { ok: false, msg: 'במחוון יש מספרים מ-[[0]] עד [[10]]: נחשו מספר ביניהם' };
  return { ok: true, v };
}

/** step 2: the slider's x → { ok } | { ok: false, msg } */
export function checkAt(x, ex) {
  const l = val(ex.L, x), r = val(ex.R, x);
  if (l === r) return { ok: true };
  return { ok: false, msg: `כש-[[x = ${x}]] האגפים הם [[${l}]] ו-[[${r}]]: הם עוד לא שווים` };
}

/** the live line under the columns */
export const liveLine = (x, ex) => `כש-[[x = ${x}]]: [[${ex.lt} = ${val(ex.L, x)}]] ו-[[${ex.rt} = ${val(ex.R, x)}]]`;

/** step 3: the picked side (0 left, 1 right) → { ok, msg } */
export function pickSide(i, ex) {
  if (i === ex.answer) return { ok: true, msg: ex.why };
  return { ok: false, msg: `לא בדיוק: [[${ex.opts[ex.answer]}]] גדול יותר. ${ex.why}` };
}
