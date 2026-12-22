/* qtype qd-2-1-a "חדר בצורת ר׳": a rectangular floor W × H with a corner c × d missing → its area, then its perimeter (the same as of
   the whole rectangle). Pure. Four lengths are written, inside the room; the other two appear when the perimeter is done. No door:
   it would look like a gap in the perimeter (Fable). */
import { pick, bag, deckOf } from '../../equations-advanced/more-kit.js';
import { ctx, fit } from '../../../components/geo/ctx.js';
import { honestyIssues, layout } from '../../../components/geo/geo-core.js';
import { checkNums, veil, sideId } from './qd-kit.js';
import { M2, NB, mistake } from './story-kit.js';

export const TEXT = {
  title: 'חדר בצורת ר׳', label1: '1. השטח', label2: '2. ההיקף',
  lesson: 'פינה חסרה מקטינה את השטח, אבל ההיקף נשאר כמו של המלבן השלם',
};
export const MAX = 200, NAMES = ['A', 'B', 'C', 'D', 'E', 'F'];
/** W, H, c, d */
export const ROOMS = []; for (let W = 5; W <= 9; W++) for (let H = 4; H < Math.min(W, 8); H++) for (let c = 1; c <= W - 2; c++) for (let d = 1; d <= H - 2; d++) if (W * H - c * d !== 2 * (W + H)) ROOMS.push([W, H, c, d]);

