/* The rules of geoTap (./GeoTap.jsx), pure. An answer = a list of part ids; ['none'] = "there is no such part". */
import { distPointSeg } from '../../topics/new/chapters/geometry/geo.js';
import { badgeErrors } from './geo-core.js';

export const NONE = 'none';
export const keyOfTap = (ids) => [...(ids || [])].sort().join('|');
/** right in any of its forms → a list of right sets. need 1: ['a', 'b'] = either one; need 2+: this set */
export function rightSets(right, need = 1) {
  if (right === undefined || right === null) return [];
  if (!Array.isArray(right)) return [[right]];
  return Array.isArray(right[0]) ? right : need === 1 ? right.map((x) => [x]) : [right];
}
/** px: two parts closer than this to a finger open the "איזה?" chooser. need 1: a tap only moves the choice, so a near miss costs
    nothing and the nearer part is taken sooner; need 2+: the kit's own limit (undefined) */
export const ambigOf = (need = 1) => (need === 1 ? 4 : undefined);
/** how every part looks. Green ✓ = the student found it (now, or `found` in an earlier round); an answer that was shown is only marked */
export function tapStates(ids, { ok, bad, found = [], states } = {}) {
  const st = { ...states };
  for (const id of found) st[id] = 'ok';
  for (const id of ids || []) if (id !== NONE) st[id] = ok ? 'ok' : bad ? 'bad' : 'selected';
  return st;
}
/* ── colours that stay (board 222, 228, 234, 242): a round with `tone` leaves its parts in its own colour, with its own sign ── */
/** what the rounds before i left on the drawing: [{ id, tone, n }]. An answer that was shown stays too: a colour is not a ✓ */
export const keptBefore = (ends, rounds, i) => ends.slice(0, i).flatMap((e, j) => tonedOf(e.ids, rounds[j]));
/** the parts of ONE finished round. plus = parts the student did not tap that take the colour too (the marked angle a tapped one equals) */
export const tonedOf = (ids, { tone, plus = [], bead } = {}) => (tone ? [...(ids || []).filter((x) => x !== NONE).map((id) => ({ id, tone, n: bead })), ...plus.map((id) => ({ id, tone }))] : []);
/** the states of coloured parts; a part of two rounds takes the later colour, and `both` says which one it had (drawn as stripes) */
export function toneStates(list) {
  const states = {}, both = [];
  for (const { id, tone } of list) { if (states[id] && states[id] !== `tone-${tone}`) both.push({ id, tone: states[id].slice(5) }); states[id] = `tone-${tone}`; }
  return { states, both };
}
/** where the numbered signs stand: beside the MIDDLE of their own line, nearer to it than to any other, never on a line, a text or each other.
    busy = points that are taken (the ✕ of now). A sign with no clear place is left out (only a side of two rounds ever has none) */
export function beadSpots(L, list, busy = []) {
  const want = list.filter((b) => b.n && L.lines.some((x) => x.id === b.id)).map((b) => ({ ...b, spots: spotsOf(L, b.id, busy) }));
  // a side that carries one sign never gives it up for a side that carries two (that one is striped in both colours anyway)
  const worth = want.map((b) => (want.filter((x) => x.id === b.id).length > 1 ? 1 : 5)), rest = want.map((_, i) => worth.slice(i).reduce((a, x) => a + x, 0));
  let best = { n: -1, put: [] };
  const go = (i, put, n) => {                              // the first way in which all of them fit; else the best one
    if (n > best.n) best = { n, put };
    if (i === want.length || best.n === rest[0] || n + rest[i] <= best.n) return;
    const { spots, ...b } = want[i];
    for (const at of spots) if (put.every((q) => Math.hypot(q.at[0] - at[0], q.at[1] - at[1]) >= 19.5)) go(i + 1, [...put, { ...b, at }], n + worth[i]);
    go(i + 1, put, n);
  };
  go(0, [], 0);
  return best.put;
}
const ALONG = [0.5, 0.46, 0.54, 0.42, 0.58, 0.38, 0.62, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82];
/** the clear places beside a line, the best first, at least 7 apart */
function spotsOf(L, id, busy) {
  const g = L.lines.find((x) => x.id === id), d = [g.b[0] - g.a[0], g.b[1] - g.a[1]], len = Math.hypot(...d), n = [-d[1] / len, d[0] / len], all = [];
  for (const off of [14, 12.5, 11.5, 16, 18.5, 22]) for (const f of ALONG) for (const k of [1, -1]) {
    const p = [g.a[0] + d[0] * f + n[0] * off * k, g.a[1] + d[1] * f + n[1] * off * k];
    const other = Math.min(Infinity, ...L.lines.filter((o) => o !== g && o.kind !== 'ext').map((o) => distPointSeg(p, o.a, o.b)));
    if (other < off || busy.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 19.5) || badgeErrors(L, p).length) continue;       // nearer to another line: it would be read as that line's sign
    all.push({ p, cost: -4 * Math.min(0, other - off - 2) + 26 * Math.abs(f - 0.5) + (off < 14 ? 14 - off : (off - 14) * 0.5) });
  }
  return all.sort((x, y) => x.cost - y.cost).reduce((put, { p }) => (put.length < 12 && put.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) >= 7) ? [...put, p] : put), []);
}
/** what the student found before round i: [{ how: 'done' | 'shown', ids }] → ids */
export const foundBefore = (ends, i) => ends.slice(0, i).filter((x) => x.how === 'done').flatMap((x) => x.ids);
/** a tap on a part: need 1 = the choice moves (the same part again keeps it); need 2+ = marks / unmarks, the oldest goes */
export function tapNext(ids, id, need = 1) {
  const old = (ids || []).filter((x) => x !== NONE);
  if (need === 1) return [id];
  if (old.includes(id)) return old.filter((x) => x !== id);
  return [...old, id].slice(-need);
}
/** what "בדיקה" says → FigStep's { ok, msg } | { empty, note } */
export function tapCheck(ids, { need = 1, right, check, msg, empty = '' }) {
  const v = ids || [];
  if (!v.length) return { empty: true, note: empty };
  if (v[0] !== NONE && v.length < need) return { empty: true, note: `צריך לסמן ${need === 2 ? 'שני' : need === 3 ? 'שלושה' : need} חלקים, סימנתם ${v.length === 1 ? 'רק אחד' : `רק ${v.length}`}` };
  const r = check ? check(v) : rightSets(right, need).some((s) => keyOfTap(s) === keyOfTap(v));
  const o = typeof r === 'object' && r ? r : { ok: !!r };
  if (o.ok || o.empty) return o;
  return { ok: false, msg: o.msg || (typeof msg === 'function' ? msg(v) : msg) };
}
