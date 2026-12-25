/* qtype tri-3-7-d "לחצו על הקטע הנכון": from one vertex of a scalene triangle come its altitude, its median and its angle
   bisector. Rounds 1 and 2 (one drawing, marks): tap two of them, by name. Step 3 (another, turned triangle without marks):
   tap the third name from the numbers under the drawing. Pure, no React; the figure kit: src/components/geo/geo-core.js.
   The feet carry letters in the order they lie on the side (D, E, F), so a letter never hints at a name. */
import { bag, deckOf, pick, ri, shuffle } from '../../equations-advanced/more-kit.js';
import { layout, arcPath, angleDeg } from '../../../components/geo/geo-core.js';
import { add, sub, mul, unit, dist } from '../../new/chapters/geometry/geo.js';

export const KINDS = ['alt', 'med', 'bis'];
export const NAMES = { alt: 'גובה', med: 'תיכון', bis: 'חוצה זווית' };
export const THE = { alt: 'הגובה', med: 'התיכון', bis: 'חוצה הזווית' };
/** the colour of each kind, the same in every drawing of the exercise (GeoTap `tone`) */
export const TONES = { alt: 'a', med: 'b', bis: 'c' };
export const TEXT = {
  title: 'לחצו על הקטע הנכון',
  lesson: 'במשולש שונה צלעות הגובה, התיכון וחוצה הזווית מאותו קודקוד הם שלושה קטעים שונים',
  hint: 'לחצו על קטע בציור, ואחר כך על "בדיקה"',
  empty: 'קודם לחצו על אחד משלושת הקטעים בציור',
};
/** letters: [the vertex, the side's two ends, the three feet in their order from the first end] */
export const LETTERS = [['A', 'B', 'C', 'D', 'E', 'F'], ['K', 'L', 'N', 'P', 'Q', 'R'], ['P', 'Q', 'R', 'S', 'T', 'U'], ['D', 'E', 'F', 'G', 'H', 'K']];

const RAD = Math.PI / 180;
/** px between two feet. Two segments are half of it apart at half their height, and TapLayer asks "איזה?" only when two parts are
    less than 10 px apart from a tap: so a tap on the lower half of a segment always means that segment */
export const FEET_PX = 30;
export const PAD = 18;
const OFF = 0.15;                  // the two equal halves of the side are marked on a line this far outside it, in sides (≈ 36 px)
const HALF_GAP = 4;               // px off each end of a half: a clear gap under the median's foot
const ARC_R = 56;                  // the two equal arcs of the bisector

/** the triangle with whole angles B, C (side BC = 1, flat), then turned: { V, B, C, alt, bis, med } */
export function points({ B, C, turn = 0 }) {
  const c = Math.sin(C * RAD) / Math.sin((B + C) * RAD), b = Math.sin(B * RAD) / Math.sin((B + C) * RAD);
  const flat = { V: [c * Math.cos(B * RAD), c * Math.sin(B * RAD)], B: [0, 0], C: [1, 0], alt: [c * Math.cos(B * RAD), 0], bis: [c / (b + c), 0], med: [0.5, 0], u: [0, -OFF], m: [0.5, -OFF], v: [1, -OFF] };
  const t = turn * RAD, rot = ([x, y]) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
  return Object.fromEntries(Object.entries(flat).map(([k, p]) => [k, rot(p)]));
}
/** the three kinds in the order their feet lie on the side, from B */
export const orderOf = (tri) => { const P = points({ ...tri, turn: 0 }); return [...KINDS].sort((p, q) => P[p][0] - P[q][0]); };

