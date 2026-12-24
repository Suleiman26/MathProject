/* Opening brackets in two written steps (fixes board #175, Sulaiman 2026-12-11: "split it into steps:
   1 – open the brackets, writing ALL the terms; 2 – collect like terms. They don't write only the
   coefficients, they write everything!").
   The student types whole expressions. They are read with the EqBox parser (src/components/eqbox/eq-core.js,
   a safe parser, no eval) and compared term by term, as numbers, never as text:
   - step 1 is right when the typed terms are EXACTLY the products that opening the brackets gives (plus every
     term that stood outside the brackets), in any order: the same multiset of (coefficient, power of x).
     The same value with fewer terms means like terms were already collected: a gentle "write them all" note.
   - step 2 is right when the typed expression has the same value as the question AND holds at most one term
     of each kind (x², x, number), in any order.
   Pure logic, no React (./ExpandWork.jsx draws it). Tests: node --test src/topics/new/expand-work.test.mjs */
import { parseEquation } from '../../components/eqbox/eq-core.js';
import { sum } from './core.js';

const SYMS = ['', 'x', 'x^2'];
/** [[c, p], …] (p = power of x) → "3x^2 + 4x - 6x - 8", in the given order */
export const termsText = (terms) => sum(terms.map(([c, p]) => [c, SYMS[p]]));
/** the coefficients [x², x, number] of a list of terms */
export function coefsOf(terms) {
  const c = [0, 0, 0];
  terms.forEach(([k, p]) => { c[2 - p] += k; });
  return c;
}

const MSG = {
  empty: 'כתבו כאן את הביטוי',
  equals: 'כותבים רק את הביטוי, בלי הסימן =',
  char: 'יש כאן סימן שאי אפשר להשתמש בו. מותר: מספרים, [[x]], סוגריים ופעולות חשבון',
  letter: 'משתמשים רק בנעלם [[x]]',
  xnum: 'את המספר כותבים לפני ה-[[x]]: למשל [[2x]] ולא x2',
  paren: 'בדקו את הסוגריים: כל סוגר שנפתח צריך להיסגר',
  power: 'בביטוי הזה החזקה הגבוהה ביותר היא [[x^2]]',
  noX: 'בביטוי צריך להופיע [[x]]',
  brackets: 'בביטוי עוד יש סוגריים. פתחו את כל הסוגריים וכתבו את האיברים שמתקבלים.',
  den: 'בביטוי הזה אין [[x]] במכנה',
  syntax: 'הביטוי לא כתוב נכון. בדקו שלא חסר מספר או [[x]] ליד סימן הפעולה',
};
const PARSE_ERR = { p_char: 'char', p_xnum: 'xnum', p_paren: 'paren', p_pow: 'power', power: 'power', p_noLetter: 'noX', p_nested: 'brackets', p_den: 'den', p_letterDen: 'den', p_piDen: 'char', pi2: 'char', twoLetters: 'letter', div0: 'syntax' };

/** What the student typed → { ok: true, terms: [[c, p], …] in the typed order } | { ok: false, msg } */
export function readTerms(src) {
  const s = String(src == null ? '' : src).replace(/[‎‏‪-‮⁦-⁩]/g, '').trim();
  if (!s) return { ok: false, msg: MSG.empty };
  if (s.includes('=')) return { ok: false, msg: MSG.equals };
  if (/π|pi/i.test(s)) return { ok: false, msg: MSG.char };
  const r = parseEquation(`${s}=0`);
  if (!r.ok) return { ok: false, msg: MSG[PARSE_ERR[r.err]] || MSG.syntax };
  const terms = [];
  for (const it of r.eq.left) {
    if (it.r || (it.q && it.df && it.df.length)) return { ok: false, msg: MSG.den };
    if (it.g || it.q) return { ok: false, msg: MSG.brackets };
    if (it.pi) return { ok: false, msg: MSG.char };
    if (it.p && it.v !== 'x') return { ok: false, msg: MSG.letter };
    terms.push([it.c.n / it.c.d, it.p]);
  }
  return { ok: true, terms };
}

const key = ([c, p]) => `${p}:${Math.round(c * 1e9) / 1e9}`;
/** the terms of `a` that are not matched one-to-one by a term of `b` */
function minus(a, b) {
  const left = b.map(key);
  return a.filter((t) => { const i = left.indexOf(key(t)); if (i < 0) return true; left.splice(i, 1); return false; });
}
/** no x² anywhere: the brackets have only a number in front of them */
export const isLinear = (terms) => terms.every(([, p]) => p < 2);
const sameCoefs = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-9);
const NAME = ['האיברים עם [[x^2]]', 'האיברים עם [[x]]', 'המספרים'];

