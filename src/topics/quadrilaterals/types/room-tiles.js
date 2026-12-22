/* qtype qd-1-1-b "ריצוף חדר": a square room in metres, square tiles in centimetres → tiles in one row, tiles in the room. Pure.
   The drawing: the room, a door at its true size on the side that has no number, ONE tile at true scale. The row (and then the
   floor) is drawn only after its number is found: before that it would give the count. */
import { deckOf } from '../../equations-advanced/more-kit.js';
import { ctx, tile, door, fit } from '../../../components/geo/ctx.js';
import { layout } from '../../../components/geo/geo-core.js';
import { checkNums } from './qd-kit.js';
import { CM, NB, mistake, turns } from './story-kit.js';

export const TEXT = {
  title: 'ריצוף חדר', label1: '1. בשורה אחת', label2: '2. בכל החדר',
  lesson: 'קודם עוברים ליחידה אחת, ואחר כך כופלים: מספר השורות כפול מספר האריחים בכל שורה',
};
export const ROOMS = [2, 2.4, 2.5, 3, 3.5, 3.6, 4, 4.5, 4.8, 5, 5.5, 6], TILES = [20, 25, 30, 40, 50, 60];
const cm = (s) => Math.round(s * 100);
/** every room and tile that fit exactly, 4–16 tiles in a row: "4,50" */
export const PAIRS = ROOMS.flatMap((s) => TILES.filter((t) => cm(s) % t === 0 && cm(s) / t >= 4 && cm(s) / t <= 16).map((t) => `${s},${t}`));
export const MAX = 200, DOOR = 0.8;                         // the door is 80 cm wide

const FITS = new Map();
function drawing(s, t, flip) {
  const key = `${s},${t},${flip}`;
  if (FITS.has(key)) return FITS.get(key);
  const fig = {
    points: { A: [0, 0], B: [s, 0], C: [s, s], D: [0, s] }, hide: ['A', 'B', 'C', 'D'], polys: [{ id: 'room', pts: ['A', 'B', 'C', 'D'] }],
    segs: [], angles: [], sides: [{ a: 'A', b: 'B', value: String(s) }, flip ? { a: 'A', b: 'D', value: String(s) } : { a: 'B', b: 'C', value: String(s) }],
  };
  const wall = flip ? ['B', 'C'] : ['A', 'D'], corner = flip ? ['A', 'B', 'D'] : ['B', 'A', 'C'];
  // the scale is needed for the door's width in pixels, and the door for the scale: two rounds settle it
  let w = 26, out = null;
  for (let i = 0; i < 3; i++) {
    const under = ctx(tile(corner, { size: t / 100, word: `אריח ${t} על ${t} ${CM}` }), door(wall, { at: 0.62, w })), f = fit(fig, under, { max: MAX });
    out = { fig: f.fig, h: f.h, ok: f.ok, under, w, scale: layout(f.fig, { H: f.h, under }).s };
    const next = Math.round(DOOR * out.scale); if (Math.abs(next - w) < 1) break; w = next;
  }
  FITS.set(key, out);
  return out;
}
/** the tiles laid so far: k = 1 the first row (along the wall with the first tile), 2 the whole floor → an SVG path in the layout L */
export function laid(L, n, flip, k) {
  if (!k) return null;
  const { A, B, D } = L.pts, st = (B[0] - A[0]) / n, r = (x) => Math.round(x * 10) / 10, x0 = A[0] + 1.2, x1 = B[0] - 1.2, y0 = A[1] - 1.2, y1 = D[1] + 1.2;
  const top = k === 1 ? A[1] - st : y1; let d = '';
  for (let i = 1; i < n; i++) d += `M${r(A[0] + i * st)} ${r(y0)}V${r(top)}`;
  for (let i = 1; i < (k === 1 ? 2 : n); i++) d += `M${r(x0)} ${r(A[1] - i * st)}H${r(x1)}`;
  return { d, box: [r(x0), r(top), r(x1 - x0), r(y0 - top)] };
}
export function makeCard(r, kind, key) {
  const [s, t] = kind.split(',').map(Number), n = cm(s) / t, flip = r() < 0.5, all = n * n;
  const c = { key, kind, s, t, n, all, flip, ...drawing(s, t, flip), sig: kind };
  c.text = `חדר ריבועי של [[${s}]]${NB}מטר על [[${s}]]${NB}מטר מרצפים באריחים של [[${t}]]${NB}${CM} על [[${t}]]${NB}${CM}. כמה אריחים יש בשורה אחת, וכמה בכל החדר?`;
  c.figLabel = `חדר ריבועי שאורך הצלע שלו ${s} מטר, עם דלת, ובפינה אריח אחד של ${t} על ${t} סנטימטר`;
  c.check1 = checkNums(c, 1, { answers: [n], names: [{ t: 'מספר', m: true }], msg: (i, v) => {
    if (v <= 0) return 'מספר האריחים גדול מ-[[0]]';
    const hundred = 'במטר אחד יש [[100]] סנטימטרים';
    return mistake(v, [[s / t, 'החדר נתון במטרים והאריח בסנטימטרים. עברו קודם ליחידה אחת'], [t / s, 'החדר נתון במטרים והאריח בסנטימטרים. עברו קודם ליחידה אחת'],
      [n / 10, hundred], [n * 10, hundred], [n * 100, hundred], [cm(s), `זה אורך הקיר בסנטימטרים. כמה אריחים של [[${t}]]${NB}${CM} נכנסים בו?`],
      [all, 'כאן שואלים רק על שורה אחת, לאורך קיר אחד']], 'בדקו כמה פעמים אורך האריח נכנס באורך הקיר, כששניהם באותה יחידה');
  } });
  c.check2 = checkNums(c, 2, { answers: [all], names: [{ t: 'מספר', m: true }], msg: (i, v) => {
    if (v <= 0) return 'מספר האריחים גדול מ-[[0]]';
    const walls = 'ספרתם רק את האריחים ליד הקירות. האריחים מכסים את כל הרצפה';
    return mistake(v, [[4 * n, walls], [4 * n - 4, walls], [2 * n, 'חיברתם שתי שורות. בחדר יש יותר שורות'], [n, 'זה מספר האריחים בשורה אחת. כמה שורות כאלה יש בחדר?'],
      [s * s, 'זה שטח החדר במטרים רבועים, לא מספר האריחים']], `בכל שורה יש [[${n}]] אריחים. החדר ריבועי, ולכן מספר השורות שווה למספר האריחים בשורה`);
  } });
  c.solved = [[`${s} * 100 = ${cm(s)}`, `${cm(s)} : ${t} = ${n}`], [`${n} * ${n} = ${all}`]];
  return c;
}
export function makeDeck(r = Math.random) {
  return deckOf(r, turns(r, PAIRS, '4,50'), makeCard, 'rt');
}