/** the drawing. marks (rounds 1 and 2): the right angle, the two equal halves (a line under the side; the arcs: marksOn) */
export function figOf(tri, letters, marks) {
  const [v, b, c, ...feet] = letters, P = points(tri), order = orderOf(tri);
  const at = Object.fromEntries(order.map((k, i) => [k, feet[i]]));
  const fig = {
    points: { [v]: P.V, [b]: P.B, [c]: P.C, ...Object.fromEntries(order.map((k) => [at[k], P[k]])), ...(marks ? { _u: P.u, _m: P.m, _v: P.v } : {}) },
    polys: [{ id: 't', pts: [v, b, c] }],
    segs: [...order.map((k) => ({ a: v, b: at[k], kind: 'helper' })), ...(marks ? [{ a: '_u', b: '_m', kind: 'ext' }, { a: '_m', b: '_v', kind: 'ext' }] : [])],
    ...(marks ? {
      hide: ['_u', '_m', '_v'], sides: [{ a: '_u', b: '_m', ticks: 1 }, { a: '_m', b: '_v', ticks: 1 }],
      angles: [{ id: 'right', v: at.alt, a: v, b: order[0] === 'alt' ? b : c, right: true }],
    } : {}),
  };
  return { fig, at };
}
/** what the kit has no mark for, in screen px from the finished layout: the two halves as two separate lines (one line with caps
    and ticks read as a ruler of four parts; the kit's own line is hidden, its ticks stay), two equal arcs with a tick each */
export function marksOn(L, { letters, at, tri }) {
  const S = L.pts, d = mul(unit(sub(S._v, S._u)), HALF_GAP);
  const [v, b, c] = letters, A = S[v], a1 = unit(sub(S[b], A)), a2 = unit(sub(S[c], A)), mid = unit(sub(S[at.bis], A));
  const ray = (t) => [Math.cos(t), Math.sin(t)];
  const f = tickAt(tri);
  const arcs = [[a1, mid], [mid, a2]].map(([p, q], i) => {
    const x = Math.atan2(p[1], p[0]); let y = Math.atan2(q[1], q[0]);
    while (y - x > Math.PI) y -= 2 * Math.PI;
    while (y - x < -Math.PI) y += 2 * Math.PI;
    const g = Math.sign(y - x) * (2.5 / ARC_R), h = ray(x + (y - x) * f[i]);
    return { d: arcPath(A, ray(x + g), ray(y - g), ARC_R), tick: [add(A, mul(h, ARC_R - 4)), add(A, mul(h, ARC_R + 4))] };
  });
  return { halves: [[S._u, S._m], [S._m, S._v]].map(([p, q]) => [add(p, d), sub(q, d)]), arcs };
}
/** px between neighbours along the side: B, the three feet, C */
export function gaps(L, letters) {
  const row = [letters[1], ...letters.slice(3), letters[2]].map((n) => L.pts[n]);
  return row.slice(1).map((p, i) => dist(row[i], p));
}
/** where the tick of each arc sits (0 = the B side, 1 = the C side of its half): the middle, or a little beside it when the altitude
    or the median passes there. null = no clear place */
export function tickAt({ B, C }) {
  const A = 180 - B - C, P = points({ B, C }), others = [90 - B, angleDeg(P.B, P.V, P.med)];
  const at = [0, 1].map((i) => [0.5, 0.42, 0.58, 0.34, 0.66, 0.27, 0.73].find((f) => others.every((x) => Math.abs(((i + f) * A) / 2 - x) * RAD * ARC_R >= 5)));
  return at.every(Boolean) ? at : null;
}
/** no angle that looks right, no two sides that look equal (the kit's own limits, honestyIssues) */
export const honest = ({ B, C }) => {
  const A = 180 - B - C, s = [A, B, C].map((x) => Math.sin(x * RAD));
  return [A, B, C].every((x) => x < 84 || x > 96) && s.every((x, i) => s.every((y, j) => i === j || Math.abs(x - y) / Math.max(x, y) >= 0.081));
};
const TURNS = [90, 270, 180, 30, 330, 60, 300, 120, 240, 150, 210];
/** the drawing's height: the lowest at which the feet are FEET_PX apart and every text has its place; null = at none */
export function heightOf(tri, l, marks) {
  const { fig } = figOf(tri, l, marks);
  return [136, 168, 200, 240, ...(marks ? [] : [288])].find((H) => {
    const L = layout(fig, { H, pad: PAD }), g = gaps(L, l);
    return !L.errors.length && Math.min(g[1], g[2]) >= FEET_PX && Math.min(g[0], g[3]) >= 18;
  }) || null;
}
const fits = (tri, marks) => LETTERS.every((l) => heightOf(tri, l, marks));
/** every triangle that may be dealt (the search takes ~0.7 s, so its result is written below; the test compares them):
    flat = rounds 1 and 2, turned = step 3 (even ∢A: its half is a whole number) */
