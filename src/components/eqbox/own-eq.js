/* The student's own equation or calculation: is it right, and right for the right reason? (fixes board #224, #227, #237, #241)
   Pure logic, no React. Tests: node --test src/components/eqbox/own-eq.test.mjs

   "35h/2 = 294" can be written in many right forms, and a wrong one may have the right root by chance (h + 277.2 = 294). So an equation is
   not judged by its root, and not by a list of forms, but by its MEANING: every number in it has to be a number of the exercise (or a plain
   factor such as 2 or 180), and the equation has to stay true when the exercise's own numbers change. at[0] is the exercise on the screen,
   at[1…] are other exercises of the same kind; known = what a number may stand for, as functions of the exercise:
     { at: [p0, p1, p2], x: (p) => h, known: [(p) => a, (p) => S, …], letter: 'h',
       names  what is typed instead of the letter and means the same (['PM', 'MP'])
       wrong  [{ x: (p) => …, msg }]: a known slip. The student's equation is right for THIS x, so the message is certainly true
       rule   text, or (what was written) => text: always true, does not give the equation. Shown when nothing else is certain
       note   text for an equation with the right root that does not come from the exercise (yellow, nothing false is said) 
       where  'בציור' / 'בתרגיל': where the numbers stand    done: text for "x = 74" (an answer, not an equation)
       mids   [(p) => …]: for a calculation, a right part of the way (180 − 32 before the division by 2); midText(text of the value) → what now
       unit   '°' after the numbers of a calculation's line } */
import { parse, evalAst, hasX } from '../../topics/equation-solver/words.js';

const near = (a, b) => Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));
/** a number as it is written: no floating tail */
export const D = (v) => String(Math.round(v * 1e4) / 1e4);
const N = (v) => `[[${v}]]`;
const strip = (n) => (n.t === 'grp' ? strip(n.a) : n);

export const TEXT = {
  empty: 'כתבו את המשוואה בתיבה', emptyCalc: 'כתבו כאן את החישוב', noEq: 'במשוואה יש סימן [[=]] בין שני אגפים', two: 'כתבו משוואה אחת, עם סימן [[=]] אחד',
  side: 'חסר אגף: כותבים משהו משני הצדדים של [[=]]', broken: 'משהו לא שלם. בדקו שאחרי כל סימן פעולה יש מספר',
  paren: 'בדקו את הסוגריים: כל סוגר שנפתח צריך להיסגר', char: 'כתבו רק מספרים, סוגריים ופעולות חשבון', zero: 'אי אפשר לחלק ב-[[0]]', only: 'זה רק מספר. כתבו את החישוב עצמו: מספרים ופעולות',
  all: 'המשוואה הזאת נכונה לכל מספר, ולכן אי אפשר למצוא ממנה את [[x]]', again: (t) => `חשבו שוב: התוצאה לא שווה ל-${N(t)}`,
};

/* every number of the tree, and the tree's value when each one is replaced */
function leaves(n, out = []) { if (n.t === 'n') out.push(n); else { if (n.a) leaves(n.a, out); if (n.b) leaves(n.b, out); } return out; }
function valueAt(n, x, of) {
  switch (n.t) {
    case 'n': return of.get(n);
    case 'x': return x;
    case 'grp': return valueAt(n.a, x, of);
    case 'neg': return -valueAt(n.a, x, of);
    case '+': return valueAt(n.a, x, of) + valueAt(n.b, x, of);
    case '-': return valueAt(n.a, x, of) - valueAt(n.b, x, of);
    case '*': return valueAt(n.a, x, of) * valueAt(n.b, x, of);
    default: return valueAt(n.a, x, of) / valueAt(n.b, x, of);
  }
}
/** does "L = R" say x, in every exercise of this kind, for some meaning of its numbers? */
export function means(spec, L, R, x = spec.x) {
  const { at, known } = spec, f0 = (v) => evalAst(L, v) - evalAst(R, v), x0 = x(at[0]);
  if (!near(evalAst(L, x0), evalAst(R, x0))) return false;
  if ((hasX(L) || hasX(R)) && Math.abs(f0(x0 + 1.37)) < 1e-7 && Math.abs(f0(x0 - 2.71)) < 1e-7) return false;    // true for every x: says nothing
  const ls = [...leaves(L), ...leaves(R)], ways = ls.map((l) => [null, ...known.filter((k) => near(k(at[0]), l.v))]);
  if (ls.length > 9) return false;
  const pick = ls.map(() => 0);
  const holds = () => at.every((p) => { const of = new Map(ls.map((l, i) => [l, pick[i] ? ways[i][pick[i]](p) : l.v])), v = x(p), a = valueAt(L, v, of), b = valueAt(R, v, of); return Number.isFinite(a) && near(a, b); });
  for (let tries = 0; tries < 20000; tries++) {
    if (holds()) return true;
    let i = 0; while (i < ls.length && ++pick[i] === ways[i].length) { pick[i] = 0; i += 1; }
    if (i === ls.length) return false;
  }
  return false;
}
/** a number that is not one of the exercise, and not a plain factor */
const PLAIN = [1, 2, 0.5, 90, 180, 360];
const stray = (spec, asts) => asts.flatMap((a) => leaves(a)).find((l) => !PLAIN.includes(l.v) && !spec.known.some((k) => near(k(spec.at[0]), l.v)));

function sides(spec, src) {
  let s = String(src == null ? '' : src).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/°/g, '').replace(/(\d),(\d)/g, '$1.$2').trim();
  for (const n of spec.names || []) s = s.split(n).join(spec.letter || 'x');
  return s.split('=').map((x) => x.trim());
}
const slip = (spec, L, R) => (spec.wrong || []).find((w) => means({ ...spec, known: [...spec.known, ...(w.known || [])] }, L, R, w.x));
const ruleOf = (spec) => (typeof spec.rule === 'function' ? spec.rule() : spec.rule);

