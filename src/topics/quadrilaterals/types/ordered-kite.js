/* qtype qd-6-2-e "דלתון בשטח מוזמן": four points on dot paper, in any order. Step 1: a kite that is not a rhombus, with a given area. Every such kite passes:
   lying, standing, leaning, also one with a dent. Step 2: another one with the same area and other diagonals, or the product of the diagonals.
   Judged by squares of lengths and by the area from the points, whole numbers only. Pure, no React. */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { checkNums } from './qd-kit.js';
import { WIN, N, CM2, UNIT, area2, cuts, dash, onLine, poly, sq, whole, within, wrongShape } from './g1-kit.js';

export const TEXT = {
  title: 'דלתון בשטח מוזמן', label1: '1. בונים דלתון', label2: { more: '2. עוד דלתון', times: '2. מכפלת האלכסונים' }, row: 'מכפלת האלכסונים', head: UNIT,
  line: 'שלוש נקודות על ישר אחד, ואין מרובע. הזיזו אחת מהן',
  lesson: 'שטח הדלתון הוא מכפלת האלכסונים חלקי [[2]], ולכן דלתונים שונים יכולים להיות באותו שטח',
};
const num = (v) => String(Math.round(v * 10) / 10);
const sidesOf = (q) => q.map((p, i) => sq(p, q[(i + 1) % 4]));
export const isKite = (q) => { const [a, b, c, d] = sidesOf(q); return (a === b && c === d) || (b === c && d === a); };
export const isRhomb = (q) => sidesOf(q).every((x, _, l) => x === l[0]);
/** the squares of the two diagonals, the short one first */
export const diags = (q) => [sq(q[0], q[2]), sq(q[1], q[3])].sort((a, b) => a - b);
/** the quadrilateral of four points in any order, or null when three of them stand on one line. Four corners without a dent give only one; when one point lies
    inside the triangle of the others there are three: the kite among them, else the one in the order of the taps */
export function quadOf(p) {
  for (let i = 0; i < 4; i++) { const [a, b, c] = p.filter((_, k) => k !== i); if (onLine(a, b, c)) return null; }
  const all = [[0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 1, 3]].map((o) => o.map((i) => p[i])).filter(([a, b, c, d]) => !cuts(a, b, c, d) && !cuts(b, c, d, a));
  return all.find(isKite) || all[0];
}
/** why it is no kite: true for the drawing */
function noKite(q) {
  const s = sidesOf(q), n = s.filter((x, i) => x === s[(i + 1) % 4]).length;
  if (s[0] === s[2] && s[1] === s[3]) return 'זה לא דלתון: הצלעות השוות כאן נגדיות, ולא סמוכות';
  return n === 0 ? 'זה לא דלתון: אין כאן צלעות סמוכות שוות' : n === 1 ? 'זה לא דלתון: יש כאן רק זוג אחד של צלעות סמוכות שוות' : 'זה לא דלתון: אין כאן שני זוגות נפרדים של צלעות סמוכות שוות';
}
export function check(area, pts, first) {
  const q = quadOf(pts); if (!q) return { empty: true, note: TEXT.line };
  if (!isKite(q)) return whole(noKite(q));
  if (isRhomb(q)) return whole('כל הצלעות שוות: זה מעוין, וכאן מחפשים דלתון שאינו מעוין');
  const a = area2(q) / 2; if (a !== area) return whole(`זה דלתון, אבל השטח שלו הוא ${N(num(a))}\u00a0${CM2}`);
  if (first && String(diags(q)) === String(diags(quadOf(first)))) return whole('השטח נכון, אבל האלכסונים באותם אורכים כמו בדלתון הראשון');
  return { ok: true };
}
/** the student's own quadrilateral, only once all four corners stand; its diagonals are dashed */
export const drawn = (tone) => (pts) => { const q = pts.filter(Boolean).length === 4 && quadOf(pts); return q ? [poly(tone, q), dash('walk', [q[0], q[2]]), dash('walk', [q[1], q[3]])] : []; };

/* ── kites to show: the diagonals along the rows (`lie`: the axis lies), or both along the slants of the paper ── */
const mid = (pts) => { const at = [0, 1].map((i) => { const l = pts.map((p) => p[i]), lo = Math.min(...l), hi = Math.max(...l); return Math.floor(((i ? 8 : 10) - (hi - lo)) / 2) - lo; }); return pts.map((p) => [p[0] + at[0], p[1] + at[1]]); };
const R = (n) => Array.from({ length: n }, (_, i) => i + 1);
const longer = (q) => Math.sqrt(Math.max(...sidesOf(q)) / Math.min(...sidesOf(q)));
export const KITES = R(7).flatMap((u) => R(7).flatMap((d) => R(4).flatMap((h) => {
  if (u >= d) return [];
  const a = [[0, 0], [h, -u], [0, -u - d], [-h, -u]], turn = a.map(([x, y]) => [-y, x]), tilt = [[0, 0], [u + h, u - h], [u + d, u + d], [u - h, u + h]];
  return [a, turn, tilt].map(mid);
}))).filter((q) => q.every((p) => within(p)) && longer(q) >= 1.08 && diags(q)[0] >= 4);
const byArea = (s) => KITES.filter((q) => area2(q) / 2 === s);
/** areas with two kites on this paper whose diagonals are whole numbers of different lengths (16 and 24 have only one, the others lie on the slants), and
    areas for the product */
