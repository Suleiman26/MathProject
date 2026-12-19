/* The shared step "ה-x של הקודקוד" of the chapter-9 types pp-9-1-g and pp-9-1-a (plan-parabola-practice-3.md, shared part).
   A card part: a ∈ {1, −1, 2, −2}, a whole vertex x h, b = −2ah, any c. Step: type h.
   A wrong t: line 1 shows the student's own vertex failing: if the vertex were at t, the values at t − 1 and t + 1 would be
   equal, but y(t + 1) − y(t − 1) = 4a(t − h) ≠ 0 (true for every t ≠ h). Line 2 by kind, fixed order: t = −h (the minus
   of −b / 2a), t = 2h (= −b / a, the 2 of 2a). A typed decimal right next to h (the two values would print the same): one
   plain line instead. Pure logic, no React. Tests: ./vertex-x.test.mjs */
import { ltr, readRows } from './pp-kit.js';
import { same } from '../../statistics/num-check.js';
import { num } from '../../new/core.js';

export const VX = { label: `ה-${ltr('x')} של הקודקוד`, ask: 'מהו ה-[[x]] של הקודקוד?' };
export const vxRows = [{ name: ltr('x =') }];
export const yOf = (q, x) => q.a * x * x + q.b * x + q.c;

/** q = { a, b, c, h }; t ≠ h → the lines of the err message */
export function vxMsg(q, t) {
  const y1 = num(yOf(q, t - 1)), y2 = num(yOf(q, t + 1));
  if (y1 === y2) return ['כאן ה-[[x]] של הקודקוד הוא מספר שלם'];
  const out = [`אם הקודקוד ב-[[x = ${num(t)}]], אז ב-[[x = ${num(t - 1)}]] וב-[[x = ${num(t + 1)}]] יש אותו ערך. אבל שם [[${y1}]] ו-[[${y2}]]`];
  if (same(t, -q.h)) out.push('שימו לב למינוס בנוסחה [[x = {-b|2a}]]');
  else if (same(t, 2 * q.h)) out.push('במכנה יש [[2a]]');
  return out;
}
export function vxCheck(q, vals) {
  const rd = readRows(vals, [`ה-${ltr('x')} של הקודקוד`]);
  if (!rd.nums) return rd;
  return same(rd.nums[0], q.h) ? { ok: [true], msgs: [] } : { ok: [false], msgs: vxMsg(q, rd.nums[0]) };
}
export const vxSolved = (q) => `הקודקוד ב-[[x = ${num(q.h)}]]`;
