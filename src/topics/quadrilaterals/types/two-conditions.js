/* qtype qd-2-1-e "מלבן לפי שני תנאים": two opposite corners on dot paper give a rectangle. Step 1: a given area AND a given perimeter. Step 2: one of the
   two stays and the other one changes. Every rectangle that fits passes, anywhere on the paper, lying or standing. Pure, no React. */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { WIN, N, CM, CM2, UNIT, poly, whole, wrongShape } from './g1-kit.js';

export const TEXT = {
  title: 'מלבן לפי שני תנאים', label1: '1. המלבן הראשון', label2: '2. המלבן השני', head: UNIT,
  flat: 'שתי הנקודות על אותו קו של הרשת, ואין מלבן. בחרו שתי פינות נגדיות',
  lesson: { P: 'אותו היקף, ובכל זאת שטח אחר: ההיקף לא קובע את השטח', S: 'אותו שטח, ובכל זאת היקף אחר: השטח לא קובע את ההיקף' },
};
export const S = ([a, b]) => a * b, P = ([a, b]) => 2 * (a + b);
/** the sides, the short one first; every one has room for its shown answer a unit inside the paper */
export const RECTS = Array.from({ length: 48 }, (_, i) => [(i % 6) + 1, Math.floor(i / 6) + 1]).filter((q) => q[0] <= q[1] && P(q) >= 10 && P(q) <= 28);
/** [the first rectangle, the second, what stays: 'P' | 'S'] */
export const PAIRS = RECTS.flatMap((p) => RECTS.filter((q) => q !== p).flatMap((q) => (P(p) === P(q) ? [[p, q, 'P']] : S(p) === S(q) ? [[p, q, 'S']] : [])));

export const sides = ([p, q]) => [Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])];
export const corners = ([p, q]) => [p, [q[0], p[1]], q, [p[0], q[1]]];
const area = (v) => `${N(v)}\u00a0${CM2}`, long = (v) => `${N(v)}\u00a0${CM}`;
export function check([s, p], pts) {
  const q = sides(pts); if (!q[0] || !q[1]) return { empty: true, note: TEXT.flat };
  const okS = S(q) === s, okP = P(q) === p; if (okS && okP) return { ok: true };
  return whole(okS ? `השטח נכון, אבל ההיקף הוא ${long(P(q))}` : okP ? `ההיקף נכון, אבל השטח הוא ${area(S(q))}` : `השטח של המלבן הזה הוא ${area(S(q))}, וההיקף ${long(P(q))}`);
}
const drawn = (tone) => (pts) => { if (pts.filter(Boolean).length < 2) return []; const q = sides(pts); return !q[0] || !q[1] ? [poly('own2', pts, false)] : [poly(tone, corners(pts))]; };
/** the shown rectangle lies in the middle of the paper */
export const shown = ([a, b]) => { const x = Math.floor((10 - b) / 2), y = Math.floor((8 - a) / 2); return [[x, y], [x + b, y + a]]; };
function plane(it, k) {
  const r = it.rects[k], [a, b] = r;
  return {
    look: 'dots', win: WIN, n: 2, clearNote: 'all', own: drawn('rect'), check: (pts) => check([S(r), P(r)], pts), missed: (pts) => [wrongShape(corners(pts))], answer: shown(r), after: drawn('rect'),
    solved: (pts, gave) => `${gave ? `זה מלבן אחד שמתאים, ואפשר גם במקום אחר. ` : ''}${a === b ? `${N(`${a}`)} על ${N(`${b}`)}, וגם ריבוע הוא מלבן` : `${N(`${a}`)} על ${N(`${b}`)}`}: השטח ${N(`${a} * ${b} = ${S(r)}`)}, וההיקף ${N(`2 * (${a} + ${b}) = ${P(r)}`)}`,
  };
}
export const step1 = (it) => ({ ...plane(it, 0), label: TEXT.label1, ask: it.ask1 });
export const step2 = (it) => ({ ...plane(it, 1), label: TEXT.label2, ask: it.ask2 });
export function card(key, [p, q, stays]) {
  return {
    key, stays, rects: [p, q], sig: `${p}-${q}`, lesson: TEXT.lesson[stays],
    ask1: `בנו מלבן ששטחו ${area(S(p))} וגם היקפו ${long(P(p))}: סמנו שתי פינות נגדיות`,
    ask2: stays === 'P' ? `עכשיו אותו היקף, ${long(P(q))}, אבל שטח ${area(S(q))}. סמנו שתי פינות נגדיות` : `עכשיו אותו שטח, ${area(S(q))}, אבל היקף ${long(P(q))}. סמנו שתי פינות נגדיות`,
  };
}
/** his own example first (3 on 8, then 5 on 6); the perimeter stays in 2 cards of 3 */
export function makeDeck(r = Math.random) {
  const next = bag(r, ['P', 'S'], [2, 1]); let first = true;
  return deckOf(r, () => { const k = first ? 'his' : next(); first = false; return k; },
    (rr, kind, key) => card(key, kind === 'his' ? [[3, 8], [5, 6], 'P'] : pick(rr, PAIRS.filter((x) => x[2] === kind))), 'tc');
}
