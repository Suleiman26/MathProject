/* Proofs v3: what a tap on the drawing means (לבד, the exam, the master). Pure: `node --test` runs it.
   A forgiving "nearest part" test instead of thin hit shapes (a narrow angle's wedge was 20×28 px on a phone, a short
   side 19 px long, and a wedge drawn on top of a smaller one at the same corner could hide it completely):
   - an angle: any tap within R_ANG of its corner, in its opening (or just outside it); several angles at one corner
     that hold the tap (∢ACB inside ∢DCB) → the chooser "איזו?", the narrowest first;
   - a side: the sides within R_SEG of the tap; one clearly nearest → it, else the chooser (a piece and the whole line
     AD / AB, two sides that meet);
   - a corner: the nearest point or its letter, within R_PT.
   Input: the screen layout of figure-core (L.pts, L.segs, L.angles, L.labels) and a point in the drawing's units.
   Output: the parts under the finger, nearest first: [{ kind:'seg', seg } | { kind:'ang', ang } | { kind:'pt', name }].
   One → it is picked; several → the chooser; none → the tap is ignored. */

export const R_ANG = 46, R_SEG = 16, R_PT = 30, SEG_CLEAR = 6;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const len = (a) => Math.hypot(a[0], a[1]);
const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const between = (p, q) => Math.acos(Math.max(-1, Math.min(1, dot(p, q))));
function distSeg(p, a, b) {
  const d = sub(b, a), l2 = dot(d, d) || 1, t = Math.max(0, Math.min(1, dot(sub(p, a), d) / l2));
  return { d: len(sub(p, [a[0] + d[0] * t, a[1] + d[1] * t])), t };
}

/** The angles under a tap. */
export function anglesAt(L, p) {
  const hold = [], near = [];
  for (const a of L.angles || []) {
    const dv = len(sub(p, a.v));
    if (dv > R_ANG) continue;
    const full = between(a.u1, a.u2);
    if (dv < 1.5) { hold.push({ a, dv, full }); continue; }
    const w = unit(sub(p, a.v));
    const inside = between(a.u1, w) + between(w, a.u2) <= full + 0.02;
    if (inside) hold.push({ a, dv, full });
    else near.push({ a, dv, off: Math.min(between(w, a.u1), between(w, a.u2)) });
  }
  if (hold.length) {
    // the corner nearest the tap; at it, every angle that holds the tap (nested ones → the chooser, narrowest first)
    const best = hold.reduce((m, x) => (x.dv < m.dv ? x : m)), v = best.a.vn;
    const out = hold.filter((x) => x.a.vn === v).sort((x, y) => x.full - y.full);
    // check 3 (g9b #10, g9c B3): another corner whose opening holds the tap almost as near (a small turned triangle,
    // A and O almost touching) → the chooser, never a silent guess
    const other = hold.filter((x) => x.a.vn !== v && x.dv <= best.dv * 1.6 + 6).sort((x, y) => x.dv - y.dv);
    // an angle at the same corner whose wedge edge is within ~12 px of the tap (a thin angle next to a wide one)
    const edge = near.filter((x) => x.a.vn === v && x.off * x.dv < 12 && !out.some((o) => o.a === x.a));
    return [...out, ...edge, ...other].map((x) => ({ kind: 'ang', ang: x.a }));
  }
  const best = near.filter((x) => x.off < 0.5).sort((x, y) => (x.off * 30 + x.dv) - (y.off * 30 + y.dv))[0];
  return best ? [{ kind: 'ang', ang: best.a }] : [];
}

/** The sides under a tap. */
export function segsAt(L, p) {
  const c = [];
  for (const g of L.segs || []) {
    if (g.tap === false) continue;
    const { d } = distSeg(p, g.a, g.b);
    if (d <= R_SEG) c.push({ g, d, l: len(sub(g.b, g.a)) });
  }
  if (!c.length) return [];
  c.sort((x, y) => x.d - y.d || x.l - y.l);
  const close = c.filter((x) => x.d <= c[0].d + SEG_CLEAR).sort((x, y) => x.d - y.d || x.l - y.l);
  // a crossing (the diagonals cut each other at their middles): every whole segment through the tap first, then the
  // pieces — the tapped diagonal is never left out (final check g9 S1: "AO / AC / OD" had no BD)
  const inside = (x, y) => y !== x && y.l > x.l + 1 && distSeg(x.g.a, y.g.a, y.g.b).d < 1 && distSeg(x.g.b, y.g.a, y.g.b).d < 1;
  const wholes = close.filter((x) => !close.some((y) => inside(x, y)));
  if (wholes.some((x) => !close.slice(0, 3).includes(x))) return [...wholes, ...close.filter((x) => !wholes.includes(x))].slice(0, 6).map((x) => ({ kind: 'seg', seg: x.g }));
  return close.slice(0, 3).map((x) => ({ kind: 'seg', seg: x.g }));
}

/** The corner under a tap (the point itself or its letter). */
export function pointAt(L, p) {
  let best = null;
  for (const [name, q] of Object.entries(L.pts || {})) {
    const l = (L.labels || []).find((x) => x.p === name);
    const d = Math.min(len(sub(p, q)), l ? len(sub(p, [l.x, l.y])) : Infinity);
    if (d <= R_PT && (!best || d < best.d)) best = { name, d };
  }
  return best ? [{ kind: 'pt', name: best.name }] : [];
}

/** The parts under a tap in a tap mode ('seg' | 'ang' | 'pt'). */
export function partsAt(L, p, mode) {
  if (mode === 'ang') return anglesAt(L, p);
  if (mode === 'seg') return segsAt(L, p);
  if (mode === 'pt') return pointAt(L, p);
  return [];
}
