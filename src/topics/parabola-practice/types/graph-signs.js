/* "סימנים מהגרף" (qtypes pp-1-1-b), chapter "1. השפעת מקדמים". A drawn parabola y = ax^2 + bx + c (no dots, no
   labels): step 1 the sign of a, step 2 the sign of c. Pure logic, no React. Tests: ./graph-signs.test.mjs
   a ∈ {±½, ±1, ±2}; vertex x xv ∈ −3…3 (≠ 0 in 80% of the draws), |xv| ≤ 2 when |a| = 2; b = −2a·xv (whole);
   c ∈ ±{1…4}; vertex y vy = c − a·xv^2. Window fixed x, y [−5, 5] (both axes always drawn); vy and c at least
   1 unit inside. The 4 sign pairs are equally likely. A "trap" card has the vertex on the other side of the x-axis
   from (0, c) (vy = 0 is not a trap); it is only possible when a·c > 0, and 85% of those cards are traps, so the
   "read c from the vertex" shortcut wins about 1 − 0.5 · 0.85 ≈ 57.5% on step 2 (test ≤ 60%). */
import { fq, pt, ltr, signOpts, pick, deckOf } from './pp-kit.js';

export const TEXT = {
  title: 'סימנים מהגרף',
  label1: `הסימן של ${ltr('a')}`, label2: `הסימן של ${ltr('c')}`,
  head: 'לפניכם הגרף של הפרבולה [[y = ax^2 + bx + c]]. קבעו לפי הגרף את הסימן של [[a]] ואת הסימן של [[c]]',
  lesson: '[[a]] נקרא מכיוון הפתיחה, [[c]] מנקודת החיתוך עם ציר [[y]]',
};
export const TRAP_SHARE = 0.85;      // of the cards with a·c > 0
export const WIN = { x: [-5, 5], y: [-5, 5] };
const fits = (v) => Math.abs(v) <= 4;

export function make(r = Math.random, key = 'g1') {
  const sa = r() < 0.5 ? 1 : -1, sc = r() < 0.5 ? 1 : -1;
  const wantTrap = sa * sc > 0 && r() < TRAP_SHARE;
  for (;;) {
    const A = pick(r, [0.5, 1, 2]);
    const xv = r() < 0.8 ? pick(r, [-3, -2, -1, 1, 2, 3]) : 0;
    if (A === 2 && Math.abs(xv) > 2) continue;
    const a = sa * A, c = sc * (1 + Math.floor(r() * 4));
    const b = -2 * a * xv, vy = c - a * xv * xv;
    if (!fits(vy)) continue;
    const trap = vy !== 0 && Math.sign(vy) !== Math.sign(c);
    if (trap !== wantTrap) continue;
    return { key, a, b, c, xv, vy, trap, sig: `${a}|${b}|${c}` };
  }
}
export const makeDeck = (r = Math.random) => deckOf(make, r, 'g');

export const optsA = signOpts('a');
export const optsC = signOpts('c');
export const rightA = (it) => (it.a > 0 ? 'pos' : 'neg');
export const rightC = (it) => (it.c > 0 ? 'pos' : 'neg');

export const lineA = (it) => (it.a > 0 ? 'הפרבולה פתוחה כלפי מעלה (∪), ולכן [[0 < a]]' : 'הפרבולה פתוחה כלפי מטה (∩), ולכן [[a < 0]]');
export function wrongC(it) {
  if (it.trap) return '[[c]] הוא הגובה שבו הפרבולה חותכת את ציר [[y]], ולא הגובה של הקודקוד';
  return `הפרבולה חותכת את ציר [[y]] בנקודה [[${pt(0, it.c)}]], ${it.c > 0 ? 'מעל הראשית' : 'מתחת לראשית'}`;
}
export const whyC = (it) => `הפרבולה חותכת את ציר [[y]] ב-[[${pt(0, it.c)}]], ולכן [[${it.c > 0 ? '0 < c' : 'c < 0'}]]`;
export const formula = (it) => fq(it.a, it.b, it.c);
export const alt = (it) => `גרף של פרבולה ${it.a > 0 ? 'פתוחה כלפי מעלה' : 'פתוחה כלפי מטה'}, הקודקוד ב-${pt(it.xv, it.vy).replace(/-/g, '−')}, חותכת את ציר y ב-${pt(0, it.c).replace(/-/g, '−')}`;
