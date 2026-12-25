/* qtype py-2-1-a "מרחק על רשת משבצות": two points on squared paper. The student counts the squares across and up / down, the right triangle
   appears, and the distance comes from it. A third of the cards come out whole, the others are rounded to two decimals (his rule).
   Pure, no React. Test: node --test src/topics/pythagoras/types/grid-distance.test.mjs */
import { bag, deckOf, pick, ri } from '../../equations-advanced/more-kit.js';
import { checkBoxes, readNum, same } from '../../statistics/num-check.js';
import { onceCheck } from '../../statistics/once-check.js';
import { layout } from '../../../components/geo/geo-core.js';
import { CM, D2, SAY, onceMsgs, roughly, squareOf } from './y1-kit.js';

export const TEXT = {
  title: 'מרחק על רשת משבצות', labels: ['1. סופרים', '2. המרחק'], row2: 'המרחק',
  text: `כל משבצת היא [[1]]\u00A0${CM} על [[1]]\u00A0${CM}. מה המרחק בין [[A]] ל-[[B]]? אם צריך, עגלו לשתי ספרות אחרי הנקודה`,
  lesson: (high) => `המשבצות לצד ו${high} הן הניצבים, והמרחק בין הנקודות הוא היתר`,
};
/* the paper: 12 × 7 squares of 22px on a 288 × 168 stage, the same on every card (low: the keypad is open while they count) */
export const COLS = 12, ROWS = 7, H = 168, PAD = [12, 7];
export const LEG_X = 's:A_C', LEG_Y = 's:B_C', DIST = 's:AB';
export const WHOLE = [[3, 4], [4, 3], [8, 6], [12, 5]];
export const LONG = (() => { const o = []; for (let x = 2; x <= 9; x++) for (let y = 2; y <= ROWS; y++) if (!Number.isInteger(Math.hypot(x, y))) o.push([x, y]); return o; })();
export const KINDS = ['whole', 'long'];

