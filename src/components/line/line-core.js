/* The logic of the shared number line step (./LineStep.jsx; qtypes numline plan 2026-12-21 + Fable review). Pure, no React.
   One model for every drawing. Ends cut the line into parts, the student colours parts:
     value = { ends: [{ v, full: true | false | null }], on: [bool], btn: null | 'none' | 'all' }
       ends  small to large; full = null: the circle is not chosen yet (grey)
       on    one more than the ends, left to right: is that part coloured
       btn   'none' = אין פתרון, 'all' = כל מספר (then there are no ends)
   ray = 1 end + 1 part · segment = 2 ends + the middle · two rays = 2 ends + both sides · plain points = ends only.
   cfg (the props of a step) = { min, max, step, ends (the most), dots 'pick' | 'full', parts 'none' | 'paint' | 'sign', gap (steps) }
   parts 'sign' (batch 2): the ends are given and locked, value.sg = one of null | 1 | -1 for every part (+ / −), on stays false.
   witness(said, truth) = one number on which the drawing and the truth disagree: every message is built from it, so it is always
   true. Tests: node --test src/components/line/line-core.test.mjs */
export const blank = () => ({ ends: [], on: [false], btn: null });
export const BTN = { none: { ends: [], on: [false], btn: 'none' }, all: { ends: [], on: [true], btn: 'all' } };
const tidy = (x) => Number(x.toFixed(6)) + 0;                     // no 0.30000001, no −0

/** cfg with its defaults; lo / hi = where an end may stand (a coloured part always keeps one unit of room) */
export function cfgOf(p) {
  const { min, max, step = 1, ends = 1, dots = 'pick', parts = 'paint', gap = 2 } = p;
  const room = parts === 'none' ? 0 : 1;
  const c = { min, max, step, ends, dots, parts, gap: gap * step, lo: min + room, hi: max - room };
  // only a step that asks for it gets more keys: x0, x1 = where min and max stand in the drawing; shut = no line past them (a time axis)
  for (const k of ['x0', 'x1', 'shut', 'lift']) if (p[k] !== undefined) c[k] = p[k];
  return c;
}
/** the value a step opens with: an empty line, or its given ends with an open sign for every part */
export const startOf = (p) => (p.given ? { ...points(...p.given), sg: Array(p.given.length + 1).fill(null) } : p.init || blank());
export const partAt = (val, x) => val.ends.filter((e) => e.v < x).length;
export const flipSign = (val, k) => ({ ...val, sg: val.sg.map((s, j) => (j === k ? (s === 1 ? -1 : 1) : s)) });   // open → + → − → +
export const quant = (x, c) => tidy(Math.min(c.hi, Math.max(c.lo, Math.round(x / c.step) * c.step)));

/* ── the student's hands: each returns a new value (or the same one when nothing may change) ── */
export function moveEnd(val, i, x, c) {
  const left = i ? val.ends[i - 1].v + c.gap : c.lo, right = i < val.ends.length - 1 ? val.ends[i + 1].v - c.gap : c.hi;
  const v = tidy(Math.min(right, Math.max(left, quant(x, c))));    // two ends never meet: the moved one stops
  if (v === val.ends[i].v) return val;
  return { ...val, ends: val.ends.map((e, k) => (k === i ? { ...e, v } : e)) };
}
export const nearest = (val, x) => val.ends.reduce((b, e, i) => (b < 0 || Math.abs(e.v - x) < Math.abs(val.ends[b].v - x) ? i : b), -1);
const insert = (val, v, c) => {
  const i = val.ends.filter((e) => e.v < v).length;
  const ends = [...val.ends.slice(0, i), { v, full: c.dots === 'full' ? true : null }, ...val.ends.slice(i)];
  return { val: { ends, on: [...val.on.slice(0, i + 1), val.on[i], ...val.on.slice(i + 1)], btn: null }, i };   // a cut part keeps its colour on both sides
};
const free = (val, v, c) => v >= c.lo && v <= c.hi && val.ends.every((e) => Math.abs(e.v - v) >= c.gap - 1e-9);
/** a tap at x: a new end (beside a close neighbour if needed), or the nearest one moves. → { val, i: the chosen end } */
export function tapAt(val, x, c) {
  const from = val.btn ? blank() : val, v = quant(x, c);
  if (from.ends.length < c.ends) {
    if (free(from, v, c)) return insert(from, v, c);
    const n = from.ends[nearest(from, x)].v, side = x < n ? -1 : 1, w = tidy(n + side * c.gap);
    if (free(from, w, c)) return insert(from, w, c);
    return { val: from, i: nearest(from, x) };
  }
  const i = nearest(from, x);
  return { val: moveEnd(from, i, x, c), i };
}
/** the keyboard's "one more end": the free place nearest the middle of the line */
export function addEnd(val, c) {
  const from = val.btn ? blank() : val, mid = (c.lo + c.hi) / 2;
  if (from.ends.length >= c.ends) return { val: from, i: from.ends.length - 1 };
  for (let k = 0; k <= Math.round((c.hi - c.lo) / c.step); k++) for (const s of [1, -1]) {
    const v = quant(mid + s * k * c.step, c);
    if (free(from, v, c)) return insert(from, v, c);
  }
  return { val: from, i: from.ends.length - 1 };
}
export function dropEnd(val, i) {
  const on = [...val.on.slice(0, i), val.on[i] && val.on[i + 1], ...val.on.slice(i + 2)];
  const ends = val.ends.filter((_, k) => k !== i);
  return { ends, on: ends.length ? on : [false], btn: null };
}
export const setDot = (val, i, full) => ({ ...val, ends: val.ends.map((e, k) => (k === i ? { ...e, full } : e)) });
export const flipPart = (val, k) => ({ ...val, on: val.on.map((x, j) => (j === k ? !x : x)) });
export const pressBtn = (val, b) => (val.btn === b ? blank() : BTN[b]);