export const MORE = [6, 8, 10, 12, 20], TIMES = [5, 7, 10, 14, 15, 16, 18, 20, 21, 24];
/** a kite to show: along the rows where there is one, and there with clearly different sides where there is one */
const show = (r, s, not) => { const l = byArea(s).filter((q) => !not || String(diags(q)) !== String(diags(not))), flat = l.filter((q) => q[0][0] === q[2][0] || q[0][1] === q[2][1]); const clear = flat.filter((q) => longer(q) >= 1.2); return pick(r, clear.length ? clear : flat.length ? flat : l); };

export function step1(it) {
  return {
    label: TEXT.label1, ask: it.ask1, look: 'dots', win: WIN, n: 4, clearNote: 'all', own: drawn('rect'), check: (pts) => check(it.area, pts), missed: (pts) => [wrongShape(quadOf(pts))], answer: it.show1, after: drawn('rect'),
    onValue: (pts) => { it.first = pts; }, solved: (pts, gave) => (gave ? 'זה דלתון אחד שמתאים, ויש עוד הרבה' : `זה דלתון, והשטח שלו ${N(it.area)}\u00a0${CM2}`),
  };
}
/** the line of a kite whose diagonals are whole numbers names them */
export function said(q) {
  const [a, b] = diags(q).map(Math.sqrt); return Number.isInteger(a) && Number.isInteger(b) ? `האלכסונים ${N(num(b))} ו-${N(num(a))}, והשטח ${N(`${num(b)} * ${num(a)} : 2 = ${num((a * b) / 2)}`)}` : `מכפלת האלכסונים היא ${N(num(a * b))}, והשטח הוא חצי ממנה`;
}
export function step2(it) {
  const first = it.first || it.show1;
  return {
    label: TEXT.label2.more, ask: it.ask2, look: 'dots', win: WIN, n: 4, clearNote: 'all', own: drawn('rect'), check: (pts) => check(it.area, pts, first), missed: (pts) => [wrongShape(quadOf(pts))], after: drawn('rect'),
    answer: String(diags(quadOf(first))) === String(diags(quadOf(it.show2))) ? it.show1 : it.show2, solved: (pts, gave) => `${gave ? 'זה דלתון אחד שמתאים, ויש עוד. ' : ''}${said(quadOf(pts))}`,
  };
}
export function times(it) {
  const s = it.area, d = () => diags(quadOf(it.first || it.show1)).map(Math.sqrt);
  return checkNums(it, 2, {
    answers: [2 * s], names: [TEXT.row],
    msg: (i, v) => {
      const [a, b] = d(), is = (x) => Math.abs(v - x) < 1e-6;
      if (v === s) return 'זה השטח, והוא רק חצי ממכפלת האלכסונים';
      if (v === s / 2) return 'זה חצי מהשטח. השטח הוא חצי מהמכפלה, ולא להפך';
      if (is(a + b)) return 'זה הסכום של האלכסונים, לא המכפלה';
      if (is(a) || is(b)) return 'זה האורך של אלכסון אחד';
      return 'שטח הדלתון הוא מכפלת האלכסונים חלקי [[2]]';
    },
  });
}
export function card(r, key, kind, area) {
  const show1 = show(r, area), it = { key, kind, area, show1, show2: kind === 'more' ? show(r, area, show1) : null, sig: `${kind}-${area}` };
  it.ask1 = `בנו דלתון ששטחו ${N(area)}\u00a0${CM2}, ושאינו מעוין: סמנו את ארבעת הקודקודים שלו`;
  it.ask2 = kind === 'more' ? `בנו עוד דלתון לא מעוין ששטחו ${N(area)}\u00a0${CM2}, עם אלכסונים באורכים אחרים` : 'מהי מכפלת האלכסונים של הדלתון שבציור?';
  it.check2 = times(it);
  return it;
}
/** his own example first (area 12); every area once before one comes again */
export function makeDeck(r = Math.random) {
  const next = bag(r, ['more', 'times']), of = { more: bag(r, MORE), times: bag(r, TIMES) }; let first = true;
  return deckOf(r, () => { if (first) { first = false; return ['more', 12]; } const k = next(); return [k]; }, (rr, [kind, area], key) => card(rr, key, kind, area || of[kind]()), 'ok');
}
