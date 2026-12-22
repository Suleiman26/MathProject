/* The quadrilaterals "תרגול נוסף" kit (qtypes qd-*, plan-geo-qd.md §0). OWNER: batch Q1; READ-ONLY for every later batch
   (a figure that is missing here is written in the type's own x.js). Pure: no React. Screen parts: ./qd-ui.jsx.
   Tests: node --test src/topics/quadrilaterals/types/qd-kit.test.mjs  ·  helpers for your own test: ./qd-testkit.mjs

   ORDER OF THE LETTERS = Sulaiman's: quadrilateral, parallelogram, trapezoid: A top right, B bottom right, C bottom left,
   D top left. Kite: T top, R right, B bottom, L left. Rhombus: A top, B right, C bottom, D left (pose 'corner', as he draws
   it) or lying on a side, with the letters of the parallelogram (pose 'flat': the drawing is half as big again).

   1 FIGURES (specs for GeoFig / geo-core, exact from the numbers, y up). Lengths are in any unit: only the ratios count.
     quad({ A, B, C, D }, { ab, bc, tilt })     from its four angles; null when it does not close
     quadDiag({ BAC, B, DAC, DCA }, { tilt })   ABCD + the diagonal AC, from two angles of each triangle
     para({ A, ab, bc })  |  para({ ab, bc, h, lean })     from an angle, or from the height h to BC (lean 1 = A sharp, -1 = A wide);
                                                para({ A: 90, ab, bc }) = a rectangle (add the right-angle marks yourself)
     rhomb({ A, pose })   |  rhomb({ p, q })    from an angle, or from the half diagonals p = AC/2, q = BD/2
     trap({ A, C, top })  |  trap({ top, bottom, h, left })  |  trap({ top, bottom, leg })     AD ∥ BC, AD on top. left = how far
                                                D stands in from C (default: half the difference = equal legs); leg = equal legs
     kite({ T, B })       |  kite({ up, down, half })        from two angles, or the parts of TB and half of RL
     Options of all: diag: ['AC', 'BD'] (helper lines) · marks: 'par' (chevrons, default of para and trap), 'ticks' (default of
     rhomb and kite; in para: opposite sides; in trap: the legs, only if equal), 'both', 'none'.
   2 ADD TO A FIGURE (each returns a new figure)
     withAngles(fig, { B: 100, BAC: 40, D: { ask: true }, A: { wide: true } })   'B' = the whole inner angle, 'BAC' = an angle by
                                                three letters; a number n → "n°" (90 → the square + "90°"); ids: a:B, a:BAC
     withSides(fig, { AB: 7, BC: { value: 'x', ticks: 1 } })       ids: s:AB (letters sorted)
     extended(fig, 'AB', { out: 65, len })      the side AB goes on past B (dashed). out = the angle between it and the other side at
                                                B, id a:out:AB. The end is the hidden point _AB
     height(fig, 'A', 'BC', { value, name })    the height from A to the line BC, right-angle mark; its foot is _H (or name: 'E');
                                                foot outside the side: the side goes on dashed. id s:A_H
   3 IS IT CLEAN?  issues(fig, h, { shown }) → [] when honest AND every text is free AND no angle's number slid past another line
     (the equal sides of a parallelogram are known). Run it for every card, at the h of the screen.
     settle(makers, h, { shown }) → the first clean figure of a list of functions (else null). Use it in the generator.
     fitH(fig, max) → the height of the drawing: the lowest of 136 … 288 (up to max) that draws it as big as max does and stays clean
     (settle or draw at max first), so a low figure never floats in a high frame. Keep it on the card (c.h = fitH(c.fig, 240)): it is the same through all the steps.
     Up to 200 the frame does it alone (Head h="snug", the default); tall figures (kites, a side that goes on) take 240 or 288.
     draw(r, list, ok) → a random item that passes ok. Never filter a whole list with issues() on the page: a layout takes 5 ms on a
     Mac, so a list of 100 stops a phone for seconds. (In the test: do go over the whole list.)
   4 WHAT SHOWS NOW   veil({ ask, wait, hide, found }) lists of names ('B', 'BAC', '|AB' for a side) → GeoFig veil. Lay the figure out once
     with the final values and change only the veil: nothing moves.
   5 CHECKING   checkNums(it, step, { answers, names, msg }) → a NumStep check: reads "40°" too, the same wrong answer again is only
     a yellow note, no full stop after maths, equal messages once; two different messages: each starts with its box or boxes ("… לא נכונה:").
     names = the box in a note, a feminine word without "ה" ('זווית [[BCA]]', 'צלע'), or { t: 'שטח', m: true } for a masculine
     one; msg(i, v) → the text for a wrong v.
     noAngle(v, 180 | 360) → the message for a number that is no angle at all, or null.
   6 DECK   deck(r, { first, kinds, weights, make, prefix }): the plan's own example first, then balanced kinds; never twice the same .sig. */
