/* Two triangles on two sketch pads, side by side (board #245, "מה חסר לחפיפה?"): the student draws each one crooked, ./sketch.js straightens it, and a tap on
   a side or an angle marks it as equal in BOTH triangles: 1, 2, 3 ticks or arcs. Pure, no React. Nothing here is right or wrong. Screen: SketchPair.jsx
   The corners get the letters in the order of the congruence (the top one, then from left to right), so a part and its mark stand at the same places
   in both. For an exercise that ASKS for that order this would give the answer away.
   A part by place, as in a5-kit.js: 's01' = the side between the first and the second letter, 'a2' = the angle at the third one. */
import { arcPath, TICK_GAP, TICK_HALF } from '../../../components/geo/geo-core.js';
import { ANGLES, SIDES, eqOf } from './a5-kit.js';
import { EMPTY, add, isEmpty, onSide } from './sketch.js';

/** lower than the single pad, so that two of them, one under the other, fit on a phone; a larger smallest triangle: three arcs need room */
export const PAIR_PAD = { W: 288, H: 156, angle: 17, side: 50 };
export const TEXT = {
  open: 'משרטטים את המשולשים', start: 'שרטטו משולש בכל לוח, גם אם הקו עקום. אפשר גם להקיש על שלושת הקודקודים', mark: 'לחצו על צלע או על זווית כדי לסמן מה ששווה. הסימן יופיע בשני המשולשים',
  more: 'המשיכו עד שהמשולש נסגר', dots: 'הקישו על הקודקוד הבא', next: 'השוויון השלישי התחלף. אפשר למחוק סימן בלחיצה, ולסמן את החדש',
  miss: 'לחצו על צלע או על זווית של המשולש', long: 'המשולש כבר משורטט. כדי לשרטט אותו שוב לחצו על "ביטול" או על "ניקוי"',
};
const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), unit = (p, q) => { const n = far(p, q) || 1; return [(q[0] - p[0]) / n, (q[1] - p[1]) / n]; };

/** both pads: tri = the two states of sketch.js, marks = { s01: 1, a2: 1 … }, last = what the last tap did { el, on }, note = a key of TEXT,
    step = the step of the exercise the last change was made in */
export const START = { tri: [EMPTY, EMPTY], marks: {}, last: null, note: null, step: 0 };
export const blank = (s) => s.tri.every(isEmpty) && !Object.keys(s.marks).length;

/** q lies beside the middle part of a side, close to it */
const midOf = (T, q) => SIDES.some((el) => {
  const a = T[+el[1]], b = T[+el[2]], L = far(a, b), u = unit(a, b), along = (q[0] - a[0]) * u[0] + (q[1] - a[1]) * u[1], off = Math.abs((q[0] - a[0]) * u[1] - (q[1] - a[1]) * u[0]);
  return off <= 12 && along > 0.36 * L && along < 0.64 * L;
});
/** what a finger means at q: the corner's angle near a corner (22 at least, a finger's size, also outside the triangle), else the nearest side, or null.
    On a short side the middle stays the side's: there a corner reaches only 0.36 of the side */
export function partAt(T, q) {
  const c = [0, 1, 2].map((i) => ({ i, d: far(q, T[i]), r: Math.max(22, Math.min(30, 0.36 * Math.min(far(T[i], T[(i + 1) % 3]), far(T[i], T[(i + 2) % 3])))) })).filter((x) => x.d <= x.r && !midOf(T, q)).sort((a, b) => a.d - b.d)[0];
  if (c) return `a${c.i}`;
  const s = SIDES.map((el) => ({ el, d: onSide(q, T[+el[1]], T[+el[2]]).d })).sort((a, b) => a.d - b.d)[0];
  return s.d <= 24 ? s.el : null;
}
/** a mark on or off. A new one takes the lowest number of its own kind that is free */
export function toggle(marks, el) {
  if (marks[el]) { const { [el]: gone, ...rest } = marks; return rest; }
  const used = Object.keys(marks).filter((k) => k[0] === el[0]).map((k) => marks[k]);
  return { ...marks, [el]: [1, 2, 3].find((n) => !used.includes(n)) };
}
/** one line of the hand (or a tap) on pad k → the next state */
export function draw(s, k, pts, step = 0) {
  const one = s.tri[k];
  if (one.tri) {
    // a tap, or a short line across a side as on paper: a mark. A long line is not one
    if (Math.max(...pts.map((p) => far(p, pts[0]))) > 40) return { ...s, last: null, note: 'long' };
    const el = partAt(one.tri, pts[Math.floor(pts.length / 2)]);
    if (!el) return { ...s, last: null, note: 'miss' };
    const marks = toggle(s.marks, el); return { ...s, marks, last: { el, on: !!marks[el] }, note: null, step };
  }
  return { ...s, tri: s.tri.map((x, i) => (i === k ? add(x, pts, PAIR_PAD) : x)), last: null, note: null, step };
}
/** the quiet line above the pads → { text, warn }. key = a note of sketch.js or of this file */
export function lineFor(s, [L1, L2], step = 0, base = {}) {
  const own = s.tri.map((x) => x.note).find(Boolean), L = [L1, L2], left = s.tri.findIndex((x) => !x.tri), busy = s.tri.find((x) => !x.tri && !isEmpty(x));
  if (s.note) return { text: TEXT[s.note], warn: true };
  if (own) return { text: base[own], warn: true };
  if (step !== s.step && Object.keys(s.marks).length) return { text: TEXT.next };
  if (s.last) { const eq = `[[${eqOf(L1, L2, s.last.el)}]]`; return { text: s.last.on ? `סימנתם ${eq}, ולחיצה נוספת מוחקת את הסימן` : `הסימן של ${eq} נמחק` }; }
  if (busy) return { text: busy.dots.length ? TEXT.dots : TEXT.more };
  if (left < 0) return { text: TEXT.mark };
  return { text: s.tri[1 - left].tri ? `עכשיו שרטטו את [[△${L[left]}]]` : TEXT.start };
}
/** the marks of a triangle as drawn: ticks [{ el, a, b }] and arcs [{ el, d }] */
export function marksOn(T, marks) {
  const ticks = [], arcs = [];
  for (const el of SIDES) if (marks[el]) {
    const a = T[+el[1]], b = T[+el[2]], u = unit(a, b);
    for (let i = 0; i < marks[el]; i++) { const o = (i - (marks[el] - 1) / 2) * TICK_GAP, c = [(a[0] + b[0]) / 2 + u[0] * o, (a[1] + b[1]) / 2 + u[1] * o]; ticks.push({ el, a: [c[0] - u[1] * TICK_HALF, c[1] + u[0] * TICK_HALF], b: [c[0] + u[1] * TICK_HALF, c[1] - u[0] * TICK_HALF] }); }
  }
  for (const el of ANGLES) if (marks[el]) { const i = +el[1], v = T[i], u = unit(v, T[(i + 1) % 3]), w = unit(v, T[(i + 2) % 3]); for (let n = 0; n < marks[el]; n++) arcs.push({ el, r: 13 + 4 * n, d: arcPath(v, u, w, 13 + 4 * n) }); }
  return { ticks, arcs };
}