/**
 * Step 1: the brackets opened, every term written. want = the expected terms [[c, p], …]; expr = the question
 * (a minus right before a bracket adds that rule to the sign message).
 * → { ok: true, terms } | { ok: false, format: true, msg } (a note, not a mistake) | { ok: false, msg } (a mistake)
 */
export function checkExpand(src, want, expr = '') {
  const r = readTerms(src);
  if (!r.ok) return { ok: false, format: true, msg: r.msg };
  const got = r.terms;
  const extra = minus(got, want), missing = minus(want, got);
  if (!extra.length && !missing.length) return { ok: true, terms: got };
  if (sameCoefs(coefsOf(got), coefsOf(want))) {
    // the right value, written differently: like terms already collected (or one product split in two)
    return got.length < want.length
      ? { ok: false, format: true, msg: 'כבר כינסתם איברים דומים. בשלב הזה כותבים את כל האיברים שמתקבלים מפתיחת הסוגריים, כל מכפלה בנפרד. את הכינוס עושים בשלב 2.' }
      : { ok: false, format: true, msg: 'הסכום נכון, אבל אלה לא בדיוק האיברים שיוצאים מפתיחת הסוגריים. בדקו כל מכפלה, וכתבו כל אחת כאיבר אחד.' };
  }
  // a sign error: every wrong term is a right one with the opposite sign
  if (extra.length && extra.length === missing.length && !minus(extra.map(([c, p]) => [-c, p]), missing).length) {
    const before = /-\s*[\dx]*\(/.test(expr) ? ' מינוס שלפני סוגריים הופך את הסימן של כל איבר בתוכם.' : '';
    return { ok: false, msg: `בדקו את הסימן של [[${termsText([extra[0]])}]]. כופלים גם את הסימנים: פלוס כפול מינוס נותן מינוס, ומינוס כפול מינוס נותן פלוס.${before}` };
  }
  if (!extra.length) {
    // a number before each bracket (grade 7, board #182), or brackets × brackets
    if (isLinear(want)) return { ok: false, msg: 'חסרים כאן איברים. המספר שלפני הסוגריים כופל כל אחד מהאיברים שבתוך הסוגריים.' };
    return { ok: false, msg: 'חסרים כאן איברים. כל איבר בסוגריים הראשונים כופל כל איבר בסוגריים השניים, ואיבר שעומד מחוץ לסוגריים מעתיקים כמו שהוא.' };
  }
  if (got.length < want.length) {
    return { ok: false, msg: 'בשלב הזה כותבים את כל האיברים, כל מכפלה בנפרד, בלי לכנס. בדקו גם את החישוב של כל מכפלה.' };
  }
  return { ok: false, msg: `האיבר [[${termsText([extra[0]])}]] לא יוצא מפתיחת הסוגריים כאן. בדקו כל מכפלה: איבר כפול איבר, עם הסימנים.` };
}

/**
 * Step 2: like terms collected. result = the coefficients [x², x, number] of the answer. linear = no x² in the question.
 * → { ok: true, terms } | { ok: false, format: true, msg } | { ok: false, msg }
 */
export function checkCombine(src, result, linear = false) {
  const r = readTerms(src);
  if (!r.ok) return { ok: false, format: true, msg: r.msg };
  const got = r.terms, c = coefsOf(got);
  if (sameCoefs(c, result)) {
    const count = [0, 0, 0];
    got.forEach(([k, p]) => { count[p]++; });
    if (count.some((n) => n > 1) || got.some(([k]) => k === 0)) {
      return { ok: false, format: true, msg: 'הביטוי שווה, אבל עוד יש בו איברים דומים. כנסו אותם, כך שיישאר ' + (linear ? 'איבר אחד עם [[x]] ומספר אחד.' : 'איבר אחד מכל סוג: [[x^2]], [[x]] ומספר.') };
    }
    return { ok: true, terms: got };
  }
  const bad = [0, 1, 2].filter((i) => Math.abs(c[i] - result[i]) > 1e-9);
  if (!linear && bad.length === 1 && bad[0] === 0 && result[0] === 0) {
    return { ok: false, msg: 'בדקו את האיברים עם [[x^2]]: כשמחברים אותם עם הסימנים שלהם, הם מבטלים זה את זה.' };
  }
  const names = bad.map((i) => NAME[i]);
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} ו${names[names.length - 1]}`;
  return { ok: false, msg: `בדקו את ${list}: מחברים את האיברים הדומים, כל אחד עם הסימן שלו.` };
}
