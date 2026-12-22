/* The geometry behind PickLines.jsx (qtypes cir-1-1-e, cir-5-1-e; plan-data-grid.md §1.C + Fable MUST C): lines of a drawing that a
   tap can choose. A line = { id, parts: [seg | arc], tag: [x, y] }, in the units of the drawing (288 wide = 1:1 on a 320 phone, y down).
     seg = { a: [x, y], b: [x, y] } · arc = { c: [x, y], r, from, to } in degrees against the clock (to > from).
   A tap belongs to the nearest line within REACH; the round number of a line is part of it. When a second line is nearly as near
   (less than GAP further) nothing is chosen: { near } = the lines it could be, their number buttons light up.
   Pure logic, no React. Tests: ./pick-core.test.mjs */
export const REACH = 22, GAP = 8, TAG = 11;
const RAD = Math.PI / 180;
export const on = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] - r * Math.sin(deg * RAD)];
export const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export const norm = (d) => ((d % 360) + 360) % 360;
/** how far apart two directions are, 0…180 */
export const apart = (a, b) => { const d = norm(a - b); return Math.min(d, 360 - d); };

export function distSeg(q, { a, b }) {
  const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy)));
  return len(q, [a[0] + t * dx, a[1] + t * dy]);
}
export function distArc(q, { c, r, from, to }) {
  const dir = norm(Math.atan2(c[1] - q[1], q[0] - c[0]) / RAD - from);
  return dir <= to - from ? Math.abs(len(q, c) - r) : Math.min(len(q, on(c, r, from)), len(q, on(c, r, to)));
}
const distPart = (q, p) => (p.c ? distArc(q, p) : distSeg(q, p));
/** to the drawn line alone, without its number */
export const distLine = (q, l) => Math.min(...l.parts.map((p) => distPart(q, p)));

/** { id } | { near: [ids] } (not clear which one) | {} (too far from every line) */
export function pickAt(lines, q) {
  const all = lines.map((l) => ({ id: l.id, d: Math.max(0, Math.min(distLine(q, l), len(q, l.tag) - TAG)) })).sort((x, y) => x.d - y.d);
  if (!all.length || all[0].d > REACH) return {};
  const near = all.filter((x) => x.d - all[0].d < GAP).map((x) => x.id);
  return near.length > 1 ? { near: near.sort((x, y) => x - y) } : { id: all[0].id };
}
/** n points along a line, both ends included */
export function along(l, n = 40) {
  return l.parts.flatMap((p) => Array.from({ length: n + 1 }, (_, i) => (p.c ? on(p.c, p.r, p.from + ((p.to - p.from) * i) / n) : [p.a[0] + ((p.b[0] - p.a[0]) * i) / n, p.a[1] + ((p.b[1] - p.a[1]) * i) / n])));
}
/** how many px of the line, in one piece, answer a tap that lands up to `off` px beside it */
export function clearSpot(lines, l, off = 5) {
  const pts = along(l, 60);
  let best = 0, run = 0;
  for (let i = 0; i < pts.length; i++) {
    const good = [[0, 0], [off, 0], [-off, 0], [0, off], [0, -off]].every(([x, y]) => pickAt(lines, [pts[i][0] + x, pts[i][1] + y]).id === l.id);
    run = good ? run + (i ? len(pts[i], pts[i - 1]) : 0) : 0;
    best = Math.max(best, run);
  }
  return best;
}
const f = (n) => Math.round(n * 100) / 100;
export const at = (p) => `${f(p[0])} ${f(p[1])}`;
export const partD = (p, move = true) => (p.c
  ? `${move ? `M${at(on(p.c, p.r, p.from))}` : ''}A${p.r} ${p.r} 0 ${p.to - p.from > 180 ? 1 : 0} 0 ${at(on(p.c, p.r, p.to))}`
  : `${move ? `M${at(p.a)}` : ''}L${at(p.b)}`);
export const lineD = (l) => l.parts.map((p) => partD(p)).join('');

/* ── the check ── */
export const PICK_TEXT = { none: 'סמנו לפחות קו אחד', seen: 'כבר בדקתם את הסימון הזה', hint: 'לחצו על קו או על המספר שלו', near: 'יש כאן כמה קווים קרובים: בחרו מספר' };
export const toggle = (set, id) => (set.includes(id) ? set.filter((x) => x !== id) : [...set, id].sort((a, b) => a - b));
/** set = the marked numbers; right = the right ones; wrong(id) → text about ONE line that is marked and should not be;
    missing = the text when only lines are missing (it never names one). mark = the line that gets the ✕ */
export function gradePick(set, { right, wrong, missing }) {
  if (!set.length) return { empty: true, note: PICK_TEXT.none };
  const bad = set.find((id) => !right.includes(id));
  if (bad !== undefined) return { msg: wrong(bad), mark: bad };
  return right.every((id) => set.includes(id)) ? { ok: true } : { msg: missing, mark: null };
}