import { bag, deckOf, noStop, pick } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { onceCheck } from '../../statistics/once-check.js';
import { honestyIssues, layout, interiorAngles, STAGE_W } from '../../../components/geo/geo-core.js';

const R = Math.PI / 180, cos = (d) => Math.cos(d * R), sin = (d) => Math.sin(d * R), cot = (d) => 1 / Math.tan(d * R);
export const QUAD = ['A', 'B', 'C', 'D'];
export const KITE = ['T', 'R', 'B', 'L'];

/* ── 1 figures ── */
const pairs = (list, extra) => list.map(([s, m]) => ({ a: s[0], b: s[1], ...m, ...extra }));
function make(points, order, { diag = [], sides = [], allow = [] } = {}) {
  return { points, polys: [{ id: 'q', pts: order }], segs: diag.map((s) => ({ a: s[0], b: s[1], kind: 'helper' })), sides, angles: [], hide: [], allow };
}
const has = (marks, what) => marks === what || marks === 'both';

export function quad({ A, B, C, D }, { ab = 1, bc = 1, tilt = 0, diag } = {}) {
  if (Math.abs(A + B + C + D - 360) > 1e-6) return null;
  const dirs = [-90 - tilt]; for (const x of [B, C, D]) dirs.push(dirs[dirs.length - 1] - (180 - x));   // clockwise on the screen
  const u = dirs.map((d) => [cos(d), sin(d)]);
  const pB = [ab * u[0][0], ab * u[0][1]], pC = [pB[0] + bc * u[1][0], pB[1] + bc * u[1][1]];
  const det = u[2][0] * u[3][1] - u[2][1] * u[3][0];
  if (Math.abs(det) < 1e-9) return null;
  const cd = (-pC[0] * u[3][1] + pC[1] * u[3][0]) / det, da = (-u[2][0] * pC[1] + u[2][1] * pC[0]) / det;
  if (!(cd > 0.05 && da > 0.05)) return null;
  return make({ A: [0, 0], B: pB, C: pC, D: [pC[0] + cd * u[2][0], pC[1] + cd * u[2][1]] }, QUAD, { diag });
}
export function quadDiag({ BAC, B, DAC, DCA }, { tilt = 40 } = {}) {
  const BCA = 180 - BAC - B, D = 180 - DAC - DCA, cb = sin(BAC) / sin(B), cd = sin(DAC) / sin(D);
  return make({
    A: [cos(tilt), sin(tilt)], B: [cb * cos(tilt - BCA), cb * sin(tilt - BCA)], C: [0, 0], D: [cd * cos(tilt + DCA), cd * sin(tilt + DCA)],
  }, QUAD, { diag: ['AC'] });
}
export function para({ A, ab, bc, h, lean = 1 }, { diag, marks = 'par' } = {}) {
  const long = bc || 1.35;
  if (A == null) { const s = Math.asin(h / ab) / R; A = lean > 0 ? s : 180 - s; }
  const k = ab || (Math.abs(A - 90) >= 45 ? long : long * 0.72);
  const m = (t, p) => ({ ...(has(marks, 'ticks') ? { ticks: t } : {}), ...(has(marks, 'par') ? { par: p } : {}) });
  const b = [-k * cos(A), -k * sin(A)];
  // chevrons of a pair point the same way, so CD is written D → C
  const sides = marks === 'none' ? [] : pairs([['AB', m(1, 1)], ['DC', m(1, 1)], ['BC', m(2, 2)], ['AD', m(2, 2)]]);
  return make({ A: [0, 0], B: b, C: [b[0] - long, b[1]], D: [-long, 0] }, QUAD, { diag, sides, allow: ['AB=CD', 'BC=DA'] });
}
export function rhomb({ A, p, q, pose = 'corner' }, { diag, marks = 'ticks' } = {}) {
  const half = A == null ? Math.atan2(q, p) / R : A / 2, sides = marks === 'none' ? [] : pairs([['AB', {}], ['BC', {}], ['CD', {}], ['DA', {}]], { ticks: 1 });
  const allow = ['AB=BC', 'AB=CD', 'AB=DA', 'BC=CD', 'BC=DA', 'CD=DA'];
  if (pose === 'flat') { const f = para({ A: 2 * half, ab: 1, bc: 1 }, { marks: 'none' }); return make(f.points, QUAD, { diag, sides, allow }); }
  const s = A == null ? Math.hypot(p, q) : 1;
  return make({ A: [0, s * cos(half)], B: [s * sin(half), 0], C: [0, -s * cos(half)], D: [-s * sin(half), 0] }, QUAD, { diag, sides, allow });
}
export function trap(spec, opt = {}) {
  if (spec.A != null && !spec.top) {                        // the short base: the first size at which no two sides look equal
    const over = -cot(spec.A) + cot(spec.C), base = Math.max(0.95, 1.3 - 0.25 * Math.abs(over));
    const list = [1, 1.12, 1.25, 0.88, 1.4, 0.78].map((k) => trap({ ...spec, top: base * k + Math.max(0, -over) }, opt));
    return list.find((f) => !honestyIssues(f).some((t) => t.includes('≈'))) || list[0];
  }
  const { diag, marks = 'par' } = opt;
  let { top, bottom, h, left } = spec;
  if (spec.A != null) {
    const over = -cot(spec.A) + cot(spec.C);               // bottom − top, for the height 1
    h = 1; bottom = top + over; left = cot(spec.C);
  } else {
    if (left == null) left = (bottom - top) / 2;
    if (h == null) h = Math.sqrt(spec.leg ** 2 - ((bottom - top) / 2) ** 2);
  }
  if (!(h > 0 && top > 0 && bottom > 0)) return null;
  const sides = [...(has(marks, 'par') ? pairs([['AD', {}], ['BC', {}]], { par: 1 }) : []), ...(has(marks, 'ticks') ? pairs([['AB', {}], ['CD', {}]], { ticks: 1 }) : [])];
  return make({ A: [left + top, h], B: [bottom, 0], C: [0, 0], D: [left, h] }, QUAD, { diag, sides });
}
export function kite({ T, B, up, down, half }, { diag, marks = 'ticks' } = {}) {
  if (T != null) { half = 1; up = cot(T / 2); down = cot(B / 2); }
  const sides = marks === 'none' ? [] : pairs([['TR', { ticks: 1 }], ['TL', { ticks: 1 }], ['RB', { ticks: 2 }], ['BL', { ticks: 2 }]]);
  return make({ T: [0, up], R: [half, 0], B: [0, -down], L: [-half, 0] }, KITE, { diag, sides, allow: ['TR=TL', 'RB=BL'] });
}

