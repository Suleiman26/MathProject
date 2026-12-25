/* SolveInSteps' pure part (./SolveInSteps.jsx): which equation goes into the EqBox, and the solved value as text.
   Tests: node --test src/components/eqbox/solve-steps.test.mjs */
import { parseEquation, isTerm, isInt, letters, checkGoal, add, mul, sub, neg, div, isZero, same, ratDecimal, ZERO } from './eq-core.js';

/** the exact root of an EqBox model that is linear in one letter, or null */
export function rootOf(eq) {
  let a = ZERO, b = ZERO;
  for (const [side, s] of [[eq.left, 1], [eq.right, -1]]) {
    for (const it of side) {
      const ts = isTerm(it) ? [it] : it.g ? it.inner.map((t) => ({ ...t, c: mul(t.c, it.mul) })) : null;
      if (!ts) return null;
      for (const t of ts) {
        if (t.pi || t.p > 1) return null;
        const c = s < 0 ? neg(t.c) : t.c;
        if (t.p) a = add(a, c); else b = add(b, c);
      }
    }
  }
  return isZero(a) ? null : div(sub(ZERO, b), a);
}

const tidy = (s) => String(s == null ? '' : s).replace(/[‒﹣－]/g, '-').replace(/[⋅∙✕]/g, '*').replace(/[:∕]/g, '/').replace(/[Xх]/g, 'x')
  .replace(/(^|[^\d.])\.(\d)/g, '$10.$2');

/** what the tool can solve from this string: { src, root } or null (no equation it reads, nothing left to do,
    or a form it would not show as written, like 1.5(x + 2), whose brackets the tool cannot open) */
function fit(src) {
  const s = tidy(src);
  const r = parseEquation(s);
  if (!r.ok || letters(r.eq).length !== 1 || checkGoal(r.eq)) return null;
  const root = rootOf(r.eq);
  if (!root) return null;
  if (/\d\.\d/.test(s) && [...r.eq.left, ...r.eq.right].some((it) => it.g && !isInt(it.mul))) return null;
  return { src: s, root, brackets: [...r.eq.left, ...r.eq.right].some((it) => it.g && isInt(it.mul)) };
}

/** The equation for the EqBox: the student's own when the tool can show and solve it, else the exercise's own form.
    Both must have the same root (an equation is never swapped for another one).
    → { equation, own: true | false, decimal, brackets: a bracket the student opens } | null */
export function pickEquation(typed, standard) {
  const st = standard ? fit(standard) : null;
  const mine = typed ? fit(typed) : null;
  const got = mine && (!st || same(mine.root, st.root)) ? mine : st;
  return got ? { equation: got.src, own: got === mine, decimal: /\d\.\d/.test(got.src), brackets: got.brackets } : null;
}

/** EqBox's result as the text of an answer box: "6", "-3", "1.25", "7/3" */
export function valueText(r) {
  if (!r || r.kind !== 'value') return '';
  const { n, d } = r.exact;
  if (d === 1) return String(n);
  return ratDecimal(r.exact) ?? `${n}/${d}`;
}

/* For the page's own scrolling in a step that holds the tool: the step's answer box (not a box of the tool), and
   what must stay in sight of the step: its head, or, once the tool is open (taller than a phone), the answer box. */
export const answerBox = (step) => step.querySelector('input:not(.eqb-num):not(.sis-in)');
export const stepHead = (step) => (step.querySelector('.sis.is-open') && answerBox(step)) || step;
