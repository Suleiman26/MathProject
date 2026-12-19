/* "ציר משתי נקודות" (qtypes pp-3-1-a), chapter "3. ציר סימטריה" (plan-parabola-practice-2.md + Fable SHOULDs). No
   graph, no formula: points of one parabola (axisCurve, ./pp-kit.js) as chips, in a shuffled order.
     kind 2 (50%): two twins P = (x1, y0), Q = (x2, y0);
     kind 3 (50%): P, Q and R = (x3, y3) on the same curve, x3 ∉ {x1, x2}, x3 ≠ h (so y3 ≠ y0, and neither "the middle
       x" nor "the average of all three" is the axis).
   h whole in 70%, a half in 30%; x ∈ −8…8, |y| ≤ 30. Never x1 = 0, x2 = 0, x1 + x2 = 0, x2 = 3·x1, x1 = 3·x2: then the
   sum, the distance and half the distance (either sign) all differ from h (tested). Step 1: type the axis (answer h).
   Chapters 2–3 never say "קודקוד" (board #140). Pure logic, no React. Tests: ./two-point-axis.test.mjs */
import { axisCurve, yAt, pt, ltr, dist, andDist, shuffle, deckOf, readRows } from './pp-kit.js';
import { same } from '../../statistics/num-check.js';
import { num } from '../../new/core.js';

export const HALF = 0.3;
export const TEXT = {
  title: 'ציר משתי נקודות', label1: 'ציר הסימטריה',
  head: 'בלי גרף: הנקודות האלה נמצאות על אותה פרבולה',
  ask1: 'מהו ציר הסימטריה של הפרבולה?',
  lesson: 'הציר באמצע בין שתי נקודות שבאותו גובה: חצי הדרך מאחת לשנייה',
};
export const rows = [{ name: ltr('x =') }];
const inX = (x) => x >= -8 && x <= 8;

export function make(r = Math.random, key = 'p1') {
  const kind = r() < 0.5 ? 2 : 3;
  const half = r() < HALF;
  for (;;) {
    const h = half ? -7 + Math.floor(r() * 14) + 0.5 : -6 + Math.floor(r() * 13);
    const e = half ? Math.floor(r() * 6) + 0.5 : 1 + Math.floor(r() * 6);
    const x1 = h - e, x2 = h + e;
    if (!inX(x1) || !inX(x2) || x1 === 0 || x2 === 0 || x1 + x2 === 0 || x2 === 3 * x1 || x1 === 3 * x2) continue;
    const c = axisCurve(r, h);
    const y0 = yAt(c, x1);
    if (Math.abs(y0) > 30) continue;
    const pts = [{ x: x1, y: y0, tw: true }, { x: x2, y: y0, tw: true }];
    if (kind === 3) {
      const x3 = -8 + Math.floor(r() * 17);
      if (x3 === x1 || x3 === x2 || x3 === h) continue;
      const y3 = yAt(c, x3);
      if (Math.abs(y3) > 30) continue;
      pts.push({ x: x3, y: y3, tw: false });
    }
    return { key, kind, h, a: c.a, k: c.k, x1, x2, y0, pts: shuffle(r, pts), sig: `${h}|${x1}|${pts.length}|${c.a}|${c.k}` };
  }
}
export const makeDeck = (r = Math.random) => deckOf(make, r, 'p');

const P = (p) => `[[${pt(p.x, p.y)}]]`;
export const chips = (it) => it.pts.map((p) => pt(p.x, p.y));

/** a wrong axis t: (1) the middle of a pair that is not twins, (2) a twin's own x, (3) the two distances */
export function msg(it, t) {
  const tw = it.pts.filter((p) => p.tw).sort((p, q) => p.x - q.x);
  const R = it.pts.find((p) => !p.tw);
  if (R) {
    const pair = tw.find((p) => same(t, (p.x + R.x) / 2));
    if (pair) {
      const [A, B] = [pair, R].sort((p, q) => p.x - q.x);
      return `${P(A)} ו-${P(B)} לא באותו גובה, ולכן הן לא תאומות`;
    }
  }
  const own = tw.find((p) => same(t, p.x));
  if (own) return `[[x = ${num(t)}]] עובר דרך ${P(own)} עצמה, והתאומה שלה רחוקה ממנו ${dist(it.x2 - it.x1)}`;
  const [A, B] = tw;
  return `[[x = ${num(t)}]] רחוק ${dist(Math.abs(t - A.x))} מ-${P(A)} ${andDist(Math.abs(t - B.x))} מ-${P(B)}: הציר באותו מרחק משתי התאומות`;
}
export function check(it, vals) {
  const rd = readRows(vals, ['הציר']);
  if (!rd.nums) return rd;
  return same(rd.nums[0], it.h) ? { ok: [true], msgs: [] } : { ok: [false], msgs: [msg(it, rd.nums[0])] };
}
export const solved = (it) => `ציר הסימטריה: [[x = ${num(it.h)}]], באמצע בין [[${num(it.x1)}]] ל-[[${num(it.x2)}]]`;
