/* "מקדם בחזקה שלילית" (qtypes pr-5-3-a), tab "תרגול נוסף" of chapter "5. הכל יחד".
   (k·v^a)^(−m) · c·v^b, where the negative exponent falls on the coefficient too, and the result is simple: r·v^e.
   The student types the coefficient r and the exponent e. Pure logic, no React.
   Tests: node --test src/topics/powers-roots/neg-coef.test.mjs
   Numbers: k 2–5, m 1–3 (m = 2 in half the cards), k^m ≤ 64; a 1–4; r 2–6 with c = r·k^m ≤ 160;
   e 1–5, b = a·m + e ≤ 20. Then (k v^a)^(−m) = (1/k^m)·v^(−a·m) and (1/k^m)·c = r, −a·m + b = e. */

export const LETTERS = ['x', 'y', 'a', 'm', 'n', 't'];
export const M2_SHARE = 0.5;
const NB = ' ';
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const ex = (e) => (String(e).length > 1 ? `{${e}}` : String(e));
export const pw = (v, e) => (e === 1 ? v : `${v}^${ex(e)}`);
const sp = (s) => String(s).replace(/ /g, NB);

function buildItems() {
  const out = [];
  for (let k = 2; k <= 5; k++) for (let m = 1; m <= 3; m++) {
    const km = k ** m;
    if (km > 64) continue;
    for (let a = 1; a <= 4; a++) for (let r = 2; r <= 6; r++) for (let e = 1; e <= 5; e++) {
      const c = r * km, b = a * m + e;
      if (c > 160 || b > 20) continue;
      out.push({ k, m, a, r, e, c, b, km });
    }
  }
  return out;
}
export const ITEMS = buildItems();

export const question = (it, v) => `(${it.k}${pw(v, it.a)})^{-${it.m}} · ${it.c}${pw(v, it.b)}`;
export const aria = (it, v) => `${it.k}${v}${it.a > 1 ? ` בחזקת ${it.a}` : ''}, הכל בחזקת מינוס ${it.m}, כפול ${it.c}${v} בחזקת ${it.b}`;

export function readInt(s) {
  const t = String(s == null ? '' : s).replace(/[−–]/g, '-').trim();
  if (!t) return '';
  return /^-?\d{1,4}$/.test(t) ? parseInt(t, 10) : NaN;
}

/** { empty } | { note } | { ok } | { msg } — the coefficient is judged first */
export function check(it, v, sc, se) {
  const c = readInt(sc), e = readInt(se);
  if (c === '' || e === '') return { empty: true };
  if (Number.isNaN(c) || Number.isNaN(e)) return { note: 'כתבו בכל תיבה מספר שלם: המקדם והמעריך.' };
  if (c === it.r && e === it.e) return { ok: true };
  const { k, m, a, b } = it;
  const kneg = `[[${sp(`${k}^{-${m}} = {1|${it.km}}`)}]]`;
  if (c !== it.r) {
    if (c === it.c * it.km) return { msg: `המעריך השלילי לא כופל ב-[[${it.km}]], הוא מחלק: ${kneg}, ולכן המקדם הוא [[${sp(`{1|${it.km}} · ${it.c}`)}]].` };
    if (c === it.c) return { msg: `גם המקדם [[${k}]] שבסוגריים מקבל את המעריך [[-${m}]]: ${kneg}. אחר כך כופלים ב-[[${it.c}]].` };
    if (m > 1 && it.c % (k * m) === 0 && c === it.c / (k * m)) return { msg: `[[${sp(`${k}^{-${m}}`)}]] אינו [[${sp(`{1|${k} · ${m}}`)}]]: ${kneg}.` };
    if (c === -it.r || c === -it.c * it.km) return { msg: `מעריך שלילי לא הופך את המספר לשלילי: ${kneg}, שבר חיובי.` };
    return { msg: `בדקו את המקדם: ${kneg}, ואז [[${sp(`{1|${it.km}} · ${it.c} = ?`)}]].` };
  }
  const prod = `[[${sp(`(${pw(v, a)})^{-${m}} = ${v}^{-${a * m}}`)}]]`;
  if (e === b + a * m) return { msg: `המקדם נכון. במעריך: ${prod}, ולכן המעריך של [[${v}]] הוא [[${sp(`-${a * m} + ${b}`)}]], לא [[${sp(`${a * m} + ${b}`)}]].` };
  if (m > 1 && (e === b - a - m || e === b + m - a || e === b - (a + m))) return { msg: `המקדם נכון. בחזקה של חזקה כופלים את המעריכים: [[${sp(`${a} · (-${m}) = -${a * m}`)}]], לא מחברים.` };
  return { msg: `המקדם נכון. בדקו את המעריך: ${prod}, ואז [[${sp(`${v}^{-${a * m}} · ${pw(v, b)} = ${v}^?`)}]].` };
}

/** the solved chain: (2x^3)^-2 · 8x^7 = 1/4 x^-6 · 8x^7 = 2x */
export function solvedLine(it, v) {
  return `${question(it, v)} = {1|${it.km}}${v}^{-${it.a * it.m}} · ${it.c}${pw(v, it.b)} = ${it.r}${pw(v, it.e)}`;
}

export const lesson = (it, v) => `בחזקה של מכפלה כל גורם מקבל את המעריך, גם המקדם: [[${sp(`${it.k}^{-${it.m}} = {1|${it.km}}`)}]]. מעריך שלילי במקדם הוא חילוק, לא מספר שלילי.`;

export function makeDeck(r = Math.random) {
  const m2 = ITEMS.filter((it) => it.m === 2);
  const rest = ITEMS.filter((it) => it.m !== 2);
  const seen = [];
  let lastV = null;
  return () => {
    let it;
    do { const pool = r() < M2_SHARE ? m2 : rest; it = pool[ri(r, 0, pool.length - 1)]; } while (seen.includes(it));
    seen.push(it);
    if (seen.length > 10) seen.shift();
    let v;
    do v = LETTERS[ri(r, 0, LETTERS.length - 1)]; while (v === lastV);
    lastV = v;
    return { key: `${it.k},${it.m},${it.a},${it.r},${it.e},${v},${r()}`, it, v };
  };
}

export const TEXT = {
  title: 'מקדם בחזקה שלילית',
  intro: 'פשטו את הביטוי. שימו לב: המעריך השלילי חל גם על המקדם שבסוגריים. כתבו את המקדם ואת המעריך.',
  label: 'פשטו את הביטוי',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  win: 'כל הכבוד!',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  coef: 'המקדם',
  exp: 'המעריך',
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
