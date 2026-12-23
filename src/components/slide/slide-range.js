/* Where the answer and the start stand on a slider (qtypes geometry batch L1). Pure. vals = every value of the slider, small to large.
     share(vals, a)          the place of a on the track, 0 … 1
     apart(vals, a)          true when a is not near an end and not in the middle: 0.15 … 0.42 or 0.58 … 0.85
     evenly(r, list, place)  one of the list, every place on the track as often as the others
     startFar(r, vals, answers, gap)   a start at least `gap` steps from every answer and not at an end, on a side drawn first (so the way to go turns) */
import { pick } from '../../topics/equations-advanced/more-kit.js';

export const share = (vals, a) => vals.indexOf(a) / (vals.length - 1);
export const apart = (vals, a, end = 0.15) => { const f = share(vals, a); return (f >= end && f <= 0.42) || (f >= 0.58 && f <= 1 - end); };
export function startFar(r, vals, answers, gap = 2) {
  const at = answers.map((a) => vals.indexOf(a)), free = vals.filter((v, i) => i > 0 && i < vals.length - 1 && at.every((k) => Math.abs(i - k) >= gap));
  const low = free.filter((v) => v < answers[0]), high = free.filter((v) => v > answers[0]);
  if (!low.length && !high.length) return gap > 1 ? startFar(r, vals, answers, gap - 1) : vals.find((v) => !answers.includes(v)) ?? vals[0];      // three places: an end is all there is
  return pick(r, (r() < 0.5 && low.length) || !high.length ? low : high);
}
/** one of a list, so that every place of the answer comes as often: place(x) = its share of the track */
export function evenly(r, list, place) {
  const g = new Map(); for (const x of list) { const k = Math.round(place(x) * 12); g.set(k, [...(g.get(k) || []), x]); }
  return pick(r, pick(r, [...g.values()]));
}
export const span = (a, b, step = 1) => Array.from({ length: Math.round((b - a) / step) + 1 }, (_, i) => a + i * step);
