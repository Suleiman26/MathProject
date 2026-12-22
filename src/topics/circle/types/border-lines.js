/* "מה שייך להיקף?" (qtypes cir-5-1-e), chapter "5. קשת" (plan-data-grid.md §5 + Fable review). Two shapes a card: a sector (quarter,
   half, three quarters) and a shape made of a rectangle and half circles (window, track). Mark the lines of the perimeter only.
   Every shape has at least one line inside, so "mark everything" is never right; an inner line never cuts an arc or a side in two.
   A shape = its outline, in order, as lines that go round it (`rim`), and the lines inside (`inner`); it comes turned by quarter turns
   and its numbers are dealt by chance. Pure logic, no React. Tests: ./border-lines.test.mjs */
import { deckOf, bag, pick, shuffle } from './circ-kit.js';
import { firstThen } from '../../../components/sort/sort-core.js';
import { on, len, at, distLine, clearSpot, TAG } from './pick-core.js';

export const TEXT = {
  title: 'מה שייך להיקף?',
  labels: ['1. חלק של עיגול', '2. צורה מורכבת'],
  asks: ['סמנו רק את הקווים ששייכים להיקף של הצורה הצבועה', 'גם כאן: סמנו רק את הקווים ששייכים להיקף'],
  names: { quarter: 'רבע עיגול עם קווים ממוספרים', half: 'חצי עיגול עם קווים ממוספרים', three: 'שלושה רבעים של עיגול עם קווים ממוספרים', window: 'מלבן וחצי עיגול עם קווים ממוספרים', track: 'מלבן ושני חצאי עיגול עם קווים ממוספרים' },
  missing: 'לא סימנתם את כל ההיקף. הקיפו את כל הצורה, עד שחוזרים להתחלה',
  lesson: 'ההיקף הוא הדרך שמקיפה את הצורה מבחוץ. קו שנמצא בתוך הצורה לא נכלל בו',
};
export const H = 214, MID = [144, H / 2];

/* shapes in their own axes: the middle at (0, 0), y up. seg [from, to] · arc { c, r, from, to } against the clock */
const seg = (a, b) => ({ a, b });
const arc = (c, r, from, to) => ({ c, r, from, to });
const pt = (c, r, d) => { const p = on([0, 0], r, d); return [c[0] + p[0], c[1] - p[1]]; };
const SHAPES = {
  quarter: (inn) => {
    const r = 138, o = [-68, -68];
    return { o, rim: [seg(o, pt(o, r, 0)), arc(o, r, 0, 90), seg(pt(o, r, 90), o)], inner: inn.map((d) => (d === 'chord' ? seg(pt(o, r, 0), pt(o, r, 90)) : seg(o, pt(o, r, d)))) };
  },
  half: (inn) => { const r = 100, o = [0, -48]; return { o, rim: [seg(pt(o, r, 180), pt(o, r, 0)), arc(o, r, 0, 180)], inner: inn.map((d) => seg(o, pt(o, r, d))) }; },
  three: (inn) => { const r = 78, o = [0, 0]; return { o, rim: [seg(o, pt(o, r, 0)), arc(o, r, 0, 270), seg(pt(o, r, 270), o)], inner: inn.map((d) => seg(o, pt(o, r, d))) }; },
  window: (inn) => {
    const r = 66, y = 4, b = -66, o = [0, y];
    return { rim: [seg([-r, b], [r, b]), seg([r, b], [r, y]), arc(o, r, 0, 180), seg([-r, y], [-r, b])], inner: [seg([-r, y], [r, y]), ...inn.map((d) => (d === 'bar' ? seg([0, b], [0, y]) : seg(o, pt(o, r, d))))] };
  },
  track: ([l]) => {
    const r = 54, x = l / 2;
    return { rim: [seg([-x, -r], [x, -r]), arc([x, 0], r, -90, 90), seg([x, r], [-x, r]), arc([-x, 0], r, 90, 270)], inner: [seg([x, -r], [x, r]), seg([-x, -r], [-x, r])] };
  },
};
/** the inner lines of each shape: directions in degrees, or a named line. Never on the same straight line as a side */
export const INNER = {
  quarter: [[30], [45], [60], ['chord'], ['chord', 45], [30, 60]],
  half: [[90], [60], [120], [45], [135], [60, 120], [45, 105]],
  three: [[45], [60], [120], [135], [150], [210], [60, 135], [120, 210], [45, 150]],
  window: [[], ['bar'], [90], [60], [120]],
  track: [[84], [96], [104]],
};
const TURNS = { quarter: 4, half: 4, three: 4, window: 4, track: 1 };

