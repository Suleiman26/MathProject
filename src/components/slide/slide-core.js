/* The shared slider step, pure logic (qtypes slider plan 2026-12-21; UI: ./SlideStep.jsx; tests: ./slide-core.test.mjs).
   A slider: { key?, label, min, max, step?, start, unit?, fmt?, stops?, lock?, every? }. stops = an uneven list of values (small to
   large): the control then runs on the index 0, 1, 2 … and shows the value. One slider → the step's value is the number
   itself; two → { [key]: number }. The track always goes small → large from left to right, like the axes. */
export const NOT_MOVED = 'הזיזו קודם את המחוון';
export const SEEN = 'כבר בדקתם את המספר הזה';
const EPS = 1e-9;
/** a number as text: a true minus, no float noise */
export const show = (v) => String(+Number(v).toFixed(4)).replace('-', '−');

/** every value the slider can stand on */
export function valuesOf(s) {
  if (s.stops) return s.stops.slice();
  const step = s.step || 1, n = Math.round((s.max - s.min) / step);
  return Array.from({ length: n + 1 }, (_, i) => +(s.min + i * step).toFixed(6));
}
/** what the native control runs on: the value itself, or the index in stops */
export function controlOf(s) {
  if (!s.stops) return { min: s.min, max: s.max, step: s.step || 1, to: (v) => v, from: (c) => c };
  return { min: 0, max: s.stops.length - 1, step: 1, to: (v) => Math.max(0, s.stops.findIndex((x) => Math.abs(x - v) < EPS)), from: (c) => s.stops[c] };
}
/** the marks under the track: up to 8 places (or every: true, when the numbers are short enough) = every place; else the two
    ends, and 0 when the range crosses it */
export function ticksOf(s) {
  const c = controlOf(s), all = valuesOf(s), fmt = s.tick || s.fmt || show;
  const vs = all.length <= 8 || s.every ? all : [all[0], ...(crossesZero(s) ? [0] : []), all[all.length - 1]];
  return vs.map((v) => ({ v: c.to(v), text: fmt(v) }));
}
export const crossesZero = (s) => { const a = valuesOf(s); return a[0] < 0 && a[a.length - 1] > 0 && a.some((v) => Math.abs(v) < EPS); };

const one = (sliders) => sliders.length === 1;
export const startOf = (sliders) => (one(sliders) ? sliders[0].start : Object.fromEntries(sliders.map((s) => [s.key, s.start])));
export const part = (sliders, v, i) => (one(sliders) ? v : v[sliders[i].key]);
export const withPart = (sliders, v, i, x) => (one(sliders) ? x : { ...v, [sliders[i].key]: x });
/** every value the whole step can have (a locked slider stays at its start) */
export function positions(sliders) {
  if (one(sliders)) return valuesOf(sliders[0]);
  return sliders.reduce((all, s) => all.flatMap((v) => (s.lock ? [s.start] : valuesOf(s)).map((x) => ({ ...v, [s.key]: x }))), [{}]);
}
export const sameValue = (a, b) => (typeof a === 'number' ? Math.abs(a - b) < EPS : Object.keys(a).every((k) => Math.abs(a[k] - b[k]) < EPS));

/* ── LOOK: a walk of a few places (Trail) ── */
/** the places passed on the way from start to the furthest one reached (a fast drag skips places: they were passed too) */
export function passed(stops, start, far) {
  const i = stops.indexOf(start), j = stops.indexOf(far);
  return stops.slice(Math.min(i, j), Math.max(i, j) + 1);
}
export const further = (stops, start, far, v) => (Math.abs(stops.indexOf(v) - stops.indexOf(start)) > Math.abs(stops.indexOf(far) - stops.indexOf(start)) ? v : far);
/** n neighbouring places with v among them (the middle one when there is room) */
export function windowAt(stops, v, n = 5) {
  const i = Math.max(0, Math.min(stops.length - n, stops.indexOf(v) - Math.floor(n / 2)));
  return stops.slice(i, i + n);
}
