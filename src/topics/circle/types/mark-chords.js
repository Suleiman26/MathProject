/* "מסמנים מיתרים" (qtypes cir-1-1-e), chapter "1. היכרות" (plan-data-grid.md §5 + Fable review). Six numbered lines on one circle.
   Step 1: mark every chord (the diameter is one of them on 70% of the cards). Step 2, the same picture: mark every radius.
   Kinds: diam, chord, rad, and "almost" lines: tan (touches), short (from the centre, stops inside), outR (from the centre, ends
   outside), outC (from the circle through it, ends outside). A missing line is never named by its number: that would be the answer.
   layout() draws the directions by chance and keeps a drawing only when every line and every number is clear to see and to tap (fits()).
   Pure logic, no React. Tests: ./mark-chords.test.mjs */
import { deckOf, bag, pick, shuffle, ri } from './circ-kit.js';
import { firstThen } from '../../../components/sort/sort-core.js';
import { on, len, apart, norm, distLine, distSeg, clearSpot, TAG } from './pick-core.js';

export const TEXT = {
  title: 'מסמנים מיתרים',
  labels: ['1. מיתרים', '2. רדיוסים'],
  asks: ['סמנו את כל המיתרים', 'ובאותו מעגל: סמנו את כל הרדיוסים'],
  names: 'מעגל ועליו שישה קווים ממוספרים',
  missing: ['לא סימנתם את כל המיתרים. מיתר מחבר שתי נקודות על המעגל', 'לא סימנתם את כל הרדיוסים. רדיוס מחבר את המרכז עם נקודה על המעגל'],
  lesson: 'מיתר מחבר שתי נקודות על המעגל. הקוטר הוא מיתר שעובר דרך המרכז',
};
export const C = [144, 118], R = 84, H = 236;
const TR = R + 18, FAR = 24;                         // the numbers stand outside the circle; a line that leaves it ends 24 outside
const isCh = (k) => k === 'diam' || k === 'chord';

/* ── which lines ── */
const ODD = ['tan', 'short', 'outR', 'outC'];
/** c chords, r radii, the rest almost-lines; on most cards one of them starts at the centre (or "from the centre" would be enough) */
export function kindsOf(r, c, n, diam) {
  const first = r() < 0.85 ? pick(r, ['short', 'outR']) : pick(r, ['tan', 'outC']);
  const rest = shuffle(r, ODD.filter((k) => k !== first)), out = r() < 0.55 ? ['outC'] : [];            // outC: meets the circle twice, no chord
  const odd = [...new Set([first, ...out, ...rest])].slice(0, 6 - c - n);
  return [...(diam ? ['diam'] : []), ...Array(diam ? c - 1 : c).fill('chord'), ...Array(n).fill('rad'), ...odd];
}