export function findTriangles() {
  const flat = [], turned = [];
  for (let B = 18; B <= 83; B++) for (let C = 18; C <= 83; C++) {
    const A = 180 - B - C, tri = { B, C, turn: 0 };
    if (A < 36 || !honest(tri)) continue;
    const P = points(tri), x = KINDS.map((k) => P[k][0]).sort((p, q) => p - q);
    if (Math.min(x[1] - x[0], x[2] - x[1]) < FEET_PX / 330) continue;
    if (tickAt(tri)) for (const turn of [0, 180, 20, 340]) if (fits({ B, C, turn }, true)) flat.push({ B, C, turn });
    if (A % 2 === 0) for (const turn of TURNS) if (fits({ B, C, turn }, false)) turned.push({ B, C, turn });
  }
  return { flat, turned };
}
// ['turns', 'B-C B-C …']
const unpack = (rows) => rows.flatMap(([turns, list]) => list.split(' ').flatMap((x) => turns.split(',').map((t) => { const [B, C] = x.split('-').map(Number); return { B, C, turn: Number(t) }; })));
export const FLAT = unpack([
  ['0,180,20,340', '18-64 18-65 19-64 20-63 21-62 32-65 62-21 63-20 64-18 64-19 65-18 65-32'],
  ['20,340', '19-63 63-19'],
  ['0,180,340', '33-64 33-65 33-82 34-81 34-82 35-81'],
  ['0,180', '33-83 34-83 35-82 35-83 36-80 36-81 36-82 36-83 37-79 37-80 37-81 79-37 80-36 80-37 81-36 81-37 82-35 82-36 83-33 83-34 83-35 83-36'],
  ['340', '34-65'],
  ['0,180,20', '64-33 65-33 81-34 81-35 82-33 82-34'],
  ['20', '65-34'],
]);
export const TURNED = unpack([
  ['30,330,60,300,120,240,150,210', '18-60 18-62 19-59 19-61 19-63 20-60 20-62 21-59 21-61 22-58 22-60 23-59 24-58 34-64 35-63 58-22 58-24 59-19 59-21 59-23 60-18 60-20 60-22 61-19 61-21 62-18 62-20 63-19 63-35 64-34'],
  ['90,270,180,30,330,60,300,120,240,150,210', '18-64 33-65 34-82 35-81 64-18 65-33 81-35 82-34'],
  ['90,270,180,30,300,120,210', '33-83 35-83 36-80 36-82 37-79'],
  ['30,300,120,210', '36-64'],
  ['90,270,180', '37-81 37-83 81-37 83-37'],
  ['330,60,240,150', '64-36'],
  ['90,270,180,330,60,240,150', '79-37 80-36 82-36 83-33 83-35'],
]);

/** what a segment is, seen from its marks. name = also say its name */
export function isWhat(kind, p, name) {
  const [v, b, c] = p.letters, s = `[[${v}${p.at[kind]}]]`, tail = name ? `, ולכן הוא ${NAMES[kind]}` : '';
  if (kind === 'alt') return `${s} מאונך לצלע [[${b}${c}]]${tail}`;
  if (kind === 'med') return `${s} מגיע לאמצע הצלע [[${b}${c}]]${tail}`;
  return `${s} מחלק את [[∢${b}${v}${c}]] לשתי זוויות שוות${tail}`;
}
/** step 3: the numbers that say what each segment is */
function givensOf(p) {
  const [v, b, c] = p.letters, { at, half, tri } = p, A = 180 - tri.B - tri.C;
  return {
    alt: [`∢${v}${at.alt}${p.altSide} = 90°`],
    med: [`${b}${at.med} = ${half}`, `${at.med}${c} = ${half}`],
    bis: [`∢${b}${v}${at.bis} = ${A / 2}°`, `∢${at.bis}${v}${c} = ${A / 2}°`],
  };
}
/** step 3: what the numbers say about a segment (two lines on a phone, so the names without their values) */
function fromNumbers(kind, p) {
  const [m, n] = p.givens[kind].map((g) => `[[${g.split(' = ')[0]}]]`), end = `ולכן [[${p.letters[0]}${p.at[kind]}]] הוא ${NAMES[kind]}`;
  return kind === 'alt' ? `הזווית ${m} ישרה, ${end}` : kind === 'med' ? `הקטעים ${m} ו-${n} שווים, ${end}` : `הזוויות ${m} ו-${n} שוות, ${end}`;
}

