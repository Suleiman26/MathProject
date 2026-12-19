/* "הערך הקטן ביותר" (qtypes pp-4-1-b), chapter "4. קודקוד מגרף" (plan-parabola-practice-2.md + Fable MUST).
   The graph of y = a(x − h)^2 + k (a ∈ {±1, ±2, ±½}, h ∈ ±{1…3}, k ∈ ±{1…4}, h ≠ k) with a dot at the vertex, no label.
   Window (batch-1 MUST): x [h − 4, h + 4] (x = 0 at least 1 unit inside); y for ∪ from min(k − 2, −1) 9 units up, for ∩
   from max(k + 2, 1) 9 units down (y = 0 and the dot at least 1 unit inside).
   Step 1: type the smallest (∪) / largest (∩) value: k. Step 2 (Fable MUST): which values the function takes, 2×2 of
   side × strict with the SAME k: k ≤ y, k < y, y ≤ k, y < k. Exactly one is true on every card (k itself is taken at
   the vertex). Only "<" and "≤" (never ">" / "≥"). Pure logic, no React. Tests: ./min-value.test.mjs */
import { fq, pt, ltr, pick, shuffle, deckOf, readRows } from './pp-kit.js';
import { same } from '../../statistics/num-check.js';
import { num } from '../../new/core.js';

export const TEXT = {
  title: 'הערך הקטן ביותר', label2: 'אילו ערכים היא מקבלת',
  head: 'לפי הגרף:', ask2: 'הפונקציה מקבלת רק ערכים שמקיימים:',
  lesson: 'בפרבולה ∪ הקודקוד נותן את הערך הקטן ביותר, ובפרבולה ∩ את הגדול ביותר',
};
export const rows = [{ name: ltr('y =') }];

export function make(r = Math.random, key = 'v1') {
  for (;;) {
    const a = (r() < 0.5 ? 1 : -1) * pick(r, [1, 2, 0.5]);
    const h = (r() < 0.5 ? 1 : -1) * (1 + Math.floor(r() * 3));
    const k = (r() < 0.5 ? 1 : -1) * (1 + Math.floor(r() * 4));
    if (h === k) continue;
    const up = a > 0;
    const opts = shuffle(r, [
      { key: 'ge', text: `[[${num(k)} <= y]]` },
      { key: 'gt', text: `[[${num(k)} < y]]` },
      { key: 'le', text: `[[y <= ${num(k)}]]` },
      { key: 'lt', text: `[[y < ${num(k)}]]` },
    ]);
    return { key, a, h, k, up, opts, right: up ? 'ge' : 'le', sig: `${a}|${h}|${k}` };
  }
}
export const makeDeck = (r = Math.random) => deckOf(make, r, 'v');

export function windowOf(it) {
  const x = [it.h - 4, it.h + 4];
  const y = it.up ? [Math.min(it.k - 2, -1), Math.min(it.k - 2, -1) + 9] : [Math.max(it.k + 2, 1) - 9, Math.max(it.k + 2, 1)];
  return { x, y };
}
export function graph(it) {
  const { x, y } = windowOf(it);
  const b = -2 * it.a * it.h, c = it.a * it.h * it.h + it.k;
  const alt = `גרף של פרבולה פתוחה כלפי ${it.up ? 'מעלה' : 'מטה'}, עם נקודה מסומנת בקודקוד ${pt(it.h, it.k).replace(/-/g, '−')}`;
  return { a: it.a, b, c, x, y, points: [{ x: it.h, y: it.k }], alt };
}
export const formula = (it) => fq(it.a, -2 * it.a * it.h, it.a * it.h * it.h + it.k);

const W = (it) => (it.up ? 'הקטן' : 'הגדול');
export const label1 = (it) => `הערך ${W(it)} ביותר`;
export const ask1 = (it) => `מהו הערך ${W(it)} ביותר של הפונקציה?`;
export function msg1(it, v) {
  if (same(v, it.h)) return `[[${num(v)}]] הוא שיעור ה-[[x]] של הקודקוד. ערך של הפונקציה הוא שיעור ה-[[y]]`;
  return `הערך ${W(it)} ביותר הוא הגובה של הקודקוד, הנקודה ${it.up ? 'הנמוכה' : 'הגבוהה'} ביותר בגרף`;
}
export function check(it, vals) {
  const rd = readRows(vals, ['הערך']);
  if (!rd.nums) return rd;
  return same(rd.nums[0], it.k) ? { ok: [true], msgs: [] } : { ok: [false], msgs: [msg1(it, rd.nums[0])] };
}
export const solved = (it) => `הערך ${W(it)} ביותר: [[${num(it.k)}]]`;

const SIDE = { ge: 'up', gt: 'up', le: 'down', lt: 'down' };
export function wrong2(it, said) {
  const k = `[[${num(it.k)}]]`;
  const out = [];
  if (SIDE[said] !== (it.up ? 'up' : 'down')) {
    out.push(it.up
      ? `הפרבולה פתוחה כלפי מעלה (∪): כל הנקודות שלה בגובה ${k} או מעליו`
      : `הפרבולה פתוחה כלפי מטה (∩): כל הנקודות שלה בגובה ${k} או מתחתיו`);
  }
  if (said === 'gt' || said === 'lt') out.push(`בקודקוד הפונקציה מקבלת את ${k} עצמו, ולכן גם ${k} בפנים`);
  return out.join('\n');
}
export const why2 = (it) => (it.up
  ? `[[${num(it.k)}]] הוא הערך הקטן ביותר, ולכן כל ערך אחר גדול ממנו`
  : `[[${num(it.k)}]] הוא הערך הגדול ביותר, ולכן כל ערך אחר קטן ממנו`);