/* ── where they lie ── */
function build(kind, a, b) {
  const O = C, P = on(C, R, a), seg = (p, q) => ({ a: p, b: q });
  if (kind === 'diam') return { kind, parts: [seg(P, on(C, R, a + 180))], tag: on(C, TR, a), rays: [a, a + 180], ring: [a, a + 180], dots: [P, on(C, R, a + 180)] };
  if (kind === 'chord') { const Q = on(C, R, b); return { kind, parts: [seg(P, Q)], tag: on(C, TR, a), rays: [], ring: [a, b], dots: [P, Q] }; }
  if (kind === 'rad') return { kind, parts: [seg(O, P)], tag: on(C, TR, a), rays: [a], ring: [a], dots: [P] };
  if (kind === 'short') { const E = on(C, R * 0.56, a); return { kind, parts: [seg(O, E)], tag: on(C, R * 0.56 + 17, a), rays: [a], ring: [], dots: [E] }; }
  if (kind === 'outR') { const E = on(C, R + FAR, a); return { kind, parts: [seg(O, E)], tag: on(C, R + FAR + 18, a), rays: [a], ring: [a], dots: [E], far: a }; }
  if (kind === 'tan') {
    const u = [-Math.sin((a * Math.PI) / 180), -Math.cos((a * Math.PI) / 180)], go = (k) => [P[0] + k * u[0], P[1] + k * u[1]], s = b;
    return { kind, parts: [seg(go(-48), go(48))], tag: go(s * 65), rays: [], ring: [a], dots: [P] };
  }
  // outC: from the point a, through the circle, out of it at the point b, until its end is clearly outside
  const B = on(C, R, b), L = len(P, B), v = [(B[0] - P[0]) / L, (B[1] - P[1]) / L], d2 = R * R - (L * L) / 4, k = Math.sqrt((R + FAR) ** 2 - d2) - L / 2, E = [B[0] + k * v[0], B[1] + k * v[1]];
  return { kind, parts: [seg(P, E)], tag: [E[0] + 18 * v[0], E[1] + 18 * v[1]], rays: [], ring: [a, b], dots: [P, E], far: norm((Math.atan2(C[1] - E[1], E[0] - C[0]) * 180) / Math.PI) };
}
const inFrame = ([x, y]) => x >= TAG + 2 && x <= 288 - TAG - 2 && y >= TAG + 2 && y <= H - TAG - 2;
/** a tangent never crosses another line (both would be outside the circle there) */
function cross(n, o) {
  if (n.kind !== 'tan' && o.kind !== 'tan') return false;
  const { a, b } = n.parts[0], { a: c, b: d } = o.parts[0], side = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b);
}
/** does the new line n stand clear of the ones already there? */
function clear(n, ls) {
  if (!inFrame(n.tag)) return false;
  if (n.kind === 'chord' || n.kind === 'outC') { if (distSeg(C, n.parts[0]) < 30) return false; if (n.kind === 'chord' && len(n.parts[0].a, n.parts[0].b) < 100) return false; if (n.kind === 'outC' && len(n.parts[0].a, n.parts[0].b) < 110) return false; }
  return ls.every((o) => {
    if (n.ring.some((x) => o.ring.some((y) => apart(x, y) < 20))) return false;
    if (n.rays.some((x) => o.rays.some((y) => apart(x, y) < 32 || apart(x, y) > 162))) return false;       // no two half lines that look like one
    if (len(n.tag, o.tag) < 2 * TAG + 8 || distLine(n.tag, o) < TAG + 9 || distLine(o.tag, n) < TAG + 9 || cross(n, o)) return false;
    const gap = n.kind === 'tan' || o.kind === 'tan' ? 15 : 9;
    return n.dots.every((p) => distLine(p, o) > gap) && o.dots.every((p) => distLine(p, n) > gap)
      && (n.kind !== 'short' || distLine(n.dots[0], o) > 14) && (o.kind !== 'short' || distLine(o.dots[0], n) > 14);
  });
}
/** a place for the letter O: clear of every line and number */
function placeO(ls) {
  let best = null;
  for (let r = 15; r <= 22; r++) for (let a = 0; a < 360; a += 10) {
    const p = on(C, r, a), d = Math.min(...ls.map((l) => Math.min(distLine(p, l), len(p, l.tag) - TAG)));
    if (!best || d > best.d) best = { p, d };
  }
  return best.d >= 9 ? best.p : null;
}
function tryOnce(r, kinds) {
  const ls = [];
  const order = ['diam', 'outC', 'outR', 'chord', 'tan', 'short', 'rad'];
  for (const kind of [...kinds].sort((x, y) => order.indexOf(x) - order.indexOf(y))) {
    let ok = null;
    for (let t = 0; t < 40 && !ok; t++) {
      const a = ri(r, 0, 359), b = kind === 'tan' ? (r() < 0.5 ? 1 : -1) : a + ri(r, 62, 138) * (r() < 0.5 ? 1 : -1);
      const l = build(kind, a, b);
      if (clear(l, ls)) ok = l;
    }
    if (!ok) return null;
    ls.push(ok);
  }
  const O = placeO(ls);
  if (!O) return null;
  // numbered around the picture, clockwise from the top: the number says nothing about the kind
  const turn = (l) => norm(90 - (Math.atan2(C[1] - l.tag[1], l.tag[0] - C[0]) * 180) / Math.PI);
  const lines = ls.sort((x, y) => turn(x) - turn(y)).map((l, i) => ({ ...l, id: i + 1 }));
  return lines.every((l) => clearSpot(lines, l) >= 28) ? { lines, O } : null;
}
export function layout(r, kinds) {
  for (let t = 0; t < 4000; t++) { const x = tryOnce(r, kinds); if (x) return { ...x, tries: t + 1 }; }
  return null;
}

