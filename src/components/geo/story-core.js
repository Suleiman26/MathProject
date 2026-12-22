/* Story exercises of any topic: what their models share (pure). A story type = a figure in its story (./ctx.js), a text that asks,
   and number steps. Used by the quadrilaterals stories (topics/quadrilaterals/types/story-kit.js). On phones: the class "gst" on the
   exercise (src/styles/qt-geo-story.css) puts box and "בדיקה" on one line and a solved step on one short row.
     mistake(v, list, rest)   the message for a wrong number: list = [[number, text], …]. A number that TWO different mistakes give gets
                              `rest` (we cannot know which one it was), and so does a number that fits nothing.
     turns(r, list, first, sig)   what to deal next: `first`, then every item of the list before one comes again, never two with the
                              same sig(item) in a row (also not where one round ends and the next begins). */
import { bag } from '../../topics/equations-advanced/more-kit.js';

export const CM = 'ס"מ', CM2 = 'סמ"ר', M2 = 'מ"ר', NB = '\u00a0';
export const near = (a, b) => Math.abs(a - b) < 0.006;
export function mistake(v, list, rest) {
  const hit = [...new Set(list.filter(([n]) => near(n, v)).map(([, t]) => t))];
  return hit.length === 1 ? hit[0] : rest;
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
