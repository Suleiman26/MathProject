/* "ריבועים נטויים" (qtypes pr-4-1-e), tab "תרגול נוסף" of chapter "4. שורשים", group "א. שורשים מדויקים".
   A grid of 8 × 7 dots, one corner is given. Step 1: mark the next corner so that the square has the wanted area (the square is drawn on that
   side: a left turn, or the other side when it leaves the grid). While building, the student's own square is cut: the dashed square around it and
   four triangles, without numbers, so the area can be counted before the check and Pythagoras is not needed. Step 2: the side. Step 3:
   between which two whole numbers. Areas: only 2, 5, 8, 10, 13, 17, 18, 20 (3, 6, 7, 11 … cannot be built on a grid), never a square number.
   Pure logic, no React. Screen: ./TiltedSquare.jsx. Tests: node --test src/topics/powers-roots/tilted-square.test.mjs */
import { bag, deckOf, shuffle, pick } from '../equations-advanced/more-kit.js';
import { readNum } from '../statistics/num-check.js';

export const TEXT = {
  title: 'ריבועים נטויים',
  label1: '1. בונים את הריבוע', label2: '2. אורך הצלע', label3: '3. בין אילו מספרים?',
  how: 'השטח של ריבוע נטוי: הריבוע המקווקו שמסביבו פחות ארבעת המשולשים שבפינות',
  ask1: 'הנקודה הכהה היא קודקוד של הריבוע. סמנו את הקודקוד הבא, והריבוע יצויר לבד',
  out: 'הריבוע על הצלע הזאת יוצא מהרשת. בחרו נקודה אחרת',
  whole: 'כתבו מספרים שלמים',
  lesson: 'אורך הצלע של ריבוע הוא השורש של השטח שלו, גם כשהוא לא מספר שלם',
};
export const WIN = [[0, 7], [0, 6]];
/** the steps of the side: p across and q up (or the other way round) */
export const SIDES = [[1, 1], [1, 2], [2, 2], [1, 3], [2, 3], [1, 4], [3, 3], [2, 4]];
const inGrid = ([x, y]) => x >= WIN[0][0] && x <= WIN[0][1] && y >= WIN[1][0] && y <= WIN[1][1];
export const isSquare = (n) => Number.isInteger(Math.sqrt(n));
const N = (s) => `[[${s}]]`;

/** the square on the side A → B: { pts, p, q, area }, or null when it leaves the grid on both sides */
export function squareOn(A, B) {
  const [dx, dy] = [B[0] - A[0], B[1] - A[1]];
  for (const [nx, ny] of [[-dy, dx], [dy, -dx]]) {
    const pts = [A, B, [B[0] + nx, B[1] + ny], [A[0] + nx, A[1] + ny]];
    if (pts.every(inGrid)) return { pts, p: Math.abs(dx), q: Math.abs(dy), area: dx * dx + dy * dy };
  }
  return null;
}
/** the cut of a tilted square: the box around it and its four triangles (null: the square is not tilted) */
export function cutOf({ pts, p, q }) {
  if (!p || !q) return null;
  const xs = pts.map((t) => t[0]), ys = pts.map((t) => t[1]), [l, r, d, u] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const edge = ([x, y]) => (x === l || x === r) && (y === d || y === u);
  return { box: [[l, d], [r, d], [r, u], [l, u]], tris: pts.map((a, i) => { const b = pts[(i + 1) % 4]; return [a, [[a[0], b[1]], [b[0], a[1]]].find(edge), b]; }), big: (p + q) ** 2, four: 2 * p * q };
}
/** what the student's own point draws (nothing is coloured by right or wrong) */
export function drawOn(A, B, ok) {
  if (!B) return [];
  const s = squareOn(A, B); if (!s) return [{ kind: 'poly', tone: 'own', pts: [A, B] }];
  const c = cutOf(s), poly = (tone, pts) => ({ kind: 'poly', close: true, tone, pts });
  return [...(c ? [...c.tris.map((t) => poly('cut', t)), poly('box', c.box)] : []), poly(ok ? 'sq-ok' : 'sq', s.pts)];
}
const DOTS = Array.from({ length: 56 }, (_, i) => [i % 8, Math.floor(i / 8)]);
/** the places that are right from A */
export const places = (A, area) => DOTS.filter((B) => { const s = !(B[0] === A[0] && B[1] === A[1]) && squareOn(A, B); return s && s.area === area; });

export function card(key, area, A) {
  const other = isSquare(2 * area) ? 4 * area : 2 * area, lo = Math.floor(Math.sqrt(area));
  return { key, area, A, other, half: area / 2, lo, hi: lo + 1, right: places(A, area), sig: `${area}@${A}` };
}
export function make(r, area, key) {
  const it = card(key, area, pick(r, DOTS.filter((A) => places(A, area).length >= 2)));
  return { ...it, answer: pick(r, it.right), opts: shuffle(r, OPTS(it)) };
}
/** his own example first; then a bag of the eight areas, never the same one twice in a row */
export function makeDeck(r = Math.random) {
  const deal = deckOf(r, bag(r, SIDES.map(([p, q]) => p * p + q * q)), make, 'ts');
  let last = null;
  return () => {
    let it = last ? deal() : { ...card('first', 10, [2, 1]), answer: [5, 2], opts: shuffle(r, OPTS(card('first', 10, [2, 1]))) };
    while (last && it.area === last.area) it = deal();
    last = it; return it;
  };
}