/* ── the cards ── */
const COUNTS = [[2, 1], [2, 2], [2, 3], [3, 1], [3, 2]];
export function card(r, key, kinds) {
  const { lines, O, tries } = layout(r, kinds), ids = (f) => lines.filter((l) => f(l.kind)).map((l) => l.id);
  return { key, kinds, lines, O, tries, chords: ids(isCh), radii: ids((k) => k === 'rad'), diam: ids((k) => k === 'diam')[0] || null, sig: lines.map((l) => `${l.kind}${Math.round(l.tag[0])}`).join('|') };
}
/** his picture first: the diameter, a chord, two radii, a tangent and a line that leaves the circle */
export const FIRST = ['diam', 'chord', 'rad', 'rad', 'tan', 'outR'];
export function makeDeck(r = Math.random) {
  const counts = bag(r, COUNTS), diam = bag(r, [true, false], [7, 3]);
  return firstThen([card(r, 'first', FIRST)], deckOf(r, () => null, (q, _k, key) => { const [c, n] = counts(); return card(q, key, kindsOf(q, c, n, diam())); }, 'mc'));
}
export const fig = (it) => ({ h: H, lines: it.lines });

/* ── the messages: one line each, true for that kind ── */
const NOT_CHORD = {
  rad: 'מתחיל במרכז, ורק קצה אחד שלו על המעגל', tan: 'רק נוגע במעגל, בנקודה אחת', short: 'מתחיל במרכז ולא מגיע עד המעגל',
  outR: 'מתחיל במרכז ונגמר מחוץ למעגל', outC: 'מתחיל על המעגל, אבל נגמר מחוץ למעגל',
};
const NOT_RAD = {
  diam: 'עובר דרך המרכז, ושני הקצוות שלו על המעגל. זה קוטר', chord: 'לא עובר במרכז', tan: 'רק נוגע במעגל, ולא מגיע למרכז',
  short: 'מתחיל במרכז, אבל לא מגיע עד המעגל', outR: 'מתחיל במרכז, אבל נגמר מחוץ למעגל', outC: 'לא עובר במרכז',
};
const kindAt = (it, id) => it.lines.find((l) => l.id === id).kind;
export const wrong1 = (it, id) => `קו [[${id}]] ${NOT_CHORD[kindAt(it, id)]}`;
export const wrong2 = (it, id) => `קו [[${id}]] ${NOT_RAD[kindAt(it, id)]}`;
/** every number is its own piece, so the list runs right to left like the sentence around it: 4, 5 ו-6 */
export const list = (ids) => (ids.length < 2 ? `[[${ids[0]}]]` : `${ids.slice(0, -1).map((n) => `[[${n}]]`).join(', ')} ו-[[${ids[ids.length - 1]}]]`);
export const solved1 = (it) => `המיתרים הם קווים ${list(it.chords)}${it.diam ? `, וקו [[${it.diam}]] הוא גם קוטר` : ''}`;
export const solved2 = (it) => (it.radii.length === 1 ? `הרדיוס היחיד הוא קו ${list(it.radii)}` : `הרדיוסים הם קווים ${list(it.radii)}`);
export const step1 = (it) => ({ label: TEXT.labels[0], ask: TEXT.asks[0], name: TEXT.names, right: it.chords, wrong: (id) => wrong1(it, id), missing: TEXT.missing[0], solved: solved1(it) });
export const step2 = (it) => ({ label: TEXT.labels[1], ask: TEXT.asks[1], name: TEXT.names, right: it.radii, wrong: (id) => wrong2(it, id), missing: TEXT.missing[1], solved: solved2(it) });
