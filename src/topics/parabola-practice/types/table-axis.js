/* "ציר מטבלה" (qtypes pp-3-1-c), chapter "3. ציר סימטריה" (plan-parabola-practice-2.md + Fable MUST 1–3). A table of
   6 consecutive x and the values of a parabola (axisCurve, ./pp-kit.js: no formula is ever shown in chapter 3).
   Two kinds, the kind drawn FIRST and every retry inside it (Fable MUST 2), 50 / 50:
     A  the axis h is a whole column 1…4 of 0…5 (never an edge: its twins are in the table);
     B  h = a half between columns 0/1, 1/2, 3/4 or 4/5 (never 2/3, the table's centre), so the table is never symmetric
        and "the x of the smallest (∪) / largest (∩) value" wins only on kind A cards (≈ 50%).
   Step 1: type the axis (answer h, "1.5" / "1,5"). Step 2: the y at X outside the table whose twin 2h − X is in it;
   that twin is an INNER column whenever one exists (Fable MUST 3: "copy the edge column" then wins only on kind A
   cards with h at column 2 / 3, ≈ 25%). Every |y| ≤ 30. Chapters 2–3 never say "קודקוד" (board #140).
   Pure logic, no React. Tests: ./table-axis.test.mjs */
import { axisCurve, yAt, pick, ltr, dist, deckOf, readRows } from './pp-kit.js';
import { same } from '../../statistics/num-check.js';
import { num } from '../../new/core.js';

export const KIND_A = 0.5;
export const COLS = 6;
export const TEXT = {
  title: 'ציר מטבלה', label1: 'ציר הסימטריה', label2: 'ערך מחוץ לטבלה',
  head: 'בטבלה ערכים של פרבולה. מצאו בה ערכים שווים.',
  ask1: 'מהו ציר הסימטריה של הפרבולה?',
  lesson: 'שתי נקודות עם אותו ערך הן תאומות: הציר עובר בדיוק באמצע ביניהן',
};
export const rows1 = [{ name: ltr('x =') }];
export const rows2 = [{ name: ltr('y =') }];

export function make(r = Math.random, key = 't1') {
  const kind = r() < KIND_A ? 'A' : 'B';
  const ci = pick(r, kind === 'A' ? [1, 2, 3, 4] : [0, 1, 3, 4]);   // drawn before the retries too: column 2 / 3 stays ¼
  for (;;) {
    const s = -5 + Math.floor(r() * 7);                      // x from s to s + 5, s ∈ −5…1
    const h = kind === 'A' ? s + ci : s + ci + 0.5;
    const c = axisCurve(r, h);
    const xs = Array.from({ length: COLS }, (_, i) => s + i);
    const ys = xs.map((x) => yAt(c, x));
    if (ys.some((y) => Math.abs(y) > 30)) continue;
    const cands = [];
    for (let tc = 0; tc < COLS; tc++) {
      const X = 2 * h - xs[tc];
      if (X < s || X > s + COLS - 1) cands.push({ tc, X });
    }
    const inner = cands.filter((o) => o.tc > 0 && o.tc < COLS - 1);
    const { tc, X } = pick(r, inner.length ? inner : cands);
    return { key, kind, s, ci, h, a: c.a, k: c.k, w: c.w, xs, ys, tc, X, Y: ys[tc], sig: `${s}|${h}|${c.a}|${c.k}|${X}` };
  }
}
export const makeDeck = (r = Math.random) => deckOf(make, r, 't');

const col = (it, x) => it.xs.indexOf(x);
/** the equal pair nearest the axis (lit in the table once step 1 is over) */
export const nearPair = (it) => (it.kind === 'A' ? [it.ci - 1, it.ci + 1] : [it.ci, it.ci + 1]);

/** step 1, a wrong axis t: a mirror pair about t inside the table (nearest to t), its two values differ */
export function msg1(it, t) {
  const two = Math.round(2 * t * 1e6) / 1e6;
  if (Number.isInteger(two)) {
    for (let c = Math.ceil(t) - 1; c >= it.s; c--) {
      const m = two - c;
      if (m === c || col(it, c) < 0 || col(it, m) < 0) continue;
      return `אם הציר הוא [[x = ${num(t)}]], ב-[[x = ${num(c)}]] וב-[[x = ${num(m)}]] צריך להיות אותו ערך, אבל בטבלה [[${it.ys[col(it, c)]}]] ו-[[${it.ys[col(it, m)]}]]`;
    }
  }
  return `[[x = ${num(t)}]] לא נמצא באמצע בין שני ערכים שווים בטבלה`;
}
export function check1(it, vals) {
  const rd = readRows(vals, ['הציר']);
  if (!rd.nums) return rd;
  return same(rd.nums[0], it.h) ? { ok: [true], msgs: [] } : { ok: [false], msgs: [msg1(it, rd.nums[0])] };
}
export const solved1 = (it) => `ציר הסימטריה: [[x = ${num(it.h)}]]`;

export const ask2 = (it) => `[[x = ${num(it.X)}]] לא בטבלה. מה ה-[[y]] של הפרבולה שם?`;
export const farLine = (it) => `[[x = ${num(it.X)}]] רחוק ${dist(Math.abs(it.X - it.h))} מהציר [[x = ${num(it.h)}]]: התאומה שלו באותו מרחק, בצד השני`;
/** step 2, a wrong y: if it is in the table, where (their number, not the answer), then the distance line */
export function msg2(it, v) {
  const out = [];
  const c = it.ys.findIndex((y) => same(y, v));
  if (c >= 0) {
    const x = it.xs[c], e = Math.abs(x - it.h);
    out.push(e === 0
      ? `[[${num(v)}]] הוא הערך ב-[[x = ${num(x)}]], על הציר עצמו`
      : `[[${num(v)}]] הוא הערך ב-[[x = ${num(x)}]], שרחוק ${dist(e)} מהציר`);
  }
  out.push(farLine(it));
  return out;
}
export function check2(it, vals) {
  const rd = readRows(vals, ['הערך']);
  if (!rd.nums) return rd;
  return same(rd.nums[0], it.Y) ? { ok: [true], msgs: [] } : { ok: [false], msgs: msg2(it, rd.nums[0]) };
}
export const solved2 = (it) => `ב-[[x = ${num(it.X)}]] הערך [[${num(it.Y)}]], כמו ב-[[x = ${num(it.xs[it.tc])}]] שבאותו מרחק מהציר`;
