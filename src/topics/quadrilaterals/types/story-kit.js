/* Shared by the four story types of the quadrilaterals chapters (qtypes qd-1-1-b, 2-1-a, 3-2-b, 6-2-a; batch S2). Pure.
     trap(v, list, rest)   the message for a wrong number: list = [[number, text], …]. A number that TWO different mistakes give gets
                           `rest` (we cannot know which one it was), and so does a number that fits nothing.
     withDiags(key, fig, under, [[names, text, places, side], …], max)   a story figure whose diagonals carry their lengths: the first
                           places at which every number is clear and by its own line → { fig, h, ok }; worked out once per key.
     turns(r, list, first, sig)   what to deal next: `first`, then every item of the list before one comes again, never two with the
                           same sig(item) in a row (also not where one round ends and the next begins). */
import { bag } from '../../equations-advanced/more-kit.js';
import { layout } from '../../../components/geo/geo-core.js';
import { fit, diagText, diagIssues } from '../../../components/geo/ctx.js';

export const CM = 'ס"מ', CM2 = 'סמ"ר', M2 = 'מ"ר', NB = '\u00a0';
export const near = (a, b) => Math.abs(a - b) < 0.006;
export function trap(v, list, rest) {
  const hit = [...new Set(list.filter(([n]) => near(n, v)).map(([, t]) => t))];
  return hit.length === 1 ? hit[0] : rest;
}
const DONE = new Map();
export function withDiags(key, fig, under, [one, two], max) {
  if (DONE.has(key)) return DONE.get(key);
  let out = null;
  for (const a of one[2]) for (const b of two[2]) {
    const put = (f, [names, text, , side], at) => diagText(f, names, text, { at, side });
    const f = fit(put(put(fig, one, a), two, b), under, { max }), ok = f.ok && !diagIssues(layout(f.fig, { H: f.h, under })).length;
    if (!out || ok) out = { fig: f.fig, h: f.h, ok };
    if (ok) { DONE.set(key, out); return out; }
  }
  DONE.set(key, out);
  return out;
}
export function turns(r, list, first, sig = (x) => x) {
  const next = bag(r, list), held = [];
  let last = null;
  return () => {
    let k = last === null ? first : null;
    if (k === null) { const i = held.findIndex((x) => sig(x) !== last); if (i >= 0) [k] = held.splice(i, 1); }
    while (k === null) { const x = next(); if (sig(x) === last) held.push(x); else k = x; }
    last = sig(k);
    return k;
  };
}