export function gridFig({ dx, dy, sx, sy, at: [x, y] }) {
  const A = [x, y], B = [x + sx * dx, y + sy * dy];
  // each letter stands in the middle of a square beside its point (never on a line): away from the triangle when the paper goes on there
  const inside = ([p, q]) => p > 0 && p < COLS && q > 0 && q < ROWS, spot = (P, ways) => ways.map(([u, w]) => [P[0] + u / 2, P[1] + w / 2]).find(inside);
  const _a = spot(A, [[-sx, -sy], [-sx, sy], [sx, -sy]]), _b = spot(B, [[sx, sy], [sx, -sy], [-sx, sy]]);
  return {
    points: { A, B, _C: [B[0], A[1]], _a, _b }, hide: ['A', 'B', '_C', '_a', '_b'], frame: [[0, 0], [COLS, ROWS]], handles: ['_a', '_b'],
    polys: [{ id: 't', pts: ['A', '_C', 'B'] }], angles: [{ v: '_C', a: 'A', b: 'B', right: true }],
    sides: [{ a: 'A', b: '_C', value: String(dx) }, { a: '_C', b: 'B', value: String(dy) }, { a: 'A', b: 'B', value: Number.isInteger(Math.hypot(dx, dy)) ? String(Math.hypot(dx, dy)) : Math.hypot(dx, dy).toFixed(2) }],
  };
}
/** the squared paper as a layer under the figure. Its lines stop around every text that shows now, so no letter or number stands on a line */
export function paper(fig, all) {
  const texts = all ? layout(fig, { H, pad: PAD }).texts : [];
  const cut = (from, to, hit) => {                       // [from, to] without the parts under a text
    let parts = [[from, to]];
    for (const [a, b] of hit) parts = parts.flatMap(([p, q]) => (b <= p || a >= q ? [[p, q]] : [[p, a], [b, q]].filter(([m, n]) => n - m > 1)));
    return parts;
  };
  const x0 = PAD[0], y0 = PAD[1], x1 = x0 + COLS * 22, y1 = y0 + ROWS * 22, n = (v) => Math.round(v * 10) / 10;
  let d = '';
  for (let i = 0; i <= COLS; i++) { const x = x0 + i * 22; for (const [a, b] of cut(y0, y1, texts.filter((t) => Math.abs(t.x - x) < t.w / 2 + 2).map((t) => [t.y - t.h / 2 - 2, t.y + t.h / 2 + 2]))) d += `M${x} ${n(a)}V${n(b)}`; }
  for (let i = 0; i <= ROWS; i++) { const y = y0 + i * 22; for (const [a, b] of cut(x0, x1, texts.filter((t) => Math.abs(t.y - y) < t.h / 2 + 2).map((t) => [t.x - t.w / 2 - 2, t.x + t.w / 2 + 2]))) d += `M${n(a)} ${y}H${n(b)}`; }
  return () => [{ id: 'paper', d, cls: 'pyy-sq', segs: [] }];
}
export function makeCard(r, kind, key) {
  const whole = kind === 'whole', [dx, dy] = pick(r, whole ? WHOLE : LONG), sx = r() < 0.5 ? 1 : -1, sy = r() < 0.5 ? 1 : -1, d = D2(Math.hypot(dx, dy)), sq = dx * dx + dy * dy;
  // a place on the paper: the points keep off its edge when there is room, and every text finds a clear place
  const span = (n, max) => (max - n >= 2 ? [1, max - n - 1] : [0, max - n]);
  let v = null, fig = null;
  for (let t = 0; t < 40; t++) {
    const lx = ri(r, ...span(dx, COLS)), ly = ri(r, ...span(dy, ROWS));
    v = { dx, dy, sx, sy, at: [sx > 0 ? lx : lx + dx, sy > 0 ? ly : ly + dy] }; fig = gridFig(v);
    if (!layout(fig, { H, pad: PAD }).errors.length) break;
  }
  const side = sx > 0 ? 'ימינה' : 'שמאלה', high = sy > 0 ? 'למעלה' : 'למטה';
  return {
    key, kind, ...v, fig, side, high, d, sq, whole, before: paper(fig, false), under: paper(fig, true),
    answers: [dx, dy], rows1: [`משבצות ${side}`, `משבצות ${high}`], text: TEXT.text, sig: `${dx}-${dy}`,
    figLabels: ['רשת משבצות, ועליה הנקודות A ו-B', `משולש ${'ישר-זווית'} על הרשת: ${dx} משבצות ${side} ו-${dy} משבצות ${high}, המרחק AB הוא היתר`],
    solved1: `[[${dx}]] ${side} ו-[[${dy}]] ${high}`,
    solved2: [`${dx}^2 + ${dy}^2 = ${sq}`, `√${sq} ${whole ? '=' : '≈'} ${whole ? d : d.toFixed(2)}`],
  };
}
export function wrongCount(it, i, v) {
  const want = it.answers[i];
  if (v <= 0) return 'מספר המשבצות גדול מ-[[0]]';
  if (Math.abs(v - want) === 1) return 'סופרים את המשבצות, לא את הקווים';
  return i ? `סופרים משבצות ${it.high}, מהגובה של [[A]] עד הגובה של [[B]]` : `מתחילים ב-[[A]] וסופרים משבצות ${it.side}, עד שנמצאים בדיוק ${it.sy > 0 ? 'מתחת ל-' : 'מעל '}[[B]]`;
}
export const check1 = (it, vals) => onceCheck(it, 'count', vals, (x) => {
  const [a, b] = x.map(readNum);
  if (it.dx !== it.dy && a === it.dy && b === it.dx) return { missing: [0, 1], note: `החלפתם בין התיבות: קודם ${it.side}, ואחר כך ${it.high}` };
  return onceMsgs(checkBoxes(it.answers, x, (i, v) => wrongCount(it, i, v), ['מספר הראשון', 'מספר השני']));
});
/** within 0.01 of the rounded distance */
export const near = (it, v) => v !== null && Math.abs(v - it.d) <= 0.0101;
export function wrongDist(it, v) {
  const { dx, dy, sq, d } = it, long = Math.max(dx, dy);
  if (v <= 0) return SAY.positive;
  if (same(v, sq)) return squareOf(sq, 'המרחק');
  if (same(v, dx + dy)) return 'זו הדרך לאורך הקווים. המרחק הוא הקו הישר';
  if (v <= long) return `המרחק הוא היתר, ולכן הוא ארוך מ-[[${long}]]`;
  if (v > dx + dy) return `הקו הישר קצר מהדרך לאורך הקווים, [[${dx + dy}]] ${CM}`;
  if (!it.whole && Math.abs(v - Math.hypot(dx, dy)) <= 0.5 && roughlyRounded(v, d)) return 'כמעט: כתבו שתי ספרות אחרי הנקודה';
  if (roughly(v, Math.sqrt(Math.abs(dx * dx - dy * dy)))) return 'המרחק הוא היתר: מחברים את הריבועים, לא מחסרים';
  return `ריבוע המרחק שווה לסכום הריבועים של [[${dx}]] ושל [[${dy}]]`;
}
const roughlyRounded = (v, d) => same(v * 10, Math.round(v * 10)) && Math.abs(v - d) <= (Number.isInteger(v) ? 0.5 : 0.1);
export const check2 = (it, vals) => onceCheck(it, 'dist', vals, (x) => checkBoxes([it.d], x.map((s) => (near(it, readNum(s)) ? String(it.d) : s)), (i, v) => wrongDist(it, v), [TEXT.row2]));
/** what the drawing shows: k = 0 only the points, 1 the triangle with its "?", 2 all found */
/** the student's own equation for the distance (components/eqbox/PythSteps.jsx, fixes board #209) */
export const eqSpec = (it) => ({ kind: 'hyp', known: [it.dx, it.dy], what: 'המרחק בין [[A]] ל-[[B]]', name: 'AB', near: it.whole ? undefined : (v) => near(it, v) });
export const light = (k, st = []) => (k === 0
  ? { veil: { [LEG_X]: 'hide', [LEG_Y]: 'hide', [DIST]: 'hide' } }
  : { veil: { [LEG_X]: st[0] === 'shown' ? 'shown' : 'found', [LEG_Y]: st[0] === 'shown' ? 'shown' : 'found', [DIST]: k === 1 ? 'ask' : st[1] === 'shown' ? 'shown' : 'found' }, states: st[1] === 'done' ? { [DIST]: 'ok' } : {} });
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS, [1, 2]), makeCard, 'gd');