/** → { ok: true, eq } | { ok: false, format: true, msg } (a yellow note: nothing wrong was said) | { ok: false, msg }: what SolveInSteps' write.check wants */
export function checkOwn(spec, src) {
  const letter = spec.letter || 'x', note = (msg) => ({ ok: false, format: true, msg }), bad = (msg) => ({ ok: false, msg }), part = sides(spec, src);
  if (part.length === 1) return note(part[0] ? TEXT.noEq : TEXT.empty);
  if (part.length > 2) return note(TEXT.two);
  if (!part[0] || !part[1]) return note(TEXT.side);
  const [l, r] = part.map((p) => parse(p, letter)), err = !l.ok ? l.err : !r.ok ? r.err : null;
  if (err) return note({ paren: TEXT.paren, zero: TEXT.zero }[err] || (['letter', 'char', 'var'].includes(err) ? `כתבו רק מספרים, פעולות חשבון ואת [[${letter}]]` : `${TEXT.broken} או [[${letter}]]`));
  const L = l.ast, R = r.ast;
  if (!hasX(L) && !hasX(R)) return note(`חסר הנעלם: את ${spec.what} מסמנים ב-[[${letter}]]`);
  const lone = (a, b) => strip(a).t === 'x' && strip(b).t === 'n';
  if (lone(L, R) || lone(R, L)) return note(spec.done);
  if (![L, R].every((n) => Number.isFinite(evalAst(n, spec.x(spec.at[0]))))) return note(TEXT.zero);
  if (means(spec, L, R)) return { ok: true, eq: `${part[0]} = ${part[1]}` };
  const f = (v) => evalAst(L, v) - evalAst(R, v), x0 = spec.x(spec.at[0]);
  if ([1.37, 5.11, 23.7].every((v) => near(evalAst(L, v), evalAst(R, v)))) return bad(TEXT.all.replace('[[x]]', `[[${letter}]]`));
  const s = slip(spec, L, R);
  if (s) return bad(s.msg);
  const right = Math.abs(f(x0)) < 1e-7, odd = stray(spec, [L, R]);
  if (odd) { const t = `המספר ${N(D(odd.v))} לא מופיע ${spec.where || 'בתרגיל'}. כתבו את המשוואה מהמספרים שמופיעים ${spec.where || 'בתרגיל'}`; return right ? note(t) : bad(t); }
  return right ? note(spec.note || ruleOf(spec)) : bad(ruleOf(spec));
}

/** a calculation as a line: "180° − 2 · 74°". A plain factor carries no unit */
export function lineOf(n, unit = '', factor = false) {
  switch (n.t) {
    case 'n': return `${D(n.v)}${factor ? '' : unit}`;
    case 'grp': return `(${lineOf(n.a, unit, factor)})`;
    case 'neg': return `-${lineOf(n.a, unit, factor)}`;
    case '*': { const left = leaves(n.a).length === 1 && strip(n.a).v <= 2; return `${lineOf(n.a, unit, factor || left)} * ${lineOf(n.b, unit, factor || !left)}`; }
    case '/': return `${lineOf(n.a, unit, factor)} : ${lineOf(n.b, unit, true)}`;
    default: return `${lineOf(n.a, unit, factor)} ${n.t} ${lineOf(n.b, unit, factor)}`;
  }
}
/** a calculation → { note } | { msg } | { mid: line, text } (a right part of the way) | { line, value } */
export function checkCalc(spec, src) {
  const part = sides(spec, src).filter((p, i, a) => p || i < a.length - 1);      // "180 − 106 =" is fine
  if (!part.length || !part[0]) return { note: TEXT.emptyCalc };
  // "x = 180 − 106" is the same calculation
  if (part.length > 1 && part[0] === (spec.letter || 'x')) part.shift();
  const read = part.map((p) => parse(p)), no = read.find((r) => !r.ok);
  if (no) return { note: no.err === 'paren' ? TEXT.paren : ['letter', 'char'].includes(no.err) ? TEXT.char : TEXT.broken };
  const asts = read.map((r) => r.ast), a = asts[0], v = evalAst(a, 0), X = { t: 'x' }, unit = spec.unit || '';
  if (asts.some((n) => hasX(n))) return { note: TEXT.char };
  if (asts.some((n) => !Number.isFinite(evalAst(n, 0)))) return { note: TEXT.zero };
  if (strip(a).t === 'n') return { note: TEXT.only };
  const line = `${lineOf(a, unit)} = ${D(v)}${unit}`, wrongEnd = asts.slice(1).find((n) => !near(evalAst(n, 0), v));
  const right = means(spec, X, a), mid = !right && (spec.mids || []).find((m) => means(spec, X, a, m));
  if ((right || mid) && wrongEnd) return { msg: TEXT.again(lineOf(wrongEnd, unit)) };
  if (right) return { line, value: D(v) };
  if (mid) return { mid: line, text: spec.midText(`${D(v)}${unit}`) };
  const s = slip(spec, X, a);
  if (s) return { msg: s.msg };
  const odd = stray(spec, [a]), chance = near(v, spec.x(spec.at[0]));
  if (odd) { const t = `המספר ${N(D(odd.v))} לא מופיע ${spec.where || 'בתרגיל'}`; return chance ? { note: t } : { msg: t }; }
  return chance ? { note: spec.note || ruleOf(spec) } : { msg: ruleOf(spec) };
}
