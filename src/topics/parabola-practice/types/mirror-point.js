/* "הנקודה במראה" (qtypes pp-3-1-b), chapter "3. ציר סימטריה" (plan-parabola-practice-2.md + Fable MUST 1, 2, SHOULD).
   The axis x = h (h ∈ ±{1…4}, never 0: else (−x0, y0) would be right) and a point (x0, y0) of the parabola; type its
   twin (2h − x0, y0). 1 ≤ |x0 − h| ≤ 6, x0 ≠ 0, x0 ≠ h/2, 2·x0 ≠ 3h, y0 ∈ −9…9: then (−x0), x0, x0 + 2h, h − x0, h + x0
   and |x0 − h| are never the right x; x0 ≠ 2h, so x0 − 2h is never right either (tested). ON_AXIS: share of cards with the point ON the axis (its own twin):
   0 until Sulaiman answers (Fable MUST 1; the code path and its message are kept and tested).
   Chapters 2–3 never say "קודקוד" (board #140). Pure logic, no React. Tests: ./mirror-point.test.mjs */
import { pt, ltr, dist, deckOf, readRows } from './pp-kit.js';
import { same } from '../../statistics/num-check.js';
import { num } from '../../new/core.js';

export const ON_AXIS = 0;
export const TEXT = { title: 'הנקודה במראה', label1: 'הנקודה התאומה', lesson: 'התאומה באותו גובה ובאותו מרחק מהציר, בצד השני שלו' };
export const NAMES = [`שיעור ה-${ltr('x')}`, `שיעור ה-${ltr('y')}`];
export const rows = NAMES.map((name) => ({ name }));

export function make(r = Math.random, key = 'r1', onAxis = ON_AXIS) {
  const h = (r() < 0.5 ? 1 : -1) * (1 + Math.floor(r() * 4));
  const y0 = -9 + Math.floor(r() * 19);
  const on = r() < onAxis;
  let x0 = h;
  while (!on) {
    x0 = h + (r() < 0.5 ? 1 : -1) * (1 + Math.floor(r() * 6));
    if (x0 !== 0 && 2 * x0 !== h && 2 * x0 !== 3 * h && x0 !== 2 * h) break;   // x0 = 2h: the twin is x = 0 = x0 − 2h
  }
  return { key, h, x0, y0, on, ax: 2 * h - x0, sig: `${h}|${x0}|${y0}` };
}
export const makeDeck = (r = Math.random) => deckOf(make, r, 'r');

export const head = (it) => `ציר הסימטריה של פרבולה הוא [[x = ${num(it.h)}]], והנקודה [[${pt(it.x0, it.y0)}]] נמצאת עליה. מהי הנקודה התאומה שלה?`;

export function msgX(it, v) {
  const P = `[[${pt(it.x0, it.y0)}]]`, e = Math.abs(it.x0 - it.h);
  if (it.on) return `${P} נמצאת על הציר עצמו: כמה היא רחוקה ממנו?`;
  if (same(v, -it.x0)) return `זו ההשתקפות מעבר לציר [[y]], אבל כאן המראה היא הישר [[x = ${num(it.h)}]]`;
  if (same(v, it.x0)) return 'זה שיעור ה-[[x]] של הנקודה הנתונה עצמה. התאומה שלה בצד השני של הציר';
  if (same(v, it.h)) return `[[x = ${num(it.h)}]] הוא הציר עצמו, והתאומה רחוקה ממנו ${dist(e)}`;
  return `[[x = ${num(v)}]] רחוק ${dist(Math.abs(v - it.h))} מהציר, ו-${P} רחוקה ${dist(e)}`;
}
export const MSG_Y = 'תאומות נמצאות באותו גובה: שיעור ה-[[y]] לא משתנה';

/** NumStep check: { empty } | { missing, note } | { ok, msgs } (≤ 2 lines, deduped) */
export function check(it, vals) {
  const rd = readRows(vals, NAMES);
  if (!rd.nums) return rd;
  const ok = [same(rd.nums[0], it.ax), same(rd.nums[1], it.y0)];
  const msgs = [];
  if (!ok[0]) msgs.push(msgX(it, rd.nums[0]));
  if (!ok[1]) msgs.push(MSG_Y);
  return { ok, msgs: [...new Set(msgs)] };
}
export const solved = (it) => `הנקודה התאומה: [[${pt(it.ax, it.y0)}]]`;