/* ── what a drawing says ── */
export function has(val, x) {
  if (val.btn) return val.btn === 'all';
  const e = val.ends.find((q) => q.v === x);
  if (e) return !!e.full;
  return !!val.on[val.ends.filter((q) => q.v < x).length];
}
/** the same set drawn in the shortest way: an end that changes nothing goes */
export function canon(val) {
  if (val.btn) return BTN[val.btn];
  let v = { ends: [...val.ends], on: [...val.on] };
  for (let i = v.ends.length - 1; i >= 0; i--) if (v.on[i] === v.on[i + 1] && !!v.ends[i].full === v.on[i]) v = { ends: v.ends.filter((_, k) => k !== i), on: v.on.filter((_, k) => k !== i) };
  return v.ends.length ? { ...v, btn: null } : BTN[v.on[0] ? 'all' : 'none'];
}
export const sameSet = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));

const middle = (a) => a[Math.floor((a.length - 1) / 2)];
/** → null (the same set) or { x, said, fits, at: 'part' | 'end' | 'half', own: the student's end with this number (or null) }.
    First a coloured number that does not fit, then a fitting one left out (whole numbers inside parts), then an end, then a half */
export function witness(said, truth, { min, max, step = 1 }) {
  const isEnd = (x) => said.ends.some((e) => e.v === x) || truth.ends.some((e) => e.v === x);
  const pack = (x, at) => ({ x, at, said: has(said, x), fits: has(truth, x), own: said.ends.find((e) => e.v === x) || null });
  const from = (xs, at) => {
    const off = xs.filter((x) => has(said, x) !== has(truth, x));
    const x = middle(off.filter((q) => has(said, q))) ?? middle(off);
    return x === undefined ? null : pack(x, at);
  };
  const all = [];
  for (let k = 0; k <= Math.round((2 * (max - min)) / step); k++) all.push(tidy(min + (k * step) / 2));
  return from(all.filter((x) => Number.isInteger(x) && !isEnd(x)), 'part') || from(all.filter(isEnd), 'end') || from(all.filter((x) => !isEnd(x)), 'half');
}

/** the student's own marks as an inequality, only with "<" / "<=" ("?" while a circle is not chosen); '' = nothing to write */
export function marksToText(val, letter = 'x') {
  if (val.btn || !val.ends.length) return '';
  const s = (e) => (e.full === null ? '?' : e.full ? '<=' : '<'), on = val.on.map(Number).join('');
  const [a, b] = val.ends;
  if (on === '10') return `${letter} ${s(a)} ${a.v}`;
  if (on === '01') return `${a.v} ${s(a)} ${letter}`;
  if (on === '010') return `${a.v} ${s(a)} ${letter} ${s(b)} ${b.v}`;
  return '';
}
/** the truth of "x rel n" and of "lo … x … hi" / "x … lo or hi … x" as a value */
export const ray = (n, left, full) => ({ ends: [{ v: n, full }], on: [left, !left], btn: null });
export const pair = (lo, fullLo, fullHi, hi, inside) => ({ ends: [{ v: lo, full: fullLo }, { v: hi, full: fullHi }], on: [!inside, inside, !inside], btn: null });
export const points = (...vs) => ({ ends: [...vs].sort((a, b) => a - b).map((v) => ({ v, full: true })), on: Array(vs.length + 1).fill(false), btn: null });
/** both / either of two sets, on the grid of their ends */
export function join(a, b, op) {
  const vs = [...new Set([...a.ends, ...b.ends].map((e) => e.v))].sort((p, q) => p - q);
  const at = (x) => (op === 'and' ? has(a, x) && has(b, x) : has(a, x) || has(b, x));
  const on = [vs[0] - 1, ...vs.map((v, i) => (i < vs.length - 1 ? (v + vs[i + 1]) / 2 : v + 1))].map(at);
  return canon({ ends: vs.map((v) => ({ v, full: at(v) })), on, btn: null });
}

/* ── a check without a full drawing: the yellow note (by the kind of step and what is still missing, never by the card) ── */
const DEFAULTS = {
  end: 'לחצו על הציר כדי לשים עיגול בקצה', dot: 'בחרו לכל קצה: עיגול ריק או עיגול מלא', part: 'צבעו חלק מהציר',
  btn: ', או בחרו ״אין פתרון״ או ״כל מספר״', point: 'סמנו נקודה על הציר', points: (n) => `סמנו ${n === 2 ? 'שתי' : n} נקודות על הציר`,
  sign: 'בחרו פלוס או מינוס לכל חלק',
};
export const NOTE = DEFAULTS;
/** notes: a type's own words for some of them (a flag, moments) */
export function missing(val, c, { extra, need, notes } = {}) {
  const NOTE = { ...DEFAULTS, ...notes };
  if (val.btn) return null;
  if (c.parts === 'sign') return val.sg.includes(null) ? NOTE.sign : null;
  if (c.parts === 'none') return need && val.ends.length < need ? (need === 1 ? NOTE.point : NOTE.points(need)) : val.ends.length ? null : NOTE.point;
  const or = extra && extra.length ? NOTE.btn : '';
  if (!val.ends.length) return NOTE.end + or;
  if (val.ends.some((e) => e.full === null)) return NOTE.dot;
  return val.on.some(Boolean) ? null : NOTE.part + or;
}
