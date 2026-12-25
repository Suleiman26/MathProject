/* qtype tri-3-11-d "משולשים סביב נקודה": the student puts equal equilateral triangles around a point himself (board #243): drags one, turns it, and near a
   fitting place it goes there by itself and stays. As many as fit: six. So each angle is 360° : 6 = 60°. Then the same with isosceles triangles of
   another apex angle: how many fit? Pure, no React. Later cards: how many fit, and backwards. */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';

export const TEXT = {
  title: 'משולשים סביב נקודה', given: 'כל המשולשים בערמה הם משולשים שווי צלעות זהים',
  label1: '1. ממלאים את העיגול', ask1: 'הכניסו כמה שיותר משולשים לעיגול, עם קודקוד בנקודה, בלי רווחים ובלי שיכסו זה את זה',
  turn: 'סיבוב', go: 'לנקודה', back: 'ביטול', piece: 'משולש. החצים מזיזים אותו, מקש הרווח מסובב אותו, ומקש האישור שם אותו ליד הנקודה', knob: 'ידית סיבוב',
  start: 'גררו משולש אל הנקודה. מסובבים אותו בידית שלידו, בשתי אצבעות או בכפתור "סיבוב"',
  spin: 'סובבו את המשולש, עד שהצלע שלו צמודה למשולש שלידו', near: 'קרבו קודקוד אחד של המשולש אל הנקודה',
  more: 'יש מקום לעוד משולש? הכניסו אותו. אין מקום? לחצו על "בדיקה"', cover: 'המשולש הזה מכסה משולשים אחרים. החזירו אותו לערמה',
  none: 'קודם שימו משולשים סביב הנקודה', gap: 'נשאר עוד רווח סביב הנקודה', loose: 'המשולש האחרון עוד לא במקום. סובבו אותו או הזיזו אותו', over: 'המשולש האחרון מכסה משולשים אחרים',
  solved1: 'שישה משולשים, בלי רווחים',
  label2: '2. גודל הזווית', ask2: 'מה גודל כל אחת מהזוויות שליד הנקודה?',
  label3: '3. משולשים אחרים', later1: '1. כמה משולשים?', later2: '2. זווית הראש', half: 'סביב נקודה יש [[360°]], לא [[180°]]',
  lesson2: 'הזוויות סביב נקודה הן יחד [[360°]], ולכן מספר המשולשים הוא [[360°]] חלקי זווית הראש',
  lesson: 'הזוויות סביב נקודה הן יחד [[360°]], ולכן כל זווית במשולש שווה צלעות היא [[360° : 6 = 60°]]',
};
export const PILE = 8, FULL = 6;
/** the apex angles of step 3: all divide 360, never 60 */
export const APEX = [20, 24, 30, 36, 40, 45, 72, 90, 120];
/** the drawing of step 1 (px): the point, the side, where the pile lies. A triangle is { at: its middle, rot }: rot = the way from the middle to one of its
    corners, degrees, upwards positive; the other two corners at rot + 120 and rot + 240 */
export const STAGE = { W: 288, H: 212 }, POINT = [92, 106], SIDE = 84, R = SIDE / Math.sqrt(3), PILE_AT = [239, 118], KNOB = 70;
/** one press of the button; how near is near enough: the middle (px), the turn (degrees), the corner of the first triangle (px) */
export const TURN = 30, NEAR = { at: 32, rot: 20, corner: 44 };
const RAD = Math.PI / 180, add = (p, d, k) => [p[0] + k * Math.cos(d * RAD), p[1] - k * Math.sin(d * RAD)], far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export const cornersOf = ({ at, rot }) => [0, 120, 240].map((d) => add(at, rot + d, R));
/** the turn from a to b that looks the same (three corners): −60 … 60 */
export const twist = (a, b) => { const d = (((b - a) % 120) + 120) % 120; return d > 60 ? d - 120 : d; };
/** place k (0 … 5) around the point, when the first triangle starts at `base` degrees: a corner on the point, the angle base + 60k … base + 60(k + 1) */
export const placeAt = (base, k) => ({ at: add(POINT, base + 60 * k + 30, R), rot: base + 60 * k + 90 });
/** the value of the step: base = null | degrees, on = [{ k, rot }] the triangles in their places, in the order they came, cur = the one in the hand
    { at, rot, home: true while it lies on the pile } */