function part(r, tri, letters, marks) {
  const p = { tri, letters, ...figOf(tri, letters, marks), h: heightOf(tri, letters, marks), half: ri(r, 3, 12), altSide: pick(r, letters.slice(1, 3)) };
  const sid = (f) => `s:${[letters[0], f].sort().join('')}`;
  p.givens = givensOf(p);
  p.targets = letters.slice(3).map((f) => ({ id: sid(f), name: `${letters[0]}${f}` }));
  p.id = Object.fromEntries(KINDS.map((k) => [k, sid(p.at[k])]));
  p.kind = (id) => KINDS.find((k) => p.id[k] === id);
  p.figLabel = `משולש ${letters.slice(0, 3).join('')}. מהקודקוד ${letters[0]} יוצאים שלושה קטעים אל הצלע ${letters[1]}${letters[2]}: ${p.targets.map((t) => t.name).join(', ')}`;
  return p;
}
export function makeCard(r, order, key) {
  const [k1, k2, k3] = order.split('-'), level = r() < 0.5, first = pick(r, FLAT.filter((t) => !t.turn === level));
  const la = pick(r, LETTERS), lb = pick(r, LETTERS.filter((l) => l !== la)), turn = pick(r, TURNS);
  const one = part(r, first, la, true), two = part(r, pick(r, TURNED.filter((t) => t.turn === turn)), lb, false);
  // a wrong tap: what the tapped segment IS; its name only when it is not the one asked next in the same drawing
  const say = (next) => ([id]) => { const k = one.kind(id); return isWhat(k, one, k !== next); };
  return {
    key, order: [k1, k2, k3], one, two, sig: `${one.tri.B}-${one.tri.C}-${order}-${two.tri.B}-${two.tri.C}-${turn}`,
    rounds: [k1, k2].map((k, i) => ({
      label: `${i + 1}. ${THE[k]}`, tone: TONES[k], bead: `${i + 1}`, right: one.id[k], msg: say(i ? null : k2), solved: isWhat(k, one, true),
      ask: i ? `ועכשיו לחצו על ${THE[k]} מהקודקוד [[${la[0]}]]` : `מהקודקוד [[${la[0]}]] יוצאים שלושה קטעים. לחצו על ${THE[k]}`,
    })),
    third: {
      label: `3. ${THE[k3]}, לפי מספרים`, tone: TONES[k3], bead: '3', right: two.id[k3], msg: ([id]) => fromNumbers(two.kind(id), two), solved: fromNumbers(k3, two),
      ask: `במשולש הזה אין סימונים. לחצו על ${THE[k3]} לפי הנתונים:`, givens: shuffle(r, KINDS).map((k) => two.givens[k]),
    },
  };
}
export const ORDERS = ['alt-med-bis', 'alt-bis-med', 'med-alt-bis', 'med-bis-alt', 'bis-alt-med', 'bis-med-alt'];
/** the first exercise goes in the chapter's order: altitude, median, bisector */
export function makeDeck(r = Math.random) {
  const next = bag(r, ORDERS); let first = true;
  return deckOf(r, () => { if (first) { first = false; return ORDERS[0]; } return next(); }, makeCard, 'ts');
}
