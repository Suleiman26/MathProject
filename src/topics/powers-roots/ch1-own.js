/* The two exercises of chapter "1. הבנת חזקות" (Topic.jsx, tabs א and ב), fixes board #195 and #197. Pure logic, no React.
   Screen: ./Ch1Own.jsx. Tests: node --test src/topics/powers-roots/ch1-own.test.mjs
   א. זיהוי בסיס ומעריך: the same numbers as before (a power: base 2–12, exponent 2–9; a repeated product: base 2–9,
      exponent 2–6), plus the way it is read aloud, "5 בחזקת 3" (taught in the lesson above the tabs). The base never equals
      the exponent, so swapping the two is always a mistake that can be seen.
   ב. חישוב חזקה: only "4² = ?", always with a drawing of small squares: every item is small enough to draw
      (4² = a 4 × 4 square, 4³ = four of them, 4⁴ = four rows of those). Biggest: 256 squares. */
export const intOf = (t) => { const v = String(t ?? '').replace(/[−–]/g, '-').replace(/\s+/g, ''); return /^-?\d+$/.test(v) ? parseInt(v, 10) : NaN; };
const between = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (rnd, list) => list[between(rnd, 0, list.length - 1)];

/* ── א. base and exponent ── */
export const FORMS = ['pow', 'prod', 'words'];
/** the first exercise is a plain power; then never the same form twice in a row */
export function nextBase(prev, rnd = Math.random) {
  const form = prev ? pick(rnd, FORMS.filter((f) => f !== prev.form)) : 'pow';
  let base, exp;
  do {
    base = form === 'prod' ? between(rnd, 2, 9) : between(rnd, 2, 12);
    exp = form === 'prod' ? between(rnd, 2, 6) : between(rnd, 2, 9);
  } while (base === exp || (prev && prev.base === base && prev.exp === exp));
  return { form, base, exp };
}
export const askBase = (ex) => (ex.form === 'prod' ? 'רוצים לכתוב את הכפל הזה כחזקה. מה יהיה הבסיס ומה יהיה המעריך?' : 'מה הבסיס ומה המעריך?');
const WHERE = {
  pow: { base: 'הבסיס הוא המספר שכתוב בגדול', exp: 'המעריך הוא המספר שכתוב בקטן, למעלה' },
  prod: { base: 'הבסיס הוא המספר שחוזר בכפל', exp: 'המעריך אומר כמה פעמים המספר מופיע בכפל. ספרו שוב' },
  words: { base: 'הבסיס הוא המספר שלפני המילה ״בחזקת״', exp: 'המעריך הוא המספר שאחרי המילה ״בחזקת״' },
};
/** → { ok } | { note, at } (nothing counted) | { msg, bad: [base?, exponent?] } */
export function checkBase(ex, b, e) {
  const filled = [b, e].map((t) => String(t ?? '').trim() !== '');
  if (!filled[0] || !filled[1]) {
    const at = filled[0] ? 1 : 0;
    return { note: !filled[0] && !filled[1] ? 'כתבו את הבסיס ואת המעריך' : at ? 'כתבו גם את המעריך' : 'כתבו גם את הבסיס', at };
  }
  const x = intOf(b), y = intOf(e), W = WHERE[ex.form];
  if (Number.isNaN(x) || Number.isNaN(y)) return { note: 'כתבו בכל תיבה מספר אחד', at: Number.isNaN(x) ? 0 : 1 };
  const bad = [x !== ex.base, y !== ex.exp];
  if (!bad[0] && !bad[1]) return { ok: true };
  if (x === ex.exp && y === ex.base) return { bad, msg: 'החלפתם ביניהם. הבסיס הוא המספר שכופלים, והמעריך אומר כמה פעמים כופלים אותו' };
  if (!bad[0]) {
    const calc = y === ex.base * ex.exp || y === ex.base ** ex.exp;
    return { bad, msg: calc ? 'הבסיס נכון. לא צריך לחשב: המעריך אומר רק כמה פעמים כופלים את הבסיס' : `הבסיס נכון. ${W.exp}` };
  }
  if (!bad[1]) return { bad, msg: `המעריך נכון. ${W.base}` };
  return { bad, msg: `${W.base}. ${W.exp}` };
}

/* ── ב. the value of a power, with a drawing ── */
export const POWERS = [
  ...[2, 3, 4, 5, 6, 7, 8, 9, 10].map((b) => [b, 2]),
  ...[2, 3, 4, 5].map((b) => [b, 3]),
  ...[2, 3, 4].map((b) => [b, 4]),
  ...[2, 3].map((b) => [b, 5]), [2, 6],
].map(([base, exp]) => ({ base, exp, ans: base ** exp }));
/** the first one is a plain square; then any other */
export function nextCalc(prev, rnd = Math.random) {
  const pool = prev ? POWERS.filter((p) => p.base !== prev.base || p.exp !== prev.exp) : POWERS.filter((p) => p.exp === 2 && p.base >= 3 && p.base <= 6);
  return pick(rnd, pool);
}
export const product = (ex) => Array.from({ length: ex.exp }, () => ex.base).join(' · ');
export function checkCalc(ex, t) {
  const { base, exp, ans } = ex;
  if (!String(t ?? '').trim()) return { note: 'כתבו את התוצאה' };
  const v = intOf(t);
  if (Number.isNaN(v)) return { note: 'כתבו מספר אחד' };
  if (v === ans) return { ok: true };
  if (v === base * exp) return { msg: `[[${base}^{${exp}}]] זה לא [[${base} · ${exp}]]. כופלים את ${base} בעצמו: [[${product(ex)}]]` };
  if (exp > 2 && v === base ** (exp - 1)) return { msg: `עצרתם מוקדם מדי. המספר ${base} מופיע בכפל ${exp} פעמים` };
  if (v === base ** (exp + 1)) return { msg: `כפלתם פעם אחת יותר מדי. המספר ${base} מופיע בכפל ${exp} פעמים` };
  if (exp === 2) return { msg: `היעזרו בציור: ${base} שורות, ובכל שורה ${base} ריבועים` };
  return { msg: `כפלו צעד אחר צעד: קודם [[${base} · ${base}]], ואת התוצאה כפלו שוב ב-[[${base}]]${exp > 3 ? ', וכן הלאה' : ''}` };
}
/** the drawing: exponent 1 = a row of n squares, 2 = n rows, 3 = n such squares side by side, 4 = n rows of those …
    → { w, h, cells: [[x, y]] } in units where one small square is 10 wide */
export function squares(base, exp) {
  let w = 10, h = 10, cells = [[0, 0]];
  for (let k = 1; k <= exp; k++) {
    const gap = k <= 2 ? 1.5 : k <= 4 ? 6 : 14, next = [];
    for (let i = 0; i < base; i++) for (const [x, y] of cells) next.push(k % 2 ? [x + i * (w + gap), y] : [x, y + i * (h + gap)]);
    cells = next;
    if (k % 2) w = base * w + (base - 1) * gap; else h = base * h + (base - 1) * gap;
  }
  return { w, h, cells };
}