/* ── 2 adding to a figure ── */
export const angId = (n) => `a:${n}`;
const ends = (n) => n.match(/_[A-Za-z]+|[A-Z]/g);              // 'A_H' → A, _H
export const sideId = (n) => `s:${ends(n).sort().join('')}`;
const spec = (x) => (typeof x === 'number' ? (x === 90 ? { right: true, value: '90°' } : { value: `${x}°` }) : typeof x === 'string' ? { value: x } : x);
export function withAngles(fig, map) {
  const order = fig.polys[0].pts, k = order.length, deg = interiorAngles(order.map((n) => fig.points[n]));
  const list = Object.entries(map).map(([n, x]) => {
    if (n.length === 3) return { a: n[0], v: n[1], b: n[2], id: angId(n), ...spec(x) };
    const i = order.indexOf(n);
    return { v: n, a: order[(i + k - 1) % k], b: order[(i + 1) % k], id: angId(n), reflex: deg[i] > 180.0001, ...spec(x) };
  });
  return { ...fig, angles: [...fig.angles, ...list] };
}
export function withSides(fig, map) {
  const sides = fig.sides.map((s) => ({ ...s }));
  for (const [n, x] of Object.entries(map)) {
    const old = sides.find((s) => sideId(s.a + s.b) === sideId(n)), add = typeof x === 'object' ? x : { value: String(x) };
    if (old) Object.assign(old, add); else { const [a, b] = ends(n); sides.push({ a, b, ...add }); }
  }
  return { ...fig, sides };
}
const at = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
export function extended(fig, side, { out, len = 0.5 } = {}) {
  const [p, q] = side, order = fig.polys[0].pts, i = order.indexOf(q), k = order.length, end = `_${side}`;
  const other = [order[(i + 1) % k], order[(i + k - 1) % k]].find((n) => n !== p);
  // the end has no letter, so the room kept for one there would push the figure off the middle: the same room on the other side
  const E = at(fig.points[p], fig.points[q], 1 + len), all = Object.values(fig.points);
  const far = [0, 1].map((c) => {
    const l = all.map((x) => x[c]), lo = Math.min(...l), hi = Math.max(...l), add = (c ? 0.1 : 0.06) * (Math.max(hi, E[c]) - Math.min(lo, E[c]));
    return E[c] < lo - 1e-9 ? hi + add : E[c] > hi + 1e-9 ? lo - add : (lo + hi) / 2;
  });
  return {
    ...fig, frame: [...(fig.frame || []), far], points: { ...fig.points, [end]: E }, hide: [...fig.hide, end],
    segs: [...fig.segs, { a: q, b: end, kind: 'ext' }],
    angles: out == null ? fig.angles : [...fig.angles, { v: q, a: end, b: other, id: angId(`out:${side}`), ...spec(out) }],
  };
}
export function height(fig, from, side, { name = '_H', value, ask } = {}) {
  const P = fig.points[from], a = fig.points[side[0]], b = fig.points[side[1]], d = [b[0] - a[0], b[1] - a[1]];
  const t = ((P[0] - a[0]) * d[0] + (P[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2), F = at(a, b, t), out = t < -1e-9 || t > 1 + 1e-9;
  const near = t > 1 ? side[1] : side[0], far = t > 1 ? side[0] : t < 0 ? side[1] : t > 0.5 ? side[0] : side[1];
  return {
    ...fig, points: { ...fig.points, [name]: F }, hide: name.startsWith('_') ? [...fig.hide, name] : fig.hide,
    segs: [...fig.segs, { a: from, b: name, kind: 'helper' }, ...(out ? [{ a: near, b: name, kind: 'ext' }] : [])],
    sides: value != null || ask ? [...fig.sides, { a: from, b: name, ...(ask ? { ask } : { value: String(value) }) }] : fig.sides,
    angles: [...fig.angles, { v: name, a: from, b: far, id: angId(`h:${name}`), right: true }],
  };
}

/* ── 3 clean? ── */
/* a number of a narrow angle slides away from its corner; past another line it reads as the number of something else */
const side3 = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
function strays(fig, L) {
  const lines = [...fig.polys.flatMap((p) => p.pts.map((n, i) => [n, p.pts[(i + 1) % p.pts.length]])), ...fig.segs.map((s) => [s.a, s.b])];
  return L.texts.flatMap((t) => {
    const an = fig.angles.find((x) => x.id === t.for);
    if (!an) return [];
    const v = L.pts[an.v], c = [t.x, t.y];
    return lines.some(([a, b]) => a !== an.v && b !== an.v && side3(L.pts[a], L.pts[b], v) * side3(L.pts[a], L.pts[b], c) < 0 && side3(v, c, L.pts[a]) * side3(v, c, L.pts[b]) < 0) ? [`${t.for}: its number is past another line`] : [];
  });
}
export function issues(fig, h = 240, { shown, under } = {}) {
  if (!fig) return ['no figure'];
  const L = layout(fig, { H: h, under });
  return [...honestyIssues(fig, { allow: fig.allow, shown }), ...L.errors, ...strays(fig, L)];
}
export function fitH(fig, max = 200) {
  const pts = Object.values(fig.points), span = (k) => Math.max(...pts.map((p) => p[k])) - Math.min(...pts.map((p) => p[k]));
  const w = span(0), y = span(1), scale = (H) => Math.min((STAGE_W - 72) / w, (H - 72) / y);
  return [136, 168, 200, 240].find((H) => H < max && scale(H) >= 0.97 * scale(max) && !issues(fig, H).length) || max;
}
export function draw(r, list, ok) {
  for (let i = 0; i < 200; i++) { const x = pick(r, list); if (ok(x)) return x; }
  return list.find(ok);
}
export function settle(makers, h = 240, opt) {
  for (const m of makers) { const f = m(); if (f && !issues(f, h, opt).length) return f; }
  return null;
}

/* ── 4 what shows now ── */
export function veil(lists) {
  const out = {};
  for (const how of ['wait', 'hide', 'ask', 'found']) for (const n of lists[how] || []) out[n[0] === '|' ? sideId(n.slice(1)) : angId(n)] = how;
  return out;
}

/* ── 5 checking ── */
export function noAngle(v, max = 180) {
  return v <= 0 || v >= max ? (max === 180 ? 'כל זווית במשולש גדולה מ-[[0°]] וקטנה מ-[[180°]]' : 'כל זווית במרובע גדולה מ-[[0°]] וקטנה מ-[[360°]]') : null;
}
export function checkNums(it, step, { answers, names: list, msg }) {
  const names = list.map((n) => n.t || n);
  const one = (vals) => {
    const r = checkBoxes(answers, vals.map((x) => String(x ?? '').replace('°', '')), msg, names);
    if (!r.ok) return noStop(r);
    const bad = r.ok.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0), diff = [...new Set(r.msgs)];
    return { ok: r.ok, msgs: diff.length < 2 ? diff : diff.map((t) => {
      const of = bad.filter((_, k) => r.msgs[k] === t), many = of.length > 1, m = of.some((i) => list[i].m);
      return `${of.map((i) => `ה${names[i]}`).join(' ו')} לא ${many ? (m ? 'נכונים' : 'נכונות') : m ? 'נכון' : 'נכונה'}: ${t}`;
    }) };
  };
  return (vals) => onceCheck(it, step, vals, one);
}
/** "70 + 100 + 80 + 110 = 360": the end line of an angle exercise (alone on its line: 25 characters) */
export const sumLine = (list) => `${list.join(' + ')} = ${list.reduce((s, v) => s + v, 0)}`;

/* ── 6 the deck ── */
export function deck(r, { first, kinds, weights, make: card, prefix }) {
  const next = bag(r, kinds, weights);
  let n = 0;
  return deckOf(r, () => (n++ === 0 && first ? first : next()), card, prefix);
}
