/* qtype qd-6-1-e "משקפים חצי דלתון": T, R, B and the line TB on dot paper. Step 1: L, the mirror image of R in the line TB (judged by the sides of a
   kite: TL = TR and BL = BR, whole numbers). Step 2: ∢R and ∢T are given (rounded) → ∢L and ∢B. His letters: T top, R right, B bottom, L left;
   a lying card is the same drawing turned by a quarter. Pure, no React. */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { checkNums, noAngle } from './qd-kit.js';
import { WIN, SPOTS, N, across, angleAt, arc, clear90, cross, dash, dot, fits, onLine, point, poly, sq, square, vec, within } from './g1-kit.js';

export const TEXT = {
  title: 'משקפים חצי דלתון', label1: '1. מציבים את הקודקוד הרביעי', label2: '2. הזוויות של הדלתון',
  lesson: 'שני הצדדים של הישר [[TB]] הם כמו תמונה במראה, ולכן זוויות הצד [[∢R]] ו-[[∢L]] שוות',
};
export const isMirror = ({ T, R, B }, L) => !onLine(L, T, B) && !(L[0] === R[0] && L[1] === R[1]) && sq(T, L) === sq(T, R) && sq(B, L) === sq(B, R);
/** the mirror image of p in the line ab (exact fractions) */
export function mirror(p, a, b) { const d = vec(a, b), t = dot(vec(a, p), d) / dot(d, d); return [0, 1].map((i) => 2 * (a[i] + t * d[i]) - p[i]); }
const side = (it, p) => Math.sign(cross(vec(it.T, it.B), vec(it.T, p)));
export const far = (it, p) => Math.abs(cross(vec(it.T, it.B), vec(it.T, p))) / Math.sqrt(sq(it.T, it.B));

export function check(it, L) {
  const d = far(it, L), tb = N('TB'), l = N('L'), r = N('R'), bad = { p: L, i: 0 };
  if (isMirror(it, L)) return { ok: true };
  if (onLine(L, it.T, it.B)) return { empty: true, note: `${l} נמצאת על הישר ${tb}, ואז אין מרובע. הזיזו אותה` };
  if (side(it, L) === side(it, it.R)) return { msg: `${l} ו-${r} נמצאות באותו צד של הישר ${tb}`, bad };
  if (dot(vec(it.R, L), vec(it.T, it.B)) !== 0) return { msg: `${it.stand ? `${l} לא באותו גובה כמו ${r}` : `${l} לא בדיוק מול ${r}`}: הקטע ${N('RL')} לא חותך את ${tb} בזווית ישרה`, bad };
  return { msg: `${l} מול ${r}, אבל לא באותו מרחק מהישר ${tb}: מ-${l} אל הישר ${d === 1 ? 'משבצת אחת' : `${N(d)} משבצות`}. ספרו גם מ-${r}`, bad };
}
export const given = (it) => [dash('axis', across(it.T, it.B)), poly('half', [it.T, it.R, it.B], false), point(it.T, 'T'), point(it.R, 'R'), point(it.B, 'B')];
export const own = (it, L) => (L ? [...(onLine(L, it.T, it.B) ? [] : [poly('own2', [it.T, L, it.B], false)]), point(L, 'L')] : []);
export function drawn(it, k) {
  const { T, R, B, L, M } = it;
  return [poly('kite', [T, R, B, L]), dash('walk', [R, L]), square(M, R, it.up > it.down ? T : B, 0.36), ...(k ? [arc(R, T, B, 0.62), arc(T, R, L, 0.62), ...(k > 1 ? [arc(L, T, B, 0.62), arc(B, R, L, 0.62)] : [])] : []), point(L, 'L')];
}
export const step1 = (it, k = 0) => ({
  label: TEXT.label1, ask: `סמנו את ${N('L')}: השיקוף של ${N('R')} בישר ${N('TB')}, כמו במראה. כך יוצא הדלתון ${N('TRBL')}`, look: 'dots', win: WIN, n: 1, clearNote: 'all', given: given(it), own: ([L]) => own(it, L),
  check: ([L]) => check(it, L), answer: [it.L], after: () => drawn(it, k), solved: `${N('L')} נמצאת מול ${N('R')}, וגם היא במרחק ${N(it.half)} משבצות מ-${N('TB')}`,
});

