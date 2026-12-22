/* Shared by the four story types of the quadrilaterals chapters (qtypes qd-1-1-b, 2-1-a, 3-2-b, 6-2-a; batch S2). Pure.
   What any topic's story can use (mistake, turns, near, the units) is in components/geo/story-core.js; here only:
     withDiags(key, fig, under, [[names, text, places, side], …], max)   a story figure whose diagonals carry their lengths: the first
                           places at which every number is clear and by its own line → { fig, h, ok }; worked out once per key.
                           A place = [from, to] along the diagonal, or [from, to, 'over'] = the same place on its other side. */
import { layout } from '../../../components/geo/geo-core.js';
import { fit, diagText, diagIssues } from '../../../components/geo/ctx.js';

export * from '../../../components/geo/story-core.js';
const DONE = new Map();
export function withDiags(key, fig, under, [one, two], max) {
  if (DONE.has(key)) return DONE.get(key);
  let out = null;
  for (const a of one[2]) for (const b of two[2]) {
    // `over`: the same place along the diagonal, on its other side (GeoFig: the order of the two names says which side)
    const put = (f, [names, text, , side], [s, e, over]) => diagText(f, over ? [names[1], names[0]] : names, text, { at: over ? [1 - e, 1 - s] : [s, e], side });
    const f = fit(put(put(fig, one, a), two, b), under, { max }), ok = f.ok && !diagIssues(layout(f.fig, { H: f.h, under })).length;
    if (!out || ok) out = { fig: f.fig, h: f.h, ok };
    if (ok) { DONE.set(key, out); return out; }
  }
  DONE.set(key, out);
  return out;
}
