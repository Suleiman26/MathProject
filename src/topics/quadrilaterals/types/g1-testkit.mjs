/* Helpers of the four dot-paper tests of batch G1. The truth is measured from the points here, never with the types' own helpers. */
import assert from 'node:assert/strict';
import { frame, texts } from '../../../components/graph/graph-core.js';
import { picture } from '../../../components/graph/graph-testkit.mjs';
import { lint } from '../../triangles/types/tri-testkit.mjs';
export { lint };
export { deckRules, share, about } from '../../triangles/types/tri-testkit.mjs';
export { deg, len, area2, inside, same } from '../../triangles/types/dots-testkit.mjs';
import { SPOTS, WIN } from './g1-kit.js';

const eq = (p, q) => p[0] === q[0] && p[1] === q[1];
export const free = (given) => SPOTS.filter((q) => !given.some((g) => g.kind === 'point' && eq(g.at, q)));
export const texts3 = (p, v = p.answer) => [p.ask, p.label, ...(typeof p.solved === 'function' ? [p.solved(v, false), p.solved(v, true)] : [p.solved])].forEach((t) => lint(t));
/** one drawing: everything inside the paper, every letter in a clear place; only the student's own letter may find none → 1 when it is left out */
export function look(items, v, name) {
  const named = items.filter((s) => s.kind === 'point'), mine = named[named.length - 1];
  const { lost } = texts(frame(WIN), { shapes: items.filter((s) => s.kind !== 'point'), dots: [...named.map((d) => d.at), ...v], named, still: 'off' });
  if (v.length === 1 && lost.length === 1 && lost[0] === mine.name) return 1;
  picture(WIN, items, v, name, false, 'off'); return 0;
}
/** the most common right place, in % of the cards */
export function best(places, n) { const h = {}; places.forEach((p) => { h[p] = (h[p] || 0) + 1; }); return +((100 * Math.max(...Object.values(h))) / n).toFixed(1); }
/** a number step: every wrong value of `tries` in every box gets one true, clean message; truth(i, v, text) → bool */
export function boxes(check, answers, tries, truth) {
  let n = 0;
  answers.forEach((a, i) => { for (const v of new Set(tries)) {
    if (v === a) continue;
    const r = check(answers.map((x, k) => String(k === i ? v : x)));
    const t = r.msgs ? r.msgs[0] : r.note.replace(/^כבר בדקתם את התשובה הזאת\. /, ''); assert.ok(t && (!r.ok || !r.ok[i]), `${i} ${v}`); lint(t); assert.ok(truth(i, v, t), `box ${i}, ${v}: ${t}`); n++;
  } });
  assert.ok(check(answers.map(String)).ok.every(Boolean));
  return n;
}
