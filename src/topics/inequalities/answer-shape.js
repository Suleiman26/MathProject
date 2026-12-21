/* "איזו תשובה תצא?" (qtypes ineq-4-1-f "איזו צורה תהיה לתשובה?"), chapter "4. אי-שוויון ריבועי" (sort plan 2026-12-21).
   Quadratic inequalities, not solved: only what KIND of answer comes out. Four boxes in the chapter's own words: between the roots,
   on both sides of the roots, every number, no solution. His fifth box ("one number") is the live type "כל מספר או אף מספר", so
   no card here ever has exactly one root (test).
   Cards: two roots  x^2 - 9 · 9 - x^2 · -x^2 + 9 · x(x - 5) · x^2 + 5x · 5x - x^2 · (x - 2)(x + 3) (the long one: at most one, "<" / ">"
   only, and then the round has 5 cards, not 6: a phone);  no roots  x^2 + 4 · -x^2 - 4 (1–2 of them, so a box may stay empty).
   Traps, in every round: "<" → between the roots (a frowning parabola fails it); "a minus somewhere → frowning" (a smiling card with
   a minus); "no minus in front → smiling" (9 - x^2).
   Pure logic, no React. Tests: node --test src/topics/inequalities/answer-shape.test.mjs */
import { ri, pick, shuffle, firstFixed, num, holdsOp } from './iq-kit.js';
import { poly, factor } from '../new/core.js';

export const TEXT = {
  title: 'איזו תשובה תצא?', label: 'מיון אי-השוויונות', ask: 'איך תיראה התשובה? מיינו בלי לפתור עד הסוף',
  lesson: 'קודם בודקים אם יש שורשים. אחר כך: האם הפרבולה ישרה (מחייכת) או הפוכה (עצובה), והאם מחפשים מעל הציר או מתחתיו',
};
export const BOXES = [{ id: 'in', title: 'בין השורשים' }, { id: 'sides', title: 'משני צדי השורשים' }, { id: 'all', title: 'כל מספר' }, { id: 'none', title: 'אין פתרון' }];

/** a(x - r1)(x - r2) as written, or a(x^2 + n) with roots: null */
const FAM = {
  SQ: (r) => { const k = ri(r, 1, 7); return { a: 1, roots: [-k, k], expr: `x^2 - ${k * k}` }; },
  QS: (r) => { const k = ri(r, 1, 7); return { a: -1, roots: [-k, k], expr: `${k * k} - x^2` }; },
  NQ: (r) => { const k = ri(r, 1, 7); return { a: -1, roots: [-k, k], expr: `-x^2 + ${k * k}` }; },
  PR: (r) => { const p = pick(r, [-1, 1, 1, 1]) * ri(r, 1, 9); return { a: 1, roots: [Math.min(0, p), Math.max(0, p)], expr: `x${factor(-p)}`, open: true }; },
  XQ: (r) => { const p = pick(r, [-1, 1, 1, 1]) * ri(r, 2, 9); return { a: 1, roots: [Math.min(0, p), Math.max(0, p)], expr: poly([1, -p, 0]) }; },
  QX: (r) => { const p = ri(r, 2, 9); return { a: -1, roots: [0, p], expr: `${p}x - x^2` }; },
  LL: (r) => { for (;;) { const p = ri(r, -7, 7), q = ri(r, -7, 7); if (p && q && p !== q && p + q) return { a: 1, roots: [Math.min(p, q), Math.max(p, q)], expr: factor(-p) + factor(-q), open: true, long: true }; } },
  UP: (r) => { const n = ri(r, 1, 9); return { a: 1, n, roots: null, expr: `x^2 + ${n}` }; },
  DN: (r) => { const n = ri(r, 1, 9); return { a: -1, n, roots: null, expr: `-x^2 - ${n}` }; },
};
const OPS = ['<', '<=', '>', '>='];
export function card(q, op) {
  const own = (q.a > 0) === op.startsWith('>');            // the sign asks for the side the parabola opens to
  return { ...q, op, math: `${q.expr} ${op} 0`, box: q.roots ? (own ? 'sides' : 'in') : own ? 'all' : 'none', note: q.roots ? `השורשים: [[${q.roots.map(num).join(', ')}]]` : 'אין שורשים' };
}
const round = (key, cards) => ({ key, cards: cards.map((c, i) => ({ ...c, id: `k${i}` })), sig: cards.map((c) => c.math).sort().join('|') });
const frownsQuietly = (c) => !!c.roots && c.a < 0 && !c.expr.startsWith('-');
const smilesWithMinus = (c) => c.a > 0 && c.expr.includes('-');