/* thick walls round the plan, as in the drawing of a flat: a band outside the exact line (screen pixels) */
const WALL = 7;
const walls = (L) => {
  const p = NAMES.map((n) => L.pts[n]), k = p.length, turn = p.reduce((s, a, i) => { const b = p[(i + 1) % k]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1;
  const dir = p.map((a, i) => { const b = p[(i + 1) % k], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
  const out = p.map((a, i) => { const d = dir[i], e = dir[(i + k - 1) % k]; return [a[0] + turn * WALL * (d[1] + e[1]), a[1] - turn * WALL * (d[0] + e[0])]; });
  const path = (q) => `M${q.map((x) => x.map((n) => Math.round(n * 10) / 10).join(' ')).join('L')}Z`;
  return [
    { id: 'walls-b', d: path(out) + path([...p].reverse()), cls: 'qst-wall', segs: [] },
    { id: 'walls', d: path(out), cls: 'gcx-firm', segs: out.map((a, i) => [a, out[(i + 1) % k]]) },
  ];
};
export const under = ctx(walls);
/** the room: the corner is missing at 0 top right, 1 top left, 2 bottom right, 3 bottom left */
export function figOf([W, H, c, d], at) {
  const x = (v) => (at % 2 ? W - v : v), y = (v) => (at > 1 ? H - v : v), pt = (a, b) => [x(a), y(b)];
  const points = { A: pt(0, 0), B: pt(W, 0), C: pt(W, H - d), D: pt(W - c, H - d), E: pt(W - c, H), F: pt(0, H) };
  const side = (a, b, v) => ({ a, b, value: String(v), side: 'in' });
  return { points, polys: [{ id: 'room', pts: NAMES }], segs: [], angles: [], hide: NAMES,
    sides: [side('A', 'B', W), side('A', 'F', H), side('C', 'D', c), side('D', 'E', d), side('B', 'C', H - d), side('E', 'F', W - c)] };
}
export const HIDDEN = ['|BC', '|EF'];
/** every length stands INSIDE the room, by its own wall. The kit's side: 'in' means "towards the middle of the points"; at the missing
    corner that can be the outer side, so a number that landed outside changes sides */
const inRoom = (L, x) => { const p = NAMES.map((n) => L.pts[n]); return p.reduce((c, a, i) => { const b = p[(i + 1) % 6]; return (a[1] > x.y) !== (b[1] > x.y) && x.x < ((b[0] - a[0]) * (x.y - a[1])) / (b[1] - a[1]) + a[0] ? !c : c; }, false); };
export const outside = (L) => L.texts.filter((x) => !inRoom(L, x)).map((x) => x.for);
const FITS = new Map();
export function drawing(room, at) {
  const key = `${room},${at}`;
  if (FITS.has(key)) return FITS.get(key);
  let fig = figOf(room, at), f = null, out = [];
  for (let i = 0; i < 3; i++) {
    f = fit(fig, under, { max: MAX }); out = outside(layout(f.fig, { H: f.h, under }));
    if (!out.length) break;
    fig = { ...fig, sides: fig.sides.map((s) => (out.includes(sideId(s.a + s.b)) ? { ...s, side: s.side ? undefined : 'in' } : s)) };
  }
  const res = { fig: f.fig, h: f.h, ok: f.ok && !out.length };
  FITS.set(key, res);
  return res;
}
/** honest = no two sides look equal that are not (a length that is written tells it by itself) */
export const fair = (room) => !honestyIssues(figOf(room, 0), { shown: ['AB', 'AF', 'CD', 'DE', ...NAMES] }).length;

export function makeCard(r, kind, key) {
  const at = kind === 'his' ? 0 : Number(kind);
  let room = [8, 6, 3, 2];
  if (kind !== 'his') for (let i = 0; i < 80; i++) { room = pick(r, ROOMS); if (fair(room) && drawing(room, at).ok) break; }
  const [W, H, c, d] = room, S = W * H - c * d, P = 2 * (W + H), a = H - d, b = W - c;
  const it = { key, kind, at, W, H, c, d, S, P, under, ...drawing(room, at), sig: String(room) };
  it.text = `רצפת החדר היא מלבן של [[${W}]]${NB}מטר על [[${H}]]${NB}מטר, שחסרה ממנו פינה מלבנית של [[${c}]]${NB}מטר על [[${d}]]${NB}מטר. מה שטח הרצפה, ומה ההיקף שלה?`;
  it.figLabel = `תוכנית של חדר: מלבן ${W} על ${H} מטר, וחסרה ממנו פינה של ${c} על ${d} מטר`;
  it.check1 = checkNums(it, 1, { answers: [S], names: [{ t: 'שטח', m: true }], msg: (i, v) => {
    if (v <= 0) return 'שטח גדול מ-[[0]]';
    const way = 'כאן מחפשים שטח: כמה מטרים רבועים יש ברצפה', part = 'זה רק חלק אחד מהחדר. חסר עוד חלק';
    return mistake(v, [[W * H, 'כך חישבתם גם את הפינה החסרה'], [W * H + c * d, 'הפינה חסרה בחדר: היא לא מוסיפה שטח'], [c * d, 'זה השטח של הפינה החסרה, לא של החדר'],
      [b * a, part], [W * a, part], [H * b, part], [c * a, part], [b * d, part], [P, way], [W + H + c + d, way], [W + H, way]],
    'מחסרים את שטח הפינה משטח המלבן השלם, או מחלקים את החדר לשני מלבנים');
  } });
  it.check2 = checkNums(it, 2, { answers: [P], names: [{ t: 'היקף', m: true }], msg: (i, v) => {
    if (v <= 0) return 'היקף גדול מ-[[0]]';
    const less = 'בפינה נוספו שני קירות במקום אלה שחסרים', more = 'קירות הפינה באים במקום חלק מהמלבן, הם לא נוספים להיקף שלו';
    return mistake(v, [[P - c - d, less], [P - 2 * (c + d), less], [P + c + d, more], [P + 2 * (c + d), more],
      [W + H + c + d, 'לחדר יש שש צלעות. חיברתם רק את האורכים שכתובים'], [W + H, 'חיברתם רק שני קירות. ההיקף הוא כל הדרך מסביב לחדר'], [S, 'זה השטח. ההיקף הוא כל הדרך מסביב לחדר']],
    'עוברים קיר אחר קיר, בכל ששת הקירות. אורך שלא כתוב מוצאים בחיסור');
  } });
  it.solved = [[`${W} * ${H} - ${c} * ${d} = ${S}`], [`${W} + ${a} + ${c} + ${d} + ${b} + ${H} = ${P}`]];
  /** n = steps that are over: the two lengths that are not written come with the solved perimeter */
  it.veil = (n, said) => (n < 2 ? veil({ hide: HIDDEN }) : said === 'shown' ? Object.fromEntries(HIDDEN.map((x) => [sideId(x.slice(1)), 'shown'])) : veil({ found: HIDDEN }));
  return it;
}
export function makeDeck(r = Math.random) {
  const next = bag(r, ['0', '1', '2', '3']); let first = true;
  return deckOf(r, () => (first ? ((first = false), 'his') : next()), makeCard, 'lr');
}
