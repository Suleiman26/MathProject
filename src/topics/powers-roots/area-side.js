/* "מהשטח לצלע" (qtypes pr-3-4-b), tab "תרגול נוסף" of chapter "3. פרמטרי", group "ד. חילוק".
   A rectangle: its area and one side are monomials; the student types the other side (coefficient + exponent).
   Known side w·v^a (w 2–9, a 1–6), asked side c·v^b (c 2–9, b 1–6), area (w·c)·v^(a+b). Never w = c = 2
   (wc − w = c there) and never a = b = 2 ((a+b) ÷ a = b there). The asked side is the length or the width (50/50).
   Pure logic, no React. Screen: ./PowSteps.jsx with the rectangle drawing of ./AreaSide.jsx.
   Tests: node --test src/topics/powers-roots/area-side.test.mjs */
import { ri, pw, sp, readAll, deckOf, BASE_TEXT, countLine } from './pow-typed.js';

export const LETTERS = ['x', 'y', 'a', 'b', 'm', 'n', 't'];

function buildItems() {
  const out = [];
  for (let w = 2; w <= 9; w++) for (let c = 2; c <= 9; c++) for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
    if ((w === 2 && c === 2) || (a === 2 && b === 2)) continue;
    out.push({ w, a, c, b, A: w * c, E: a + b });
  }
  return out;
}
export const ITEMS = buildItems();

export const area = (it, v) => `${it.A}${pw(v, it.E)}`;
export const side = (it, v) => `${it.w}${pw(v, it.a)}`;
export const answer = (it, v) => `${it.c}${pw(v, it.b)}`;
const say = (k, v, e) => `${k}${e === 1 ? v : `${v} בחזקת ${e}`}`;
export function aria(it, v, asked) {
  const other = asked === 'L' ? 'הרוחב' : 'האורך';
  return `מלבן: השטח ${say(it.A, v, it.E)}, ${other} ${say(it.w, v, it.a)}. ${asked === 'L' ? 'האורך' : 'הרוחב'} חסר.`;
}
export const solvedLine = (it, v) => `{${area(it, v)}|${side(it, v)}} = {${it.A}|${it.w}} · ${v}^{${it.E} − ${it.a}} = ${answer(it, v)}`;
export const lesson = (it) => `שטח המלבן הוא אורך כפול רוחב, ולכן הצלע החסרה היא השטח חלקי הצלע השנייה: מחלקים את המקדמים, [[${sp(`${it.A} ÷ ${it.w} = ${it.c}`)}]], ומחסרים את המעריכים, [[${sp(`${it.E} − ${it.a} = ${it.b}`)}]].`;

export const NOTE = 'כתבו בכל תיבה מספר שלם: המקדם והמעריך.';

/** { empty } | { note } | { ok } | { msg } — the coefficient is judged first */
export function check(it, v, vals) {
  const r = readAll(vals, 2, NOTE);
  if (!r.nums) return r;
  const [c, e] = r.nums;
  if (c === it.c && e === it.b) return { ok: true };
  const { w, a, A, E } = it;
  const div = `[[${sp(`${A} ÷ ${w}`)}]]`;
  if (c !== it.c) {
    if (c === A - w) return { msg: `את המקדמים מחלקים, לא מחסרים: ${div}.` };
    if (c === A) return { msg: `גם המקדם מתחלק: ${div}.` };
    return { msg: `בדקו את המקדם: איזה מספר כפול [[${w}]] נותן [[${A}]]?` };
  }
  if (e === E + a) return { msg: 'המקדם נכון. בחילוק חזקות עם אותו בסיס מחסרים את המעריכים, לא מחברים.' };
  if (e !== E - a && a > 1 && E % a === 0 && e === E / a) return { msg: 'המקדם נכון. בחילוק חזקות עם אותו בסיס מחסרים את המעריכים, לא מחלקים.' };
  if (a === 1 && e === E) return { msg: `המקדם נכון. ל-[[${v}]] בלי מעריך יש מעריך [[1]]: [[${sp(`${v} = ${v}^1`)}]].` };
  return { msg: `המקדם נכון. בדקו בכפל: [[${sp(`${c}${pw(v, e)} · ${side(it, v)} = ${A}${pw(v, e + a)}`)}]], ולא [[${sp(area(it, v))}]].` };
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'מהשטח לצלע',
  intro: 'ידועים השטח של המלבן ואחת הצלעות. מצאו את הצלע השנייה.',
  area: 'שטח',
  L: 'אורך',
  W: 'רוחב',
  askL: 'מה האורך?',
  askW: 'מה הרוחב?',
};
export { countLine };

export function makeDeck(r = Math.random) {
  let lastV = null;
  const next = deckOf((rr) => ITEMS[ri(rr, 0, ITEMS.length - 1)], r, 10, (x, y) => x === y);
  return () => {
    const it = next();
    let v;
    do v = LETTERS[ri(r, 0, LETTERS.length - 1)]; while (v === lastV);
    lastV = v;
    const asked = r() < 0.5 ? 'L' : 'W';
    return {
      key: `as,${it.w},${it.a},${it.c},${it.b},${v},${asked},${r()}`,
      it, v, asked,
      fig: { area: area(it, v), known: side(it, v), asked },
      q: `${area(it, v)} ÷ ${side(it, v)}`,
      qAria: aria(it, v, asked),
      lesson: lesson(it),
      steps: [{
        label: asked === 'L' ? TEXT.askL : TEXT.askW,
        row: [{ t: 'in', aria: 'המקדם', ph: 'מקדם', coef: true }, { t: 'pow', base: v, aria: 'המעריך' }],
        check: (vals) => check(it, v, vals),
        solved: solvedLine(it, v),
      }],
    };
  };
}
