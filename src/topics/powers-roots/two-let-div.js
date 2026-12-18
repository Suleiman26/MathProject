/* "שתי אותיות ומעריך סמוי" (qtypes pr-3-4-c), tab "תרגול נוסף" of chapter "3. פרמטרי", group "ד. חילוק".
   v^A w^B ÷ v^C w^D where one letter of the denominator has no written exponent (it is 1); the student types both
   exponents of the quotient. The silent letter (first or second, 50/50): numerator 2–9, denominator 1. The other
   letter: numerator 3–9, denominator 2..numerator − 1. Shown as "÷" or as a fraction (50/50).
   Pure logic, no React. Screen: ./PowSteps.jsx (via ./TwoLetDiv.jsx). Tests: node --test src/topics/powers-roots/two-let-div.test.mjs */
import { ri, pw, sp, readAll, deckOf, BASE_TEXT, countLine } from './pow-typed.js';

export const PAIRS = [['x', 'y'], ['a', 'b'], ['m', 'n'], ['p', 'q']];

function buildItems() {
  const out = [];
  for (const silent of [0, 1]) for (let h = 2; h <= 9; h++) for (let o = 3; o <= 9; o++) for (let d = 2; d < o; d++) {
    const top = silent === 0 ? [h, o] : [o, h];
    const bot = silent === 0 ? [1, d] : [d, 1];
    out.push({ silent, top, bot, res: [top[0] - bot[0], top[1] - bot[1]] });
  }
  return out;
}
export const ITEMS = buildItems();

const mono = (L, e) => `${pw(L[0], e[0])}${pw(L[1], e[1])}`;
export const question = (it, L, frac) => (frac ? `{${mono(L, it.top)}|${mono(L, it.bot)}}` : `${mono(L, it.top)} ÷ ${mono(L, it.bot)}`);
const say = (v, e) => (e === 1 ? v : `${v} בחזקת ${e}`);
export const aria = (it, L) => `${say(L[0], it.top[0])} ${say(L[1], it.top[1])}, חלקי ${say(L[0], it.bot[0])} ${say(L[1], it.bot[1])}`;
export const result = (it, L) => mono(L, it.res);
export const solvedLine = (it, L, frac) => `${question(it, L, frac)} = ${L[0]}^{${it.top[0]} − ${it.bot[0]}} · ${L[1]}^{${it.top[1]} − ${it.bot[1]}} = ${result(it, L)}`;
export const lesson = (it, L) => {
  const s = L[it.silent];
  return `מטפלים בכל אות בנפרד ומחסרים את המעריכים שלה. לאות בלי מעריך יש מעריך [[1]]: [[${sp(`${s} = ${s}^1`)}]]`;
};

export const NOTE = 'כתבו בכל תיבה מספר שלם: המעריך של כל אות.';

/** { empty } | { note } | { ok } | { msg } — the letters are judged in reading order */
export function check(it, L, vals) {
  const r = readAll(vals, 2, NOTE);
  if (!r.nums) return r;
  const got = r.nums;
  const ok = got.map((x, i) => x === it.res[i]);
  if (ok[0] && ok[1]) return { ok: true };
  if (it.res[0] !== it.res[1] && got[0] === it.res[1] && got[1] === it.res[0]) {
    return { msg: `מטפלים בכל אות בנפרד: את המעריכים של [[${L[0]}]] מחסרים זה מזה, ואת המעריכים של [[${L[1]}]] זה מזה.` };
  }
  const i = ok[0] ? 1 : 0;
  const v = L[i], A = it.top[i], C = it.bot[i], x = got[i];
  const pre = ok[1 - i] ? `[[${L[1 - i]}]] נכון. ` : '';
  if (i === it.silent && x === A) return { msg: `${pre}ל-[[${v}]] שבמכנה אין מעריך כתוב, אבל יש לו מעריך [[1]]: [[${sp(`${v} = ${v}^1`)}]]. לכן גם מהמעריך של [[${v}]] מחסרים.` };
  if (x === A + C) return { msg: `${pre}בחילוק חזקות עם אותו בסיס מחסרים את המעריכים, לא מחברים.` };
  if (C > 1 && A % C === 0 && x === A / C) return { msg: `${pre}בחילוק חזקות עם אותו בסיס מחסרים את המעריכים, לא מחלקים.` };
  return { msg: `${pre}בדקו את [[${v}]]: [[${sp(`${pw(v, A)} ÷ ${pw(v, C)} = ${v}^{?}`)}]]` };
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'שתי אותיות ומעריך סמוי',
  intro: 'חלקו את הביטויים וכתבו את המעריך של כל אות.', // the "^1" point is met in the message and the lesson, not given away here
  label: 'פשטו את המנה',
};
export { countLine };

export function makeDeck(r = Math.random) {
  let lastL = null;
  const next = deckOf((rr) => ITEMS[ri(rr, 0, ITEMS.length - 1)], r, 10, (x, y) => x === y);
  return () => {
    const it = next();
    let L;
    do L = PAIRS[ri(r, 0, PAIRS.length - 1)]; while (L === lastL);
    lastL = L;
    const frac = r() < 0.5;
    return {
      key: `tl,${it.top},${it.bot},${L.join('')},${frac},${r()}`,
      it, L, frac,
      q: question(it, L, frac),
      qAria: aria(it, L),
      lesson: lesson(it, L),
      steps: [{
        label: TEXT.label,
        row: [{ t: 'pow', base: L[0], aria: `המעריך של ${L[0]}` }, { t: 'pow', base: L[1], aria: `המעריך של ${L[1]}`, gap: true }],
        check: (vals) => check(it, L, vals),
        solved: solvedLine(it, L, frac),
      }],
    };
  };
}