export function make(r = Math.random, key = 'w1') {
  for (;;) {
    const long = r() < 1 / 3, n = long ? 5 : 6, bare = pick(r, [1, 2, 2]);
    const fams = [...(long ? ['LL'] : []), ...Array.from({ length: bare }, () => pick(r, ['UP', 'DN']))];
    while (fams.length < n) fams.push(pick(r, ['SQ', 'SQ', 'QS', 'QS', 'NQ', 'PR', 'PR', 'XQ', 'QX', 'QX']));
    const out = fams.map((f) => card(FAM[f](r), pick(r, f === 'LL' ? ['<', '>'] : OPS)));
    if (new Set(out.map((c) => c.expr)).size < n) continue;
    const count = (f) => out.filter(f).length, inn = count((c) => c.box === 'in'), sides = count((c) => c.box === 'sides'), frown = count((c) => c.a < 0), eq = count((c) => c.op.length === 2);
    if (inn < 1 || sides < 1 || inn > 3 || sides > 3 || frown < 2 || frown > n - 2 || eq < 2 || eq > n - 2) continue;
    const q = count(frownsQuietly), m = count(smilesWithMinus);
    if (!q || !m || q + m < n - 2) continue;
    return round(key, shuffle(r, out));
  }
}
/** Sulaiman's example; his two long cards (x - 2)(x + 3) > 0 and -(x - 2)(x + 3) < 0 are here x^2 - 9 > 0 and 9 - x^2 < 0 */
export const FIXED = [(key) => round(key, [
  card({ a: 1, roots: [-3, 2], expr: '(x - 2)(x + 3)', open: true, long: true }, '<'), card({ a: 1, roots: [-3, 3], expr: 'x^2 - 9' }, '>'),
  card({ a: 1, n: 1, roots: null, expr: 'x^2 + 1' }, '>'), card({ a: 1, n: 1, roots: null, expr: 'x^2 + 1' }, '<'), card({ a: -1, roots: [-3, 3], expr: '9 - x^2' }, '<'),
])];
export function makeDeck(r = Math.random) {
  let n = 0;
  return firstFixed(() => make(r, `w${++n}`), FIXED);
}

const LOOK = { '<': 'מתחת לציר ה-[[x]]', '<=': 'מתחת לציר ה-[[x]] או עליו', '>': 'מעל ציר ה-[[x]]', '>=': 'מעל ציר ה-[[x]] או עליו' };
/** never the name of the right box (4 boxes) */
export function why(c, said) {
  if (c.roots) {
    if (said === 'all' || said === 'none') return `לביטוי יש שני שורשים, [[${num(c.roots[0])}]] ו-[[${num(c.roots[1])}]], ולכן הוא גם חיובי וגם שלילי`;
    const sign = c.a > 0 ? 'אין מינוס' : 'יש מינוס';
    return `${c.open ? 'כשפותחים סוגריים, ' : ''}לפני [[x^2]] ${sign}: הפרבולה ${c.a > 0 ? 'ישרה (מחייכת)' : 'הפוכה (עצובה)'}, ומחפשים איפה היא ${LOOK[c.op]}`;
  }
  if (said === 'in' || said === 'sides') return 'הריבוע [[x^2]] אף פעם לא שלילי, ולכן הביטוי אף פעם לא שווה [[0]]: אין שורשים';
  const v = c.a * c.n;
  return `כאשר [[x = 0]] הביטוי שווה [[${v}]], ואי-השוויון [[${v} ${c.op} 0]] ${holdsOp(v, c.op, 0) ? 'נכון' : 'לא נכון'}`;
}
export const spec = (it) => ({ cards: it.cards, boxes: BOXES, why, layout: 'rows' });
