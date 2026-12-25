/* The shared data step, pure logic (qtypes plan-data-grid.md A; UI: ./DataStep.jsx; tests: ./data-core.test.mjs).
   The value of a step is a list of whole numbers: the heights of the columns, or the places of the dots. Every hand (tap,
   − / +, drag, keys) goes through setAt / setDot; the cubes only through moveCube. The same list comes back when nothing changed.
   A column: { name, v (its start), free?, lo? (it may not go under it) }. */
const whole = (x) => Math.round(Number(x));
const put = (list, i, v) => (list[i] === v ? list : list.map((o, k) => (k === i ? v : o)));

export const startOf = (cols) => cols.map((c) => c.v || 0);
export const sameList = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
export const firstFree = (cols) => cols.findIndex((c) => c.free);

/** column i set to v: whole, never under its lo, never over the axis; a given column never changes */
export function setAt(cols, list, i, v, max) {
  const c = cols[i];
  if (!c || !c.free || !Number.isFinite(v)) return list;
  return put(list, i, Math.min(max, Math.max(c.lo || 0, whole(v))));
}
/** a tap on column i at the height v (null = on its name): on a built column that is not chosen yet it only chooses */
export function tapAt(cols, list, i, v, max, sel) {
  if (v === null || (i !== sel && v <= list[i])) return list;
  return setAt(cols, list, i, v, max);
}
/** what is still missing before a check: 'start' (nothing moved) · the number of the first column still empty · null */
export function missing(cols, list) {
  if (sameList(list, startOf(cols))) return 'start';
  const i = cols.findIndex((c, k) => c.free && list[k] === 0);
  return i < 0 ? null : i;
}
/** the top of the axis: one of four sizes, at least 2 over the tallest column it must hold (the answer is never the top) */
export const TOPS = [12, 16, 20, 24];
export const topFor = (v) => TOPS.find((t) => t >= v + 2);

/* ── cubes ── */
export const isLevel = (list) => list.every((v) => v === list[0]);
/** one cube from column a to column b (any two columns); the total never changes */
export const moveCube = (list, a, b) => (a !== b && list[a] > 0 && b in list ? list.map((v, i) => (i === a ? v - 1 : i === b ? v + 1 : v)) : list);
/** the fewest cubes that must move to level the columns */
export const cubesOver = (list) => { const m = list.reduce((s, v) => s + v, 0) / list.length; return list.reduce((s, v) => s + Math.max(0, v - m), 0); };
/** a tap on column i: the first lifts its top cube, the second puts it down (on the same column: back in its place)
    → { from, list, moved?, shake? [columns] }; from = the column of the lifted cube, −1 = none */
export function tapCube(list, from, i) {
  if (from < 0) return list[i] > 0 ? { from: i, list } : { from: -1, list, shake: [i] };
  if (i === from) return { from: -1, list };
  return { from: -1, list: moveCube(list, from, i), moved: true };
}

/* ── dots on an axis: they keep their order, at least one step apart ── */
export function setDot(list, i, v, min, max) {
  if (!(i in list) || !Number.isFinite(v)) return list;
  const lo = i ? list[i - 1] + 1 : min, hi = i < list.length - 1 ? list[i + 1] - 1 : max;
  return put(list, i, Math.min(hi, Math.max(lo, whole(v))));
}
export const nearestDot = (list, x) => list.reduce((b, v, i) => (Math.abs(v - x) < Math.abs(list[b] - x) ? i : b), 0);
export const rangeOf = (list) => Math.max(...list) - Math.min(...list);
export const sumOf = (list) => list.reduce((s, v) => s + v, 0);