const sign = (x) => (Math.abs(x - Math.round(x)) < 1e-9 ? '=' : '≈');
export function angles(it) {
  const { r, t, b } = it;
  return checkNums(it, 2, {
    answers: [r, b], names: ['זווית [[L]]', 'זווית [[B]]'],
    msg: (i, v) => {
      if (noAngle(v)) return 'בדלתון הזה כל זווית גדולה מ-[[0°]] וקטנה מ-[[180°]]';
      if (i === 0) return v === t ? 'זו הזווית [[∢T]], אבל [[∢L]] היא השיקוף של [[∢R]] בישר [[TB]]' : v === b ? 'זו הזווית [[∢B]], אבל [[∢L]] היא השיקוף של [[∢R]] בישר [[TB]]' : '[[∢L]] היא השיקוף של [[∢R]] בישר [[TB]]';
      if (v === t) return '[[∢B]] לא שווה ל-[[∢T]]: רק זוויות הצד שוות';
      if (v === 360 - r - t) return 'החסרתם מ-[[360°]] רק את [[∢R]] ואת [[∢T]], ובמרובע יש עוד זווית';
      if ((v === 180 - t || v === 180 - r) && [r + r, r + t, r + b, t + b].every((x) => x !== 180)) return 'שתי זוויות של הדלתון הזה לא משלימות זו את זו ל-[[180°]]';
      return 'סכום ארבע הזוויות הוא [[360°]], ושתיים מהן שוות זו לזו';
    },
  });
}
/** T, the parts of TB (up, down) and half of RL → a card; way: 'stand' (T on top) | 'right' | 'left' (where T is when the kite lies) */
export function card(key, kind, way, T, up, down, half) {
  const at = (x, y) => (way === 'stand' ? [x, y] : way === 'right' ? [y, -x] : [-y, x]), put = (x, y) => { const v = at(x, y); return [T[0] + v[0], T[1] + v[1]]; };
  const M = put(0, -up), B = put(0, -up - down), R = put(half, -up), L = put(-half, -up), A = { T: angleAt(T, R, L), R: angleAt(R, T, B), B: angleAt(B, R, L) };
  const r = Math.round(A.R), t = Math.round(A.T), it = { key, kind, stand: way === 'stand', way, T, B, R, L, M, up, down, half, A, r, t, b: 360 - 2 * r - t, sig: `${way}-${T}-${up}-${down}-${half}` };
  it.ask2 = `בדלתון הזה [[∢R ${sign(A.R)} ${r}°]] ו-[[∢T ${sign(A.T)} ${t}°]] (מעוגל למעלות שלמות). מצאו את [[∢L]] ואת [[∢B]]`;
  it.check2 = angles(it);
  it.solved2 = '[[∢L]] שווה ל-[[∢R]], ו-[[∢B]] היא מה שנשאר מ-[[360°]]';
  it.line = `${t} + ${r} + ${it.b} + ${r} = 360`;
  return it;
}
export const SHAPES = [2, 3, 4].flatMap((h) => Array.from({ length: 64 }, (_, i) => [(i % 8) + 1, Math.floor(i / 8) + 1, h])).filter(([u, d, h]) => {
  if (u === d || Math.max(u, d) > 6 || u + d < 4) return false;
  const T = 2 * Math.atan2(h, u) * 180 / Math.PI, B = 2 * Math.atan2(h, d) * 180 / Math.PI, R = 180 - (T + B) / 2, b = 360 - 2 * Math.round(R) - Math.round(T);
  const plain = (x) => clear90(x) || Math.abs(x - 90) < 1e-9;      // a given angle may be exactly 90°, never just look like it
  return clear90(B) && plain(T) && plain(R) && Math.abs(b - B) <= 1 && Math.min(T, B) >= 35 && Math.max(T, B, R) <= 145 && Math.abs(T - B) >= 8
    && new Set([Math.round(T), Math.round(R), b]).size === 3;
});
const cache = new Map();
export function okCard(it) {
  if (!cache.has(it.sig)) cache.set(it.sig, [it.T, it.B].every((p) => within(p)) && [it.R, it.L].every((p) => within(p, 1))
    && fits(given(it)) && [0, 1, 2].every((k) => fits([...given(it), ...drawn(it, k)], [it.L])) && fits([...given(it), ...own(it, it.L)], [it.L]));
  return cache.get(it.sig);
}
export function make(r, kind, key) {
  if (kind === 'his') return card(key, kind, 'stand', [5, 8], 3, 5, 3);   // R is 3 squares to the right of the line TB, as in his example
  for (;;) { const it = card(key, kind, kind, pick(r, SPOTS), ...pick(r, SHAPES)); if (okCard(it)) return it; }
}
/** his own example first; the line TB stands in half the cards */
export function makeDeck(r = Math.random) {
  const next = bag(r, ['stand', 'right', 'left'], [2, 1, 1]); let first = true;
  return deckOf(r, () => { const k = first ? 'his' : next(); first = false; return k; }, make, 'mk');
}
