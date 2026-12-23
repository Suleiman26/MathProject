/* qtype tri-3-11-d "שישה סביב נקודה": equal equilateral triangles are put around a point, one after the other, until no gap is left (six). So each angle is
   360° : 6 = 60°. Then the same with isosceles triangles of another apex angle: how many fit? Pure, no React. Later cards: how many fit, and backwards. */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';

export const TEXT = {
  title: 'שישה סביב נקודה', given: 'כל המשולשים בערמה הם משולשים שווי צלעות זהים',
  label1: '1. ממלאים את הסיבוב', ask1: 'שימו משולשים סביב הנקודה, עד שלא נשאר רווח',
  more: 'עוד משולש', less: 'הורדת משולש',
  hint: 'אפשר גם ללחוץ על הערמה',
  none: 'קודם שימו משולשים סביב הנקודה', gap: 'נשאר עוד רווח סביב הנקודה', over: 'יש משולשים שנמצאים זה על זה',
  solved1: 'שישה משולשים, בלי רווח',
  label2: '2. גודל הזווית', ask2: 'מה גודל כל אחת מהזוויות שליד הנקודה?',
  label3: '3. משולשים אחרים', later1: '1. כמה משולשים?', later2: '2. זווית הראש', half: 'סביב נקודה יש [[360°]], לא [[180°]]',
  lesson2: 'הזוויות סביב נקודה הן יחד [[360°]], ולכן מספר המשולשים הוא [[360°]] חלקי זווית הראש',
  lesson: 'הזוויות סביב נקודה הן יחד [[360°]], ולכן כל זווית במשולש שווה צלעות היא [[360° : 6 = 60°]]',
};
export const PILE = 8, FULL = 6;
/** the apex angles of step 3: all divide 360, never 60 */
export const APEX = [20, 24, 30, 36, 40, 45, 72, 90, 120];
/** the drawing of step 1 (px): the point, the side, where the pile lies */
export const STAGE = { W: 288, H: 200 }, POINT = [98, 100], SIDE = 88, PILE_AT = [236, 104];
const RAD = Math.PI / 180;
/** triangle i (0, 1, …) around the point: [the point, corner, corner], screen px; `from` = where the first one starts (degrees) */
export function placed(i, from) { const at = (d) => [POINT[0] + SIDE * Math.cos(d * RAD), POINT[1] - SIDE * Math.sin(d * RAD)]; return [POINT, at(from + 60 * i), at(from + 60 * (i + 1))]; }
export function checkCount(n) {
  if (!n) return { empty: true, note: TEXT.none };
  return n === FULL ? { ok: true } : { ok: false, msg: n < FULL ? TEXT.gap : TEXT.over };
}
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
    rows4: [{ name: 'זווית הראש', unit: 'מעלות' }], check4: (vals) => checkBoxes([back], vals, (i, v) => checkBack(m, v), ['זווית']), solved4: `זווית הראש היא [[360° : ${m} = ${back}°]]`,
  };
}
/** the nine angles by turns, each with every one of the other eight before a pair comes again; never the same one twice in a row, also where one round of nine meets the next */
function turns(r) {
  const all = APEX.map(String), next = bag(r, all), other = Object.fromEntries(all.map((k) => [k, bag(r, all.filter((x) => x !== k))])); let last = null, kept = null;
  return () => { let k = kept ?? next(); kept = null; if (k === last) { kept = k; k = next(); } last = k; return `${k}/${other[k]()}`; };
}
export const makeDeck = (r = Math.random) => deckOf(r, turns(r), makeCard, 'sa');
