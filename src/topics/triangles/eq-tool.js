/* Fixes board #135 / #136 (Sulaiman, 2026-12-05): in "שווה שוקיים › הגובה לבסיס" the two angle practices
   (זווית גובה-שוק, זווית בסיס ממחצית) get an optional "כותבים משוואה" tool, in the style the topic
   already teaches (ch 1 + "זווית חסרה"): write an equation with x for the angle, solve it with the
   operation boxes, then write the answer.
   Pure logic, no React. The student's equation is checked by VALUE with the safe parser of
   ../equation-solver/words.js (no eval): any equivalent correct equation is accepted.
   Tests: node --test src/topics/triangles/eq-tool.test.mjs */
import { parse, evalAst, hasX } from '../equation-solver/words.js';

const PROBES = [1.37, 2.9, 5.11, 7.3, -3.41];
const close = (u, v) => Math.abs(u - v) <= 1e-7 * Math.max(1, Math.abs(u), Math.abs(v));
const clean = (s) => String(s == null ? '' : s)
  .replace(/[‎‏‪-‮⁦-⁩]/g, '')
  .replace(/[°º˚]/g, '')
  .trim();
const bareX = (n) => n.t === 'x' || (n.t === 'grp' && bareX(n.a));

const PARSE_MSG = {
  empty: 'חסר אגף: משני הצדדים של הסימן = צריך להיות ביטוי.',
  letter: 'משתמשים רק ב-x, במספרים ובפעולות חשבון.',
  char: 'יש כאן סימן שאי אפשר להשתמש בו. מותר: מספרים, x, סוגריים, פעולות חשבון וסימן =.',
  xnum: 'את המספר כותבים לפני ה-x: למשל 2x ולא x2.',
  paren: 'בדקו את הסוגריים: כל סוגר שנפתח צריך להיסגר.',
  syntax: 'המשוואה לא כתובה נכון. בדקו שלא חסר מספר או x ליד סימן הפעולה.',
};

/** "x + 50 + 90 = 180" → { ok, L, R } | { ok: false, msg } */
export function parseEq(src) {
  const s = clean(src);
  if (!s) return { ok: false, msg: 'כתבו כאן משוואה.' };
  const parts = s.split('=');
  if (parts.length === 1) return { ok: false, msg: 'במשוואה יש סימן = בין שני אגפים.' };
  if (parts.length > 2) return { ok: false, msg: 'כתבו משוואה אחת, עם סימן = אחד.' };
  const sides = parts.map((p) => (p.trim() ? parse(p) : { ok: false, err: 'empty' }));
  const bad = sides.find((r) => !r.ok);
  if (bad) return { ok: false, msg: PARSE_MSG[bad.err] || PARSE_MSG.syntax };
  return { ok: true, L: sides[0].ast, R: sides[1].ast };
}

/** f(x) = L − R as a·x + b, or null when it is not linear */
function linear(L, R) {
  const f = (x) => evalAst(L, x) - evalAst(R, x);
  const b = f(0), a = f(1) - b;
  if (![a, b].every(Number.isFinite)) return null;
  if (!PROBES.every((x) => { const v = f(x); return Number.isFinite(v) && close(v, a * x + b); })) return null;
  return { a, b };
}

function numbersIn(n, out = []) {
  if (n.t === 'n') out.push(n.v);
  if (n.a) numbersIn(n.a, out);
  if (n.b) numbersIn(n.b, out);
  return out;
}

/** Check the student's equation.
    answer = the angle x stands for; given = the number the question gives (it must be used).
    → { ok: true } | { ok: false, format?: true, msg, hint?: true } */
export function checkAngleEquation(src, { answer, given }) {
  const r = parseEq(src);
  if (!r.ok) return { ok: false, format: true, msg: r.msg };
  const { L, R } = r;
  if (!hasX(L) && !hasX(R)) return { ok: false, format: true, msg: 'במשוואה צריך להופיע x: הזווית שמחפשים.' };
  if ((bareX(L) && !hasX(R)) || (bareX(R) && !hasX(L))) {
    return { ok: false, format: true, msg: 'כאן x כבר לבד, וזו כבר התשובה. כתבו קודם משוואה לפי סכום הזוויות במשולש, ואז פתרו אותה.' };
  }
  const lin = linear(L, R);
  if (!lin) return { ok: false, msg: 'המשוואה לא מתאימה לאיור. בדקו את הזוויות ואת הסכום שלהן.', hint: true };
  if (close(lin.a, 0)) {
    return close(lin.b, 0)
      ? { ok: false, msg: 'המשוואה נכונה לכל x, ולכן אי אפשר למצוא ממנה את x. השתמשו בנתונים מהאיור.' }
      : { ok: false, msg: 'ה-x מתבטל במשוואה הזאת, ולכן אי אפשר למצוא ממנה את x. בדקו את המשוואה.', hint: true };
  }
  if (!close(-lin.b / lin.a, answer)) {
    return { ok: false, msg: 'המשוואה לא מתאימה לאיור. בדקו שכל זווית במקום הנכון, ושהסכום נכון.', hint: true };
  }
  const nums = [...numbersIn(L), ...numbersIn(R)];
  if (!nums.some((v) => close(v, given) || close(v, 2 * given))) {
    return { ok: false, msg: `השתמשו בנתון מהשאלה: ${given}°.`, hint: true };
  }
  return { ok: true };
}

/* The accepted equation as terms for the operation-box solver: each side a list of
   { type: 'x' | 'const', num } (whole numbers), keeping the student's own terms when the side is a
   plain sum like "x + 50 + 90"; a side with brackets or products is collapsed to "a·x + b". */
function sumTerms(n, sign, out) {
  if (n.t === '+') return sumTerms(n.a, sign, out) && sumTerms(n.b, sign, out);
  if (n.t === '-') return sumTerms(n.a, sign, out) && sumTerms(n.b, -sign, out);
  if (n.t === 'neg') return sumTerms(n.a, -sign, out);
  if (n.t === 'n') { out.push({ type: 'const', num: sign * n.v }); return true; }
  if (n.t === 'x') { out.push({ type: 'x', num: sign }); return true; }
  if (n.t === '*' && n.a.t === 'n' && n.b.t === 'x') { out.push({ type: 'x', num: sign * n.a.v }); return true; }
  return false;
}
function sideTerms(n) {
  const out = [];
  if (!sumTerms(n, 1, out)) {
    out.length = 0;
    const b = evalAst(n, 0), a = evalAst(n, 1) - b;
    if (a) out.push({ type: 'x', num: a });
    if (b || !a) out.push({ type: 'const', num: b });
  }
  return out.every((t) => Number.isInteger(t.num) && t.num !== 0) || (out.length === 1 && out[0].num === 0) ? out : null;
}
/** → { left: [...], right: [...] } or null (then the caller uses its own standard equation) */
export function equationTerms(src) {
  const r = parseEq(src);
  if (!r.ok) return null;
  const left = sideTerms(r.L), right = sideTerms(r.R);
  return left && right && left.length && right.length ? { left, right } : null;
}