/** local (y up), turned k quarter turns against the clock → the drawing (y down) */
const spin = (k) => ([x, y]) => { let p = [x, y]; for (let i = 0; i < k; i++) p = [-p[1], p[0]]; return [MID[0] + p[0], MID[1] - p[1]]; };
const place = (s, k) => (s.c ? { c: spin(k)(s.c), r: s.r, from: s.from + 90 * k, to: s.to + 90 * k } : { a: spin(k)(s.a), b: spin(k)(s.b) });
/** the spots for the number of a line, 17 beside it, on one side (1 = outside, -1 = inside: the outline runs round the shape) */
function spotsOf(p, side) {
  if (p.c) return [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74].map((t) => on(p.c, p.r + 17 * side, p.from + (p.to - p.from) * t));
  const L = len(p.a, p.b), n = [-(p.b[1] - p.a[1]) / L, (p.b[0] - p.a[0]) / L];
  return [0.5, 0.42, 0.58, 0.34, 0.66, 0.72, 0.78].map((t) => [p.a[0] + (p.b[0] - p.a[0]) * t + 17 * side * n[0], p.a[1] + (p.b[1] - p.a[1]) * t + 17 * side * n[1]]);
}
/** where most room is left on that side: { q, d } (d = how far the nearest other line or number is) */
function best(l, others, side) {
  const room = (q) => Math.min(40, ...others.map((o) => Math.min(distLine(q, o), o.tag ? len(q, o.tag) - TAG : 99)));
  return spotsOf(l.parts[0], side).map((q, i) => { const d = room(q); return { q, d, v: d - i * 0.6 }; }).sort((a, b) => b.v - a.v)[0];
}
const ROOM = 25;
/** the inner lines take their place first; a line of the outline has its number outside or, as often where there is room, inside:
    so where a number stands says nothing about the answer */
function tagAll(r, lines) {
  for (const l of [...lines].sort((a, b) => Number(a.rim) - Number(b.rim))) {
    const others = lines.filter((x) => x !== l), out = best(l, others, 1), inn = best(l, others, -1);
    l.tag = (l.rim ? (inn.d >= ROOM && r() < 0.6 ? inn : out) : inn.d > out.d ? inn : out).q;
  }
}

export function shape(r, kind, inn, k) {
  const S = SHAPES[kind](inn), rim = S.rim.map((s) => place(s, k)), inner = S.inner.map((s) => place(s, k));
  const lines = [...rim.map((p) => ({ rim: true, parts: [p] })), ...inner.map((p) => ({ rim: false, parts: [p] }))];
  tagAll(r, lines);
  const ids = shuffle(r, lines.map((_, i) => i + 1));
  lines.forEach((l, i) => { l.id = ids[i]; });
  const start = rim[0].c ? on(rim[0].c, rim[0].r, rim[0].from) : rim[0].a;
  const path = `M${at(start)}${rim.map((p) => (p.c ? `A${p.r} ${p.r} 0 ${p.to - p.from > 180 ? 1 : 0} 0 ${at(on(p.c, p.r, p.to))}` : `L${at(p.b)}`)).join('')}Z`;
  return { kind, inn, k, lines: lines.sort((a, b) => a.id - b.id), path, o: S.o ? spin(k)(S.o) : null, right: lines.filter((l) => l.rim).map((l) => l.id), sig: `${kind}:${inn.join(',')}:${k}` };
}
export const clearEnough = (s) => s.lines.every((l) => clearSpot(s.lines, l) >= 24);

/* ── the cards ── */
export const FIRST = [['quarter', [45], 0], ['window', [], 0]];
const deal = (r, kind) => shape(r, kind, pick(r, INNER[kind]), Math.floor(r() * TURNS[kind]));
const card = (key, a, b) => ({ key, a, b, sig: `${a.sig}|${b.sig}` });
export function makeDeck(r = Math.random) {
  const A = bag(r, ['quarter', 'half', 'three']), B = bag(r, ['window', 'track'], [3, 2]);
  return firstThen([card('first', ...FIRST.map((x) => shape(r, ...x)))], deckOf(r, () => [A(), B()], (q, [a, b], key) => card(key, deal(q, a), deal(q, b)), 'bl'));
}

/* ── the text ── */
export const wrong = (id) => `קו [[${id}]] נמצא בתוך הצורה. הוא לא חלק מההיקף`;
export function solved(s) {
  const more = s.lines.length - s.right.length, no = more > 1 ? 'בלי הקווים הפנימיים' : 'בלי הקו הפנימי';
  return `ההיקף הוא ${{ quarter: 'הקשת ושני הרדיוסים שבקצותיה', half: 'הקשת והקוטר', three: 'הקשת ושני הרדיוסים שבקצותיה', window: 'שלוש צלעות וקשת', track: 'שתי צלעות ישרות ושתי קשתות' }[s.kind]}, ${no}`;
}
export const step = (it, i) => { const s = i ? it.b : it.a; return { label: TEXT.labels[i], ask: TEXT.asks[i], name: TEXT.names[s.kind], right: s.right, wrong, missing: TEXT.missing, solved: solved(s) }; };
