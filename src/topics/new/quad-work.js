/* Quadratic inequality, step by step (fixes board #118, Sulaiman): before the student writes the
   solution, they mark it on the graph of the parabola. Pure logic, no React (tested in new.test.mjs);
   the screen is ./QuadWork.jsx, the questions come from chapters/equations/quad-inequality.js.

   A question carries  quad: { mode, A, r1, r2, op, expr? , x?, y? }
     mode  'algebra' → 1. the roots  2. the parabola's shape  3. mark on a sketch  4. write
           'graph'   → the graph is given: 1. mark on it  2. write
     A     the coefficient of x² (its sign decides the shape); r1 < r2 the roots
     op    '<' | '<=' | '>' | '>='   (the inequality is  expression op 0)
     expr  the expression, math text (algebra)       x, y  the grid window (graph)

   The marked range: which of the three parts of the x-axis are chosen (left of r1, between the roots,
   right of r2) and which roots are filled (= belong to the solution).
   The written answer, only the textbook forms (Sulaiman, board #63/#39: "<" / "≤"):
     in:   a ⟨<|≤⟩ x ⟨<|≤⟩ b          out:  x ⟨<|≤⟩ a  או  x ⟨>|≥⟩ b                              */

export const strictOf = (op) => op.length === 1;
/** 'in' = between the roots, 'out' = on both sides of them */
export const shapeOf = (A, op) => ((A > 0) === op.startsWith('<') ? 'in' : 'out');
export const PARTS = ['left', 'mid', 'right'];

/** the marking that is right: the parts of the axis, and whether the roots are filled */
export function expectedMark({ A, op }) {
  const shape = shapeOf(A, op);
  return { parts: shape === 'in' ? ['mid'] : ['left', 'right'], filled: !strictOf(op) };
}

/** mark = { parts: Set|array of 'left'|'mid'|'right', filled: { r1: bool, r2: bool } }
    → 'ok' | 'empty' | 'parts' | 'filled' */
export function checkMark(quad, mark) {
  const got = [...(mark.parts || [])];
  if (!got.length) return 'empty';
  const want = expectedMark(quad);
  if (got.length !== want.parts.length || !want.parts.every((p) => got.includes(p))) return 'parts';
  const f = mark.filled || {};
  if (!!f.r1 !== want.filled || !!f.r2 !== want.filled) return 'filled';
  return 'ok';
}

/** the roots typed in two boxes, any order → 'ok' | 'missing' | 'format' | 'err' */
export function checkRoots(quad, a, b, parse) {
  if (!String(a).trim() || !String(b).trim()) return 'missing';
  const x = parse(a), y = parse(b);
  if (x === null || y === null) return 'format';
  const got = [x, y].sort((p, q) => p - q);
  return Math.abs(got[0] - quad.r1) < 1e-9 && Math.abs(got[1] - quad.r2) < 1e-9 ? 'ok' : 'err';
}

/** w = { shape: 'in'|'out', a, b (typed text), s1, s2 (signs) }
    → 'ok' | 'missing' | 'format' | 'shape' | 'order' | 'numbers' | 'signs' */
export function checkWrite(quad, w, parse) {
  if (!w.shape || !String(w.a).trim() || !String(w.b).trim() || !w.s1 || !w.s2) return 'missing';
  const a = parse(w.a), b = parse(w.b);
  if (a === null || b === null) return 'format';
  if (w.shape !== shapeOf(quad.A, quad.op)) return 'shape';
  if (Math.abs(a - quad.r2) < 1e-9 && Math.abs(b - quad.r1) < 1e-9) return 'order';
  if (Math.abs(a - quad.r1) > 1e-9 || Math.abs(b - quad.r2) > 1e-9) return 'numbers';
  const strict = strictOf(quad.op);
  const okSign = (s) => (strict ? s.length === 1 : s.length === 2);
  return okSign(w.s1) && okSign(w.s2) ? 'ok' : 'signs';
}

/** the signs each place of the written answer offers */
export const SIGNS = { in: [['<', '<='], ['<', '<=']], out: [['<', '<='], ['>', '>=']] };

/** a built answer as math text (for the solution line and the tests) */
export function writeStr({ shape, a, b, s1, s2 }) {
  return shape === 'in' ? `${a} ${s1} x ${s2} ${b}` : `x ${s1} ${a} או x ${s2} ${b}`;
}
