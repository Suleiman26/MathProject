/* qtype qd-6-2-a "עפיפון מנייר": a kite on two perpendicular sticks (its diagonals) → the paper for one kite, then for several
   ('many'), or how many kites the paper is enough for ('exact', 'rest' = some paper is left). Pure. */
import { bag, deckOf, pick, ri } from '../../equations-advanced/more-kit.js';
import { ctx } from '../../../components/geo/ctx.js';
import { honestyIssues } from '../../../components/geo/geo-core.js';
import { checkNums } from './qd-kit.js';
import { CM, CM2, NB, mistake, withDiags } from './story-kit.js';

export const TEXT = {
  title: 'עפיפון מנייר', label1: '1. עפיפון אחד', many: '2. כל העפיפונים', count: '2. כמה עפיפונים?',
  lesson: 'המקלות הם האלכסונים, ולכן הנייר לעפיפון אחד הוא מכפלת המקלות חלקי\u00a0[[2]]',
};
export const MAX = 200;
/* the kite flies to the right, its tail behind it (a standing one was half as big and did not share a phone's screen with the keypad):
   the wave and the bows of ctx.js kiteTail, a quarter turn */
const r1 = (n) => Math.round(n * 10) / 10;
const tail = (L) => {
  const o = L.pts.B, P = (x, y) => `${r1(o[0] - y)} ${r1(o[1] + x)}`, pts = [[0, 0], [6, 14], [1, 28], [9, 44]].map(([x, y]) => [o[0] - y, o[1] + x]);
  const bow = ([x, y]) => `M${r1(x)} ${r1(y)}l-3.5 -6h7zM${r1(x)} ${r1(y)}l-3.5 6h7z`;
  return [
    { id: 'tail', d: `M${P(0, 0)}C${P(0, 7)} ${P(6, 7)} ${P(6, 14)}S${P(0, 21)} ${P(1, 28)}S${P(5, 43)} ${P(9, 44)}`, cls: 'gcx-line', segs: pts.slice(1).map((q, i) => [pts[i], q]) },
    { id: 'bows', d: bow(pts[1]) + bow(pts[2]), cls: 'gcx-bow', segs: [pts[1], pts[2]].map((q) => [[q[0], q[1] - 7], [q[0], q[1] + 7]]) },
  ];
};
/** T the nose, B where the tail hangs. The crossing: the first place at which no angle looks right and no two sides look equal */
export function figOf(p, q) {
  for (const t of [0.34, 0.3, 0.37, 0.27, 0.4, 0.24]) {
    const names = ['T', 'R', 'B', 'L'];
    const f = { points: { T: [p * t, 0], R: [0, -q / 2], B: [-p * (1 - t), 0], L: [0, q / 2] }, polys: [{ id: 'q', pts: names }], hide: names, cross: t, frame: [[-p * (1 - t) - p * 0.06, 0]],
      segs: [{ a: 'T', b: 'B', kind: 'helper' }, { a: 'R', b: 'L', kind: 'helper' }], sides: [], angles: [], allow: ['TR=TL', 'RB=BL'] };
    if (!honestyIssues(f, { allow: f.allow }).length) return f;
  }
  return null;
}
export const STICKS = [];
for (let p = 50; p <= 100; p += 10) for (let q = 30; q <= Math.min(90, p - 10); q += 10) if (q > 0.4 * p && figOf(p, q)) STICKS.push([p, q]);
const UNDER = new Map();
export function drawing(p, q) {
  const key = `${p},${q}`;
  if (!UNDER.has(key)) UNDER.set(key, ctx(tail));
  const fig = figOf(p, q), t = fig.cross, under = UNDER.get(key);
  const LONG = [[t, 0.7], [t + 0.03, 0.6], [t + 0.02, 0.5], [t + 0.05, 0.75]], SHORT = [[0.5, 0.95], [0.52, 0.86], [0.55, 0.8], [0.5, 0.75], [0.05, 0.5]];
  return { under, ...withDiags(`k${key}`, fig, under, [[['T', 'B'], p, LONG], [['L', 'R'], q, SHORT, 'in']], MAX) };
}
export function makeCard(r, kind, key) {
  const his = kind === 'his', k = his ? 'many' : kind, [p, q] = his ? [60, 40] : pick(r, STICKS), n = his ? 5 : ri(r, 3, k === 'many' ? 8 : 12), one = (p * q) / 2;
  const rest = k === 'rest' ? pick(r, [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8].map((x) => Math.round((x * one) / 100) * 100).filter((x) => x >= 100 && x <= 0.85 * one)) : 0;
  const paper = n * one + rest, it = { key, kind: k, p, q, n, one, rest, paper, ...drawing(p, q), sig: `${k[0]}${p},${q},${n}` };
  const sticks = `עפיפון בנוי משני מקלות מאונכים, [[${p}]]${NB}${CM} ו-[[${q}]]${NB}${CM}, ומכוסה בנייר`;
  it.text = k === 'many' ? `${sticks}. כמה נייר צריך ל-[[${n}]] עפיפונים כאלה?` : `${sticks}. לכמה עפיפונים שלמים מספיק נייר בשטח של [[${paper}]]${NB}${CM2}?`;
  it.figLabel = `עפיפון בצורת דלתון, המקלות ${p} ו-${q} סנטימטר`;
  it.label2 = k === 'many' ? TEXT.many : TEXT.count;
  it.unit2 = k === 'many' ? CM2 : 'עפיפונים';
  it.check1 = checkNums(it, 1, { answers: [one], names: [{ t: 'שטח', m: true }], msg: (i, v) => {
    if (v <= 0) return 'שטח גדול מ-[[0]]';
    return mistake(v, [[p * q, 'זה השטח של המלבן שמסביב לעפיפון'], [one / 2, 'זה הנייר לחצי עפיפון'], [p + q, 'חיברתם את המקלות. לשטח צריך לכפול אותם'], [(p + q) / 2, 'חיברתם את המקלות. לשטח צריך לכפול אותם'],
      [k === 'many' ? n * one : paper, k === 'many' ? 'כאן שואלים רק על עפיפון אחד' : 'זה כל הנייר שיש. כמה נייר צריך לעפיפון אחד?']], 'שטח הדלתון הוא מכפלת האלכסונים חלקי\u00a0[[2]], והמקלות הם האלכסונים');
  } });
  const each = `לכל עפיפון צריך [[${one}]]${NB}${CM2}`;
  it.check2 = checkNums(it, 2, { answers: [k === 'many' ? paper : n], names: [{ t: k === 'many' ? 'שטח' : 'מספר', m: true }], msg: k === 'many' ? (i, v) => {
    if (v <= 0) return 'שטח גדול מ-[[0]]';
    return mistake(v, [[one, 'זה הנייר לעפיפון אחד'], [n * p * q, 'כפלתם את המלבן שמסביב לעפיפון. העפיפון הוא חצי ממנו']], v < one ? 'לכמה עפיפונים צריך יותר נייר מאשר לעפיפון אחד' : `${each}, ומכינים [[${n}]] עפיפונים`);
  } : (i, v) => {
    if (v <= 0) return 'מספר העפיפונים גדול מ-[[0]]';
    if (v !== Math.round(v)) return 'סופרים רק עפיפונים שלמים';
    if (v === n + 1) return 'לעפיפון האחרון לא נשאר מספיק נייר';
    if (v > 20) return `${each}. כמה פעמים זה נכנס בכל הנייר?`;
    if (v > n) return `ל-[[${v}]] עפיפונים צריך [[${v * one}]]${NB}${CM2}, ויש רק [[${paper}]]${NB}${CM2}`;
    return v === 1 ? 'נשאר נייר לעוד עפיפונים' : `ל-[[${v}]] עפיפונים מספיק [[${v * one}]]${NB}${CM2}. נשאר נייר לעוד עפיפון`;
  } });
  it.solved = [[`${p} * ${q} : 2 = ${one}`], k === 'many' ? [`${n} * ${one} = ${paper}`] : k === 'exact' ? [`${paper} : ${one} = ${n}`] : [`${n} * ${one} = ${n * one}`]];
  it.tail = k === 'rest' ? `נשארו [[${rest}]]${NB}${CM2}, וזה לא מספיק לעוד עפיפון` : '';
  return it;
}
export const KINDS = { many: 2, exact: 1, rest: 1 };
export function makeDeck(r = Math.random) {
  const next = bag(r, Object.keys(KINDS), Object.values(KINDS)); let first = true;
  return deckOf(r, () => (first ? ((first = false), 'his') : next()), makeCard, 'pk');
}
