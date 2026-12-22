/* Shared pure helpers of the quadratic-function types on the shared graph step (qtypes G2: pp-4-1-a, pp-4-1-f, pp-3-1-e, pp-7-1-f, pp-5-1-f;
   src/components/graph). No React. Screen parts: ./graph-parts.jsx. Tests: node --test src/topics/parabola-practice/types/graph-kit.test.mjs
     given shapes   axisLine(h) the dashed axis of symmetry · arc(f, a, b, tone) a piece of a graph · half / curve: one side of the parabola
                    { a, h, k }, or all of it, as far as the window goes (short lists of points: a phone redraws them at once)
     windows        around(must, size, up): 0 and every point of `must` at least 1 unit inside, never wider than `size` · roomy(): no axis
                    number under a point of `dots` (such cards are not dealt) · side()
     messages       twinMsg (the twin of a point across the axis) and cutMsg (the cut with the y axis): true for the student's own point p */
import { segBoxDist } from '../../../components/geo/geo-core.js';
import { frame, pieces, texts, xy } from '../../../components/graph/graph-core.js';
import { dist, ltr } from './pp-kit.js';

export const axisLine = (h) => ({ kind: 'up', x: h, tone: 'mirror', dash: true });
export const dot = (at) => ({ kind: 'point', at });
export const arc = (f, a, b, tone, n = 60) => ({ kind: 'poly', tone, pts: Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [x, f(x)]; }) });
/** y = a(x − h)² + k */
export const para = ({ a, h, k }) => (x) => a * (x - h) ** 2 + k;

/* a branch ends a little before the edge, clear of the letter y beside the arrow; with one unit left below the x axis it ends just past the axis
   (else the row of numbers there leaves only a crumb of it) */
const tip = (a, [y0, y1]) => (a > 0 ? y1 - 0.25 : y0 === -1 ? -0.3 : y0 + 0.25);
const reach = ({ a, h, k }, [[x0, x1], y], e) => h + e * Math.min(Math.sqrt((tip(a, y) - k) / a), e > 0 ? x1 - h : h - x0);
export const half = (p, win, side, tone) => arc(para(p), p.h, reach(p, win, side), tone, 40);
export const curve = (p, win, tone) => ({ kind: 'poly', tone, pts: [...half(p, win, -1).pts.reverse(), ...half(p, win, 1).pts.slice(1)] });

/** [lo, hi]: 0 and the values of `must` ≥ 1 unit inside; a shorter window grows to `size` (up: at its top, else at its bottom) */
export function around(must, size, up) {
  const lo = Math.min(0, ...must) - 1, hi = Math.max(0, ...must) + 1, more = Math.max(0, size - (hi - lo));
  return up ? [lo, hi + more] : [lo - more, hi];
}
/** a y window always `size` high with `s` free units beyond the lowest (up) or highest value, so its edge says nothing about the turning point;
    null when that leaves less than 1 unit at the other end */
export function slid(must, s, size, up) {
  const lo = Math.min(0, ...must), hi = Math.max(0, ...must);
  return hi - lo + s + 1 > size ? null : up ? [lo - s, lo - s + size] : [hi + s - size, hi + s];
}
/** the x window: `must` inside, 10 wide at most, more room on the side of 0: its middle is never the axis of the parabola */
export const xWindow = (h, must) => around(must, 10, h < 0);
export const roomy = (win, dots, still) => !texts(frame(win), { dots, still }).hidden.length;
/** the side of the y axis its numbers stand on, one for every picture of a card ("still" in graph-core.js): the side where the finished drawing covers
    no number with a point and crosses the fewest; when both are the same, the side away from the axis of symmetry x = h */
export function side(win, shapes, dots, h) {
  const f = frame(win), segs = shapes.flatMap((s) => pieces(s, win).flatMap((r) => r.slice(1).map((q, i) => [r[i], q].map(([x, y]) => [f.X(x), f.Y(y)]))));
  const cost = (still) => { const T = texts(f, { dots, still }); return T.hidden.length * 100 + T.nums.filter((n) => n.axis === 'y' && segs.some(([p, q]) => segBoxDist(p, q, n.box) < 2)).length; };
  const l = cost('left'), r = cost('right');
  return l === r ? (h < 0 ? 'right' : 'left') : l < r ? 'left' : 'right';
}

const at = (p) => `[[${xy(p)}]]`;
/** p is not the twin of any point of `bases` (all on one side of the axis x = h) */
export function twinMsg(bases, h, p) {
  if (p[0] === h) return `${at(p)} נמצאת על הציר עצמו, והתאומה נמצאת בצד השני שלו`;
  if (Math.sign(p[0] - h) === Math.sign(bases[0][0] - h)) return `${at(p)} באותו צד של הציר כמו ${bases.length > 1 ? 'הנקודות הנתונות' : at(bases[0])}, והתאומה בצד השני`;
  const g = bases.find((b) => b[1] === p[1]);
  if (!g) return bases.length > 1 ? `תאומות נמצאות באותו גובה, ואין נקודה נתונה בגובה [[${p[1]}]]` : `תאומות נמצאות באותו גובה, אבל ${at(p)} בגובה [[${p[1]}]] ו-${at(bases[0])} בגובה [[${bases[0][1]}]]`;
  return `${at(p)} במרחק ${dist(Math.abs(p[0] - h))} מהציר, ו-${at(g)} במרחק ${dist(Math.abs(g[0] - h))}`;
}
/** p is not (0, c), the cut of y = ax² + bx + c with the y axis */
export function cutMsg({ b }, p) {
  if (p[0] && !p[1]) return `ב-${at(p)} ה-[[y]] הוא [[0]], ובחיתוך עם ציר [[y]] דווקא ה-[[x]] הוא [[0]]`;
  if (p[0]) return `ב-${at(p)} ה-[[x]] הוא [[${p[0]}]], ועל ציר [[y]] ה-[[x]] הוא תמיד [[0]]`;
  if (p[1] === b) return `[[${b}]] הוא המקדם של [[x]], וכשמציבים [[x = 0]] הוא נכפל ב-[[0]]`;
  return `${at(p)} על ציר [[y]], אבל כשמציבים [[x = 0]] במשוואה לא יוצא [[${p[1]}]]`;
}
export const CUT = { label: `חיתוך עם ציר ${ltr('y')}`, ask: 'סמנו את הנקודה שבה הפרבולה חותכת את ציר [[y]]' };
/** graphStep props: mark (0, c) */
export const cutStep = (it, win, given = []) => ({
  label: CUT.label, ask: CUT.ask, look: 'mini', still: it.still, win, n: 1, given, answer: [[0, it.c]],
  check: ([p]) => (p[0] === 0 && p[1] === it.c ? { ok: true } : { msg: cutMsg(it, p), bad: { p, i: 0 } }),
  solved: `כאשר [[x = 0]] יוצא [[y = ${it.c}]]`,
});

/** number boxes: the same wrong numbers again are not a new try (a yellow note that repeats the message). store = one object per exercise screen */
export const once = (store, key, check, one) => (vals) => {
  const r = check(vals);
  if (!r.ok || r.ok.every(Boolean)) return r;
  const k = `${key}|${vals.map((v) => String(v).trim()).join('|')}`;
  if (store[k]) return { missing: [r.ok.indexOf(false)], note: `כבר בדקתם את ${one ? 'המספר הזה' : 'המספרים האלה'}\n${r.msgs.join('\n')}` };
  store[k] = true;
  return r;
};
export const XY = [{ name: ltr('x =') }, { name: ltr('y =') }];
export const XY_NAMES = [`ה-${ltr('x')}`, `ה-${ltr('y')}`];