export const START = { base: null, on: [], cur: { at: PILE_AT, rot: 90, home: true } };
export const poseOf = (base, { k, rot }) => ({ at: placeAt(base, k).at, rot });
export const freeOf = (v) => [0, 1, 2, 3, 4, 5].filter((k) => !v.on.some((x) => x.k === k));
/** cur was let go (dragged, turned, moved by a key): → the new value. It goes into its place when it is near one, and stays; away from the circle it goes back to the pile */
export function settle(v, cur) {
  const lock = (base, k) => { const rot = cur.rot + twist(cur.rot, placeAt(base, k).rot); return { base, on: [...v.on, { k, rot }], cur: START.cur }; };
  if (cur.home) return { ...v, cur };
  if (far(cur.at, POINT) > SIDE + 8) return { ...v, cur: { at: PILE_AT, rot: cur.rot, home: true } };
  if (v.base === null) {
    // the first one: its nearest corner goes to the point, the turn is the student's own
    const i = cornersOf(cur).map((c) => far(c, POINT)).reduce((b, d, j, all) => (d < all[b] ? j : b), 0);
    if (far(cornersOf(cur)[i], POINT) > NEAR.corner) return { ...v, cur };
    const base = (((Math.round(cur.rot) + 120 * i + 150) % 360) + 360) % 360; return lock(base, 0);
  }
  const k = freeOf(v).find((x) => { const p = placeAt(v.base, x); return far(p.at, cur.at) <= NEAR.at && Math.abs(twist(cur.rot, p.rot)) <= NEAR.rot; });
  return k === undefined ? { ...v, cur } : lock(v.base, k);
}
/** the place cur would take if it were let go now (shown while it is dragged): corners, or null */
export function ghost(v, cur) { const n = settle(v, cur); return n.on.length > v.on.length ? cornersOf(poseOf(n.base, n.on[n.on.length - 1])) : null; }
/** the button "לנקודה": to a free place in which it already fits, or else to the next free one, where it has to be turned */
export function toPoint(v) {
  const { rot } = v.cur; if (v.base === null) return settle(v, { at: add(POINT, rot + 180, R), rot });   // turned as it is, one corner exactly on the point
  const free = freeOf(v), last = v.on[v.on.length - 1].k, order = [1, 2, 3, 4, 5, 6].map((d) => (last + d) % 6).filter((k) => free.includes(k));
  const k = order.find((x) => Math.abs(twist(rot, placeAt(v.base, x).rot)) <= NEAR.rot) ?? order[0] ?? 0;
  return settle(v, { at: placeAt(v.base, k).at, rot });
}
export const turned = (v, by = TURN) => settle(v, { ...v.cur, rot: v.cur.rot + by });
/** one step back: the one in the hand goes to the pile, or else the last one that was placed */
export function undo(v) {
  if (!v.cur.home) return { ...v, cur: { ...v.cur, at: PILE_AT, home: true } };
  const on = v.on.slice(0, -1); return v.on.length ? { base: on.length ? v.base : null, on, cur: { ...v.cur, rot: v.on[on.length].rot } } : v;
}
export const same = (v) => `${v.on.length}${v.cur.home ? '' : ' and one more'}`;
export function checkAround({ on, cur }) {
  if (!on.length && cur.home) return { empty: true, note: TEXT.none };
  if (!cur.home) return on.length === FULL ? { ok: false, msg: TEXT.over } : { empty: true, note: TEXT.loose };
  return on.length === FULL ? { ok: true } : { ok: false, msg: TEXT.gap };
}
/** all six, for "הצגת התשובה" */
export const filled = (base) => ({ base, on: [0, 1, 2, 3, 4, 5].map((k) => ({ k, rot: placeAt(base, k).rot })), cur: { at: PILE_AT, rot: 90, home: true } });
/** the quiet line under the drawing */
export function lineOf(v) {
  if (!v.cur.home) return v.on.length === FULL ? TEXT.cover : v.base !== null && freeOf(v).some((k) => far(placeAt(v.base, k).at, v.cur.at) <= NEAR.at) ? TEXT.spin : TEXT.near;
  return v.on.length ? TEXT.more : TEXT.start;
}
/** where the knob that turns the triangle stands: beyond one of its corners, inside the drawing → its number */
export function knobOf({ at, rot }) { const ok = [0, 1, 2].findIndex((j) => { const [x, y] = add(at, rot + 120 * j, KNOB); return x >= 14 && x <= STAGE.W - 14 && y >= 14 && y <= STAGE.H - 14; }); return ok < 0 ? 0 : ok; }
export const knobAt = ({ at, rot }, j) => add(at, rot + 120 * j, KNOB);
/** a middle that keeps the whole triangle on the drawing */
export const hold = ([x, y]) => [Math.min(STAGE.W - 34, Math.max(34, x)), Math.min(STAGE.H - 34, Math.max(34, y))];
/** a thinner apex has no room for its number: it stands beside the arc (px from the point) until the circle is full */
export const THIN = 30, BESIDE = [24, -30];
/** one isosceles triangle, its apex on the point, for step 3 (unit legs); the frame holds the whole circle */
export function apexFig(apex) {
  const t = apex / 2 * RAD;
  return {
    points: { _o: [0, 0], _p: [-Math.sin(t), Math.cos(t)], _q: [Math.sin(t), Math.cos(t)] }, hide: ['_o', '_p', '_q'], frame: [[-1, -1], [1, 1]],
    polys: [{ id: 't', pts: ['_o', '_p', '_q'] }], sides: [{ a: '_o', b: '_p', ticks: 1 }, { a: '_o', b: '_q', ticks: 1 }], angles: [{ id: 'apex', v: '_o', a: '_p', b: '_q', ...(apex === 90 ? { right: true } : { arcs: 1, ...(apex >= THIN ? { value: `${apex}°` } : {}) }) }],
  };
}
const near = (x, y) => Math.abs(x - y) < 1e-9;
export function check60(v) {
  if (v <= 0) return 'גודל של זווית הוא מספר גדול מ-[[0°]]';
  if (near(v, 30)) return TEXT.half;
  if (near(v, 360)) return 'זה הסיבוב השלם, וליד הנקודה יש שש זוויות שוות';
  return 'שש זוויות שוות ממלאות יחד סיבוב של [[360°]]';
}
export function checkFit(apex, v) {
  if (v <= 0) return 'צריך לפחות משולש אחד';
  if (near(v, 180 / apex)) return TEXT.half;
  if (near(v, apex)) return `[[${apex}°]] הוא גודל הזווית, לא מספר המשולשים`;
  if (near(v, 6)) return `שישה מתאימים לזווית של [[60°]], וכאן הזווית היא [[${apex}°]]`;
  return v < 360 / apex ? `עם המספר הזה נשאר רווח: כל משולש ממלא [[${apex}°]]` : `אין מקום לכל כך הרבה משולשים: כל אחד ממלא [[${apex}°]]`;
}
/** backwards: m triangles fill the circle, how big is the apex angle? */
export function checkBack(m, v) {
  if (v <= 0) return 'גודל של זווית הוא מספר גדול מ-[[0°]]';
  if (near(v, m)) return `[[${m}]] הוא מספר המשולשים, לא גודל הזווית`;
  if (near(v, 180 / m)) return TEXT.half;
  return `[[${m}]] זוויות שוות ממלאות יחד סיבוב של [[360°]]`;
}
/** the first card of a visit: the six triangles, 60°, how many of others fit. Every later card: how many fit, and backwards with another angle */
export function makeCard(r, pair, key) {
  const [kind, other] = pair.split('/'), first = key === 'sa1', back = Number(other), m = 360 / back, apex = Number(kind), n = 360 / apex, from = pick(r, [0, 10, 20, 30, 40, 50]);
  return {
    key, kind, apex, n, from, fig: apexFig(apex), first, back, m, sig: first ? kind : pair,
    figLabel: `נקודה וערמה של משולשים שווי צלעות`, figLabel3: `משולש שווה שוקיים. זווית הראש שלו, ליד הנקודה, היא ${apex} מעלות`,
    rows2: [{ name: 'כל זווית', unit: 'מעלות' }], check2: (vals) => checkBoxes([60], vals, (i, v) => check60(v), ['זווית']), solved2: 'כל זווית היא [[360° : 6 = 60°]]',
    ask3: `${first ? 'ועכשיו: כמה' : 'כמה'} משולשים שווי שוקיים זהים, עם זווית ראש של [[${apex}°]] ליד הנקודה, ממלאים את כל הסיבוב?`,
    rows3: [{ name: 'משולשים', unit: '' }], check3: (vals) => checkBoxes([n], vals, (i, v) => checkFit(apex, v), ['מספר']), solved3: `מספר המשולשים: [[360° : ${apex}° = ${n}]]`,
    ask4: `[[${m}]] משולשים שווי שוקיים זהים ממלאים את כל הסיבוב, וזווית הראש של כל אחד נמצאת ליד הנקודה. מה גודל זווית הראש?`,
    rows4: [{ name: 'הזווית', unit: 'מעלות' }], check4: (vals) => checkBoxes([back], vals, (i, v) => checkBack(m, v), ['זווית']), solved4: `זווית הראש היא [[360° : ${m} = ${back}°]]`,
  };
}
/** the nine angles by turns, each with every one of the other eight before a pair comes again; never the same one twice in a row, also where one round of nine meets the next */
function turns(r) {
  const all = APEX.map(String), next = bag(r, all), other = Object.fromEntries(all.map((k) => [k, bag(r, all.filter((x) => x !== k))])); let last = null, kept = null;
  return () => { let k = kept ?? next(); kept = null; if (k === last) { kept = k; k = next(); } last = k; return `${k}/${other[k]()}`; };
}
export const makeDeck = (r = Math.random) => deckOf(r, turns(r), makeCard, 'sa');