/* step 1 */
export const head = (it) => `בונים ריבוע ששטחו ${N(it.area)} על רשת שבה המרחק בין שתי נקודות שכנות בשורה הוא ${N(1)}`;
/** says how HIS square is counted; true for the place that was checked, also after the point has moved */
export function msg1(it, B) {
  const s = squareOn(it.A, B), c = cutOf(s);
  if (!c) return `הריבוע שבדקתם לא נטוי, והשטח שלו הוא ${N(`${s.p + s.q} * ${s.p + s.q} = ${s.area}`)}`;
  return `בריבוע שבדקתם: שטח הריבוע המקווקו ${N(c.big)}, ארבעת המשולשים יחד ${N(c.four)}, ולכן השטח ${N(s.area)} ולא ${N(it.area)}`;
}
export const check1 = (it, [B]) => {
  const s = squareOn(it.A, B);
  return !s ? { empty: true, note: TEXT.out } : s.area === it.area ? { ok: true } : { msg: msg1(it, B), bad: { p: B, i: 0 } };
};
export function solved1(it) {
  const [p, q] = SIDES.find(([a, b]) => a * a + b * b === it.area);
  return `הריבוע המקווקו פחות ארבעת המשולשים: ${N(`${(p + q) ** 2} - ${2 * p * q} = ${it.area}`)}`;
}
export const step1 = (it) => ({
  label: TEXT.label1, ask: TEXT.ask1, look: 'dots', win: WIN, n: 1, clearNote: true,
  given: [{ kind: 'point', at: it.A }], own: ([B]) => drawOn(it.A, B), check: (pts) => check1(it, pts), answer: [it.answer],
  after: ([B]) => drawOn(it.A, B, true), solved: solved1(it),
});

/* step 2: two roots and two numbers, so "the only root" is not an answer */
const OPTS = (it) => [{ key: 'root', text: N(`√${it.area}`) }, { key: 'area', text: N(it.area) }, { key: 'half', text: N(it.half) }, { key: 'other', text: N(`√${it.other}`) }];
export const ask2 = (it) => `מה אורך הצלע של ריבוע ששטחו ${N(it.area)}?`;
export const why2 = (it) => `השטח הוא צלע כפול צלע: ${N(`√${it.area} * √${it.area} = ${it.area}`)}`;
export function wrong2(it, k) {
  if (k === 'other') return `צלע של ${N(`√${it.other}`)} נותנת שטח ${N(it.other)}, ולא ${N(it.area)}`;
  const s = k === 'area' ? it.area : it.half;
  return `${k === 'area' ? `${N(s)} הוא השטח. ` : ''}צלע של ${N(s)} נותנת שטח ${N(Math.round(s * s * 100) / 100)}, ולא ${N(it.area)}`;
}

/* step 3 */
export const ask3 = (it) => `${N(`√${it.area}`)} נמצא בין שני מספרים שלמים עוקבים. מה הם?`;
export const ROWS3 = [{ name: 'גדול מ-' }, { name: 'קטן מ-' }];
export function check3(it, vals) {
  const S = it.area, R = N(`√${S}`), nums = vals.map(readNum), sq = (v) => N(`${v}^2 = ${v * v}`);
  if (vals.every((v) => !String(v || '').trim())) return { empty: true };
  const off = nums.findIndex((v) => v === null || !Number.isInteger(v) || v < 0);
  if (off >= 0) return { missing: [off], note: String(vals[off] || '').trim() ? TEXT.whole : 'השלימו את שני המספרים' };
  const [lo, hi] = nums, ok = [lo === it.lo, hi === it.hi], msgs = [];
  if (!ok[0]) msgs.push(lo * lo > S ? `${sq(lo)}, יותר מ-${N(S)}, ולכן ${R} קטן מ-${N(lo)}` : `${R} גדול מ-${N(lo)}, אבל יש מספר שלם קרוב יותר`);
  if (!ok[1]) msgs.push(hi * hi < S ? `${sq(hi)}, פחות מ-${N(S)}, ולכן ${R} גדול מ-${N(hi)}` : `${R} קטן מ-${N(hi)}, אבל יש מספר שלם קרוב יותר`);
  return { ok, msgs };
}
export const solved3 = (it) => `${N(`${it.lo * it.lo} < ${it.area} < ${it.hi * it.hi}`)}, ולכן ${N(`${it.lo} < √${it.area} < ${it.hi}`)}`;
