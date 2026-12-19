/* Reading a typed algebraic expression for ExprStep (./ExprStep.jsx). Pure logic, no React.
   Uses the proven parser of the equation-solver words chapter (src/topics/equation-solver/words.js: parse, evalAst,
   sameValue, hasX, errText; any equivalent form is accepted: "-2+3x", "3·x−2", "x*3-2", "3(x+2)" = "3x+6").
   Usage (a type's own check, then <ExprStep check={…}/>):
     import { readExpr, same, constDiff, hasX, niceValue } from '@/components/expr-step/expr-read';
     const r = readExpr(typed);            // { empty } | { note } (not a try: a yellow note) | { ast }
     if (r.ast && same(r.ast, '3x - 2')) … // by value, at 7 non-whole points
   A leading "y =", "f(x) =" and one leading "+" are dropped before parsing (Fable: both gave "equals" / "syntax").
   Tests: node --test src/components/expr-step/expr-read.test.mjs */
import { parse, evalAst, sameValue, hasX, errText } from '../../topics/equation-solver/words.js';

export { evalAst, hasX };

const BIDI = /[‎‏‪-‮⁦-⁩]/g;
const PREFIX = /^(?:y|f\s*\(\s*[xх]\s*\))\s*=\s*/i;

/** a constant division by zero anywhere ("x/0", "3/(2-2)") */
function dividesByZero(n) {
  if (n.t === '/' && !hasX(n.b) && Math.abs(evalAst(n.b, 1)) < 1e-12) return true;
  return (!!n.a && dividesByZero(n.a)) || (!!n.b && dividesByZero(n.b));
}

/** what the student typed → { empty } | { note, err } | { ast } */
export function readExpr(s) {
  let t = String(s == null ? '' : s).replace(BIDI, '').trim();
  if (!t) return { empty: true };
  t = t.replace(PREFIX, '').replace(/^\+\s*/, '');
  if (!t) return { err: 'empty', note: errText('empty') };
  const r = parse(t);
  if (!r.ok) return { err: r.err, note: errText(r.err) };
  if (dividesByZero(r.ast)) return { err: 'zero', note: errText('zero') };
  return { ast: r.ast };
}

const ASTS = new Map();
const astOf = (e) => {
  if (typeof e !== 'string') return e;
  if (!ASTS.has(e)) { const r = parse(e); if (!r.ok) throw new Error(`bad expression: ${e}`); ASTS.set(e, r.ast); }
  return ASTS.get(e);
};
/** same value for every x tried; b may be a text ("3(x + 2)") or an ast */
export const same = (a, b) => sameValue(astOf(a), astOf(b));

const POINTS = [1.37, 2.9, 5.11, 7.3, 11.83, 23.7, -3.41];
/** a and b differ by the same non-zero number everywhere (the x part right, the number wrong) */
export function constDiff(a, b) {
  const A = astOf(a), B = astOf(b);
  let d = null;
  for (const x of POINTS) {
    const u = evalAst(A, x) - evalAst(B, x);
    if (!Number.isFinite(u)) return false;
    if (d === null) d = u; else if (Math.abs(u - d) > 1e-7 * Math.max(1, Math.abs(d))) return false;
  }
  return d !== null && Math.abs(d) > 1e-9;
}

/** the expression's value at x as a short text ("14", "-2.5"), or null when it is not a number or needs more than
    2 decimals (Fable: "x/3" at 4 must never print 1.333…) */
export function niceValue(a, x) {
  const v = evalAst(astOf(a), x);
  if (!Number.isFinite(v)) return null;
  const r = Math.round(v * 100) / 100;
  if (Math.abs(v - r) > 1e-9 || Math.abs(r) > 1e6) return null;
  return String(Object.is(r, -0) ? 0 : r);
}
