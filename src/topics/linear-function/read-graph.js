/* "קוראים בלי משוואה" (qtypes lf-6-3-g), tab "תרגול נוסף" of chapter "6. משוואת y=mx+b".
   A drawn line, no equation anywhere: step 1 the y for a given x, step 2 the x for a given y.
   Pure logic, no React. Tests: node --test src/topics/linear-function/read-graph.test.mjs
   Card: slope 1, ±2, ±1/2, ±3 (never −1: on y = −x + b reading the axes the wrong way round gives the RIGHT number),
   b in −5..5, two marked dots with whole coordinates, both asked points whole and inside −7..7, off the axes, never a
   marked dot (Fable). The swapped reading never equals the answer. No number of step 2 (y1, x1) appears in step 1.
   Sulaiman's own card ((0, −1), (1, 1), x = 3, y = −3) is dealt once among the first 8. */
import { ri, pick, checkNums, short, makeDeck } from './more-kit.js';
import { withFixed } from '../equations-advanced/more-kit.js';

export const TEXT = {
  title: 'קוראים בלי משוואה',
  head: 'קראו מהגרף, בלי למצוא את משוואת הישר',
  label1: 'מ-x ל-y',
  label2: 'מ-y ל-x',
  lesson: 'כשנתון [[x]] מתחילים מציר ה-[[x]], מגיעים לישר וקוראים את [[y]], וכשנתון [[y]] מתחילים מציר ה-[[y]]',
};
export const SLOPES = [1, 2, -2, 0.5, -0.5, 3, -3];
const at = (m, b, x) => m * x + b;
/** the whole points of the line inside −lim..lim */
export function wholePts(m, b, lim = 7) {
  const out = [];
  for (let x = -lim; x <= lim; x++) { const y = at(m, b, x); if (Number.isInteger(y) && Math.abs(y) <= lim) out.push({ x, y }); }
  return out;
}
/** the number a swapped reading gives: for "y at x0" the x where y = x0; for "x at y1" the y where x = y1 */
export const swap1 = (it) => (it.x0 - it.b) / it.m;
export const swap2 = (it) => at(it.m, it.b, it.y1);

export function okAsk(m, b, P, Q) {
  if (!P.x || !P.y || !Q.x || !Q.y) return false;
  if ((P.x - b) / m === P.y || at(m, b, Q.y) === Q.x) return false;            // swapped reading = right
  if (P.x === P.y || Q.x === Q.y) return false;
  return ![P.x, P.y].some((v) => v === Q.x || v === Q.y);
}
export function card(m, b, d1, d2, P, Q) {
  return { m, b, dots: [d1, d2], x0: P.x, y0: P.y, x1: Q.x, y1: Q.y, sig: `${m},${b},${P.x},${Q.x}` };
}
export function make(r = Math.random) {
  for (;;) {
    const m = pick(r, SLOPES), b = ri(r, -5, 5);
    const pts = wholePts(m, b);
    const near = pts.filter((p) => Math.abs(p.x) <= 4);
    const d1 = pick(r, near), d2 = pick(r, near), P = pick(r, pts), Q = pick(r, pts);
    if (!d1 || !d2 || d1 === d2) continue;
    if ([d1, d2].includes(P) || [d1, d2].includes(Q) || P === Q || !okAsk(m, b, P, Q)) continue;
    return card(m, b, d1.x < d2.x ? d1 : d2, d1.x < d2.x ? d2 : d1, P, Q);
  }
}
export const FIXED = card(2, -1, { x: 0, y: -1 }, { x: 1, y: 1 }, { x: 3, y: 5 }, { x: -1, y: -3 });
export const deck = (r = Math.random) => withFixed(r, makeDeck(make, r), [(key) => ({ ...FIXED, key })]);

export const intro1 = (it) => `מה ערך [[y]] כאשר [[x = ${it.x0}]]?`;
export const intro2 = (it) => `באיזה [[x]] מקבלים [[y = ${it.y1}]]?`;
export const rows1 = () => [{ name: 'y =', unit: '' }];
export const rows2 = () => [{ name: 'x =', unit: '' }];
const near = (a, b) => Math.abs(a - b) < 1e-9;
export function msg1(it, v) {
  const s = swap1(it);
  if (Number.isInteger(s) && Math.abs(s) <= 8 && near(v, s)) return `מצאתם את [[x]] כאשר [[y = ${it.x0}]], וצריך הפוך: מתחילים מהמספר [[${it.x0}]] בציר ה-[[x]]`;
  const t = short(v);
  return t === null ? `מתחילים מהמספר [[${it.x0}]] בציר ה-[[x]] ומגיעים לישר` : `הנקודה [[(${it.x0}, ${t})]] לא על הישר`;
}
export function msg2(it, v) {
  const s = swap2(it);
  if (Number.isInteger(s) && Math.abs(s) <= 8 && near(v, s)) return `מצאתם את [[y]] כאשר [[x = ${it.y1}]], וצריך הפוך: מתחילים מהמספר [[${it.y1}]] בציר ה-[[y]]`;
  const t = short(v);
  return t === null ? `מתחילים מהמספר [[${it.y1}]] בציר ה-[[y]] ומגיעים לישר` : `הנקודה [[(${t}, ${it.y1})]] לא על הישר`;
}
export const check1 = (it, vals) => checkNums([it.y0], vals, (i, v) => msg1(it, v), ['[[y]]']);
export const check2 = (it, vals) => checkNums([it.x1], vals, (i, v) => msg2(it, v), ['[[x]]']);
export const solved1 = (it) => `כאשר [[x = ${it.x0}]] מקבלים [[y = ${it.y0}]]: הנקודה [[(${it.x0}, ${it.y0})]]`;
export const solved2 = (it) => `[[y = ${it.y1}]] כאשר [[x = ${it.x1}]]: הנקודה [[(${it.x1}, ${it.y1})]]`;
