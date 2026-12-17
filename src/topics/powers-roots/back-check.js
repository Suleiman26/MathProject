/* "בודקים בכפל" (qtypes pr-3-4-g), tab "תרגול נוסף" of chapter "3. פרמטרי" (unit "ד. חילוק").
   A division of powers drawn as the chapter draws it (a fraction, board #122): x^a over x^b = x^□, and under it
   the multiplication that checks it: x^□ · x^b = x^a. The student types the SAME exponent in both boxes.
   Pure logic, no React. Tests: node --test src/topics/powers-roots/back-check.test.mjs
   Numbers: a 6–40, b 2..a−2; ~45% of cards with b | a (so "divided the exponents" is a real, visible mistake);
   never (4, 2) (there a/b = a−b). */

export const LETTERS = ['x', 'y', 'a', 'm', 'n', 't'];
export const DIV_SHARE = 0.45;
const NB = ' ';
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const ex = (e) => (String(e).length > 1 ? `{${e}}` : String(e));
export const pw = (v, e) => (e === 1 ? v : `${v}^${ex(e)}`);
const sp = (s) => String(s).replace(/ /g, NB);

function buildItems() {
  const out = [];
  for (let a = 6; a <= 40; a++) for (let b = 2; b <= a - 2; b++) {
    if (a === 4 && b === 2) continue;
    out.push({ a, b, div: a % b === 0 });
  }
  return out;
}
export const ITEMS = buildItems();

export const answer = (it) => it.a - it.b;
export const aria = (it, v) => `${v} בחזקת ${it.a} חלקי ${v} בחזקת ${it.b} שווה ${v} בחזקת משהו. בדיקה: ${v} בחזקת אותו משהו כפול ${v} בחזקת ${it.b} שווה ${v} בחזקת ${it.a}`;

/** a typed box → integer, '' (empty) or NaN (not a whole number) */
export function readInt(s) {
  const t = String(s == null ? '' : s).replace(/[−–]/g, '-').trim();
  if (!t) return '';
  return /^-?\d{1,3}$/.test(t) ? parseInt(t, 10) : NaN;
}

/** check both boxes: { empty } | { note } (not counted) | { ok } | { msg } (counted) */
export function check(it, v, s1, s2) {
  const k1 = readInt(s1), k2 = readInt(s2);
  if (k1 === '' || k2 === '') return { empty: true };
  if (Number.isNaN(k1) || Number.isNaN(k2)) return { note: 'כתבו בכל תיבה מספר שלם: המעריך.' };
  const r = answer(it);
  if (k1 === r && k2 === r) return { ok: true };
  if (k1 !== k2) {
    return { msg: `בשני המקומות בא אותו מעריך: מה שיצא בחילוק הוא מה שכופלים בו בבדיקה. כתבתם [[${k1}]] ו-[[${k2}]].` };
  }
  const k = k1;
  const back = `[[${sp(`${pw(v, k)} · ${pw(v, it.b)} = ${pw(v, k + it.b)}`)}]]`;
  const miss = `${back}, ולא [[${pw(v, it.a)}]].`;
  if (it.a % it.b === 0 && k === it.a / it.b) return { msg: `בדקו בכפל: ${miss} בחילוק חזקות לא מחלקים את המעריכים, מחסרים אותם.` };
  if (k === it.a + it.b) return { msg: `בדקו בכפל: ${miss} בחילוק מחסרים את המעריכים, לא מחברים.` };
  if (k === it.b - it.a) return { msg: `בדקו בכפל: ${miss} חסרו את המכנה מהמונה, לא להפך.` };
  return { msg: `בדקו בכפל: ${miss} כמה צריך להוסיף ל-[[${it.b}]] כדי להגיע ל-[[${it.a}]]?` };
}

/** the two solved lines */
export const solvedDiv = (it, v) => `{${pw(v, it.a)}|${pw(v, it.b)}} = ${pw(v, `${it.a}-${it.b}`)} = ${pw(v, answer(it))}`;
export const solvedMul = (it, v) => `${pw(v, answer(it))} · ${pw(v, it.b)} = ${pw(v, `${answer(it)}+${it.b}`)} = ${pw(v, it.a)}`;

export function lesson() {
  return 'בחילוק חזקות עם אותו בסיס מחסרים את המעריכים. הבדיקה בכפל מחזירה את המונה: מחברים בחזרה את המעריך של המכנה.';
}

/** a deck: ~45% b | a, never the same card twice within 10, never the same letter twice in a row */
export function makeDeck(r = Math.random) {
  const div = ITEMS.filter((it) => it.div);
  const rest = ITEMS.filter((it) => !it.div);
  const seen = [];
  let lastV = null;
  return () => {
    let it;
    do { const pool = r() < DIV_SHARE ? div : rest; it = pool[ri(r, 0, pool.length - 1)]; } while (seen.includes(it));
    seen.push(it);
    if (seen.length > 10) seen.shift();
    let v;
    do v = LETTERS[ri(r, 0, LETTERS.length - 1)]; while (v === lastV);
    lastV = v;
    return { key: `${it.a},${it.b},${v},${r()}`, it, v };
  };
}

export const TEXT = {
  title: 'בודקים בכפל',
  intro: 'השלימו את המעריך בחילוק, ואז את אותו מעריך בתרגיל הכפל שבודק אותו. אם הבדיקה לא יוצאת, משהו בחילוק לא נכון.',
  label: 'השלימו את החילוק ואת הבדיקה',
  checkRow: 'בדיקה בכפל:',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  win: 'כל הכבוד!',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  box1: 'המעריך בתוצאת החילוק',
  box2: 'המעריך בבדיקה בכפל',
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
