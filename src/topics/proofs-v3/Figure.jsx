'use client';
/* Proofs v3: the drawing. Reuses the old build's tested layout engine (src/topics/proofs/figure-core.js: scaling,
   letters placed off every line, tick / arc / square geometry, hit shapes, "what is near this tap").
   Shows: the triangles (tinted once a congruence is written), the marks (given from the start, each proven line
   when it is written; equal parts share their number of ticks / arcs), the active line's parts (focus), and in
   לבד the tappable parts (segments, angles, or corner points), and (calculation questions) the numbers: "50°" inside its
   angle with one arc, "6" beside its side, "?" on the part asked (`values`, from model/calc.js valuesOfCalc). */
import React, { useMemo, useRef } from 'react';
import { layout, markGeom } from '../proofs/figure-core.js';
import { segKey, angKey, triKey } from '../proofs/core.js';
import { marksFor } from './model/problem.js';
import { partsAt } from './model/hit.js';

const r1 = (n) => Math.round(n * 10) / 10;
const pts = (list) => list.map((p) => `${r1(p[0])},${r1(p[1])}`).join(' ');
export const W = 320, H = 200;

/** A part's id on a figure: 's:AB', 'a:<angle key>', 't:ABC', 'p:A'. */
export function idOf(fig, kind, part) {
  if (kind === 'seg') return `s:${segKey(part)}`;
  if (kind === 'ang') return `a:${angKey(fig, part)}`;
  if (kind === 'tri') return `t:${triKey(part)}`;
  return `p:${part}`;
}
/** The drawing marks of a list of claims (a question's drawing). */
export const marksOfClaims = (fig, claims) => marksFor({ fig, facts: claims, rows: [] }, []);

/** Does the polygon `outer` (corner names) hold every corner of `inner` (on its sides or inside) — or the point `pt`? Layout pixels. */
function holds(L, outer, inner, pt = null) {
  const O = outer.map((q) => L.pts[q]);
  if (O.some((x) => !x) || outer.length < 3) return false;
  const inPoly = (p) => {
    let s = 0;
    for (let i = 0; i < O.length; i++) { const a = O[i], b = O[(i + 1) % O.length], c = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); if (Math.abs(c) < 1e-6 * (1 + Math.hypot(b[0] - a[0], b[1] - a[1]) ** 2)) continue; if (s && Math.sign(c) !== s) return false; s = Math.sign(c); }
    return true;
  };
  if (pt) return inPoly(pt);
  return inner.length >= 3 && inner.every((q) => L.pts[q] && inPoly(L.pts[q])) && [...inner].sort().join('') !== [...outer].sort().join('');
}
/** Where a number sits: inside its angle (further out when the angle is narrow), or beside its side (away from the
    drawing's middle). → { x, y, arc? } in the layout's pixels. */
function valuePlace(L, fig, v) {
  const P = L.pts;
  const un = (d) => { const l = Math.hypot(d[0], d[1]) || 1; return [d[0] / l, d[1] / l]; };
  if (v.kind === 'area') {                               // an area: the number (or "?") in the middle of its shape
    const ps = v.part.map((q) => P[q]);
    if (ps.some((x) => !x)) return null;
    const c = [ps.reduce((s, x) => s + x[0], 0) / ps.length, ps.reduce((s, x) => s + x[1], 0) / ps.length];
    // a shape too small for "S = 5" (its inner circle narrower than the text): the number outside, with a short
    // leader from the middle (check 3 g9c P6)
    let A2 = 0, per = 0;
    for (let i = 0; i < ps.length; i++) { const a = ps[i], b = ps[(i + 1) % ps.length]; A2 += a[0] * b[1] - b[0] * a[1]; per += Math.hypot(b[0] - a[0], b[1] - a[1]); }
    const inR = per ? Math.abs(A2) / per : 0, half = String(v.text || '').length * 3.6;
    if (inR >= Math.max(11, half * 0.8)) return { x: c[0], y: c[1] };
    const names = Object.keys(P), g = names.reduce((s, n) => [s[0] + P[n][0] / names.length, s[1] + P[n][1] / names.length], [0, 0]);
    let d = un([c[0] - g[0], c[1] - g[1]]);
    if (!Number.isFinite(d[0]) || Math.hypot(c[0] - g[0], c[1] - g[1]) < 1) d = [0, -1];
    const far = inR + 16 + half * Math.abs(d[0]);
    return { x: c[0] + d[0] * far, y: c[1] + d[1] * far, leader: [c[0], c[1], c[0] + d[0] * (far - 9 - half * Math.abs(d[0])), c[1] + d[1] * (far - 9)] };
  }
  if (v.kind === 'ang') {
    const o = P[v.part.v], a = P[v.part.r[0]], b = P[v.part.r[1]];
    if (!o || !a || !b) return null;
    const u1 = un([a[0] - o[0], a[1] - o[1]]), u2 = un([b[0] - o[0], b[1] - o[1]]);
    const bis = un([u1[0] + u2[0], u1[1] + u2[1]]), half = Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1]))) / 2;
    const at = L.angles.find((x) => angKey(fig, x.part) === angKey(fig, v.part));
    // a narrow angle's number stays near its corner (check 3 g9d #19: "25°" read like an angle at the next point)
    const d = Math.min(46, Math.max((at ? at.r : 18) + 14, 13 / Math.max(Math.sin(half), 0.2)));
    return { x: o[0] + bis[0] * d, y: o[1] + bis[1] * d, arc: markGeom(L, v.part, { arcs: 1 }).arcs[0] };
  }
  const a = P[v.part[0]], b = P[v.part[1]];
  if (!a || !b) return null;
  const names = Object.keys(P), c = names.reduce((s, n) => [s[0] + P[n][0] / names.length, s[1] + P[n][1] / names.length], [0, 0]);
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let n = un([-(b[1] - a[1]), b[0] - a[0]]);
  if ((m[0] - c[0]) * n[0] + (m[1] - c[1]) * n[1] < 0) n = [-n[0], -n[1]];
  return { x: m[0] + n[0] * 13, y: m[1] + n[1] * 13 };
}

export default function Figure({ fig, marks = [], focus = [], tap = null, selected = [], onTap, label = 'ציור', compact = false, nameOf = null, values = [] }) {
  const said = (id, fallback) => (nameOf && nameOf(id)) || fallback;
  const L = useMemo(() => layout(fig, W, H), [fig]);
  const svgRef = useRef(null);
  const angleOf = (part) => L.angles.find((a) => angKey(fig, a.part) === angKey(fig, part));

  const focusIds = new Set(focus.map((f) => idOf(fig, f.kind, f.part)));
  const sel = new Set(selected);

  // the tints: a congruence's two triangles (first warm, second cool)
  const tints = marks.filter((m) => m.type === 'tri').map((m, i) => ({ pts: [...m.part].map((q) => L.pts[q]), cls: i % 2 ? 'pv3-tint2' : 'pv3-tint1', key: `t${triKey(m.part)}` }));

  function svgPoint(e) {
    const el = svgRef.current;
    if (!el || !e || !(e.clientX || e.clientY) || !el.getScreenCTM) return null;
    try { const m = el.getScreenCTM(), p = el.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(m.inverse()); return [q.x, q.y]; } catch { return null; }
  }
  // one forgiving hit test for the whole drawing (model/hit.js): the nearest part under the finger; several → "איזו?"
  const idOfHit = (h) => (h.kind === 'seg' ? `s:${segKey(h.seg.n)}` : h.kind === 'ang' ? `a:${angKey(fig, h.ang.part)}` : `p:${h.name}`);
  function hitAt(e) {
    if (!onTap || !tap) return;
    const p = svgPoint(e);
    if (!p) return;
    const ids = [...new Set(partsAt(L, p, tap).map(idOfHit))];
    if (ids.length) onTap(ids[0], ids);
  }
  const key = (id, kind) => (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap && onTap(id, [id], kind); } };

  const segHalo = (g, cls) => <line key={`${cls}${g.id}`} className={cls} x1={r1(g.a[0])} y1={r1(g.a[1])} x2={r1(g.b[0])} y2={r1(g.b[1])} />;
  const wedge = (a, cls, k) => { const h = L.hits.find((x) => x.kind === 'ang' && x.id === a.id); return h ? <path key={k} className={cls} d={h.d} /> : null; };
  // a side with points on it (AB over D): its equal-ticks go on a thin line beside the whole side, so "AB = AC" never
  // reads as a mark on the piece AD
  const centre = (() => { const ns = Object.keys(L.pts); return ns.reduce((c, n) => [c[0] + L.pts[n][0] / ns.length, c[1] + L.pts[n][1] / ns.length], [0, 0]); })();
  function longSide(part) {
    const a = L.pts[part[0]], b = L.pts[part[1]];
    if (!a || !b) return null;
    const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1;
    const inner = Object.entries(L.pts).some(([q, c]) => q !== part[0] && q !== part[1]
      && Math.abs((c[0] - a[0]) * d[1] - (c[1] - a[1]) * d[0]) / l < 0.8 && ((c[0] - a[0]) * d[0] + (c[1] - a[1]) * d[1]) / l > 4 && ((c[0] - a[0]) * d[0] + (c[1] - a[1]) * d[1]) / l < l - 4);
    if (!inner) return null;
    let n = [-d[1] / l, d[0] / l];
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if ((m[0] - centre[0]) * n[0] + (m[1] - centre[1]) * n[1] < 0) n = [-n[0], -n[1]];
    return { off: [n[0] * 9, n[1] * 9], a, b, n };
  }

  // a number on a whole side (AB over its midpoint M): beside the side, at the place along it farthest from every letter
  // and point — never on M's letter (fix-list 18 / 45)
  function clearOfLetters(ls) {
    const spots = [0.5, 0.36, 0.64, 0.26, 0.74].flatMap((t) => [21, 28].map((k) => ({ x: ls.a[0] + (ls.b[0] - ls.a[0]) * t + ls.n[0] * k, y: ls.a[1] + (ls.b[1] - ls.a[1]) * t + ls.n[1] * k })));
    const obst = [...L.labels.map((l) => [l.x, l.y]), ...Object.values(L.pts)];
    const room = (s) => Math.min(...obst.map((q) => Math.hypot(q[0] - s.x, q[1] - s.y)));
    return spots.find((s) => room(s) >= 16) || spots.reduce((m, s) => (room(s) > room(m) ? s : m));
  }
  // a free spot for a label of half-width hw outside the polygon `part`: away from every letter, point, side and the other
  // numbers (their own places), as near the polygon as that allows
  function freeSpot(part, hw, others) {
    const obst = [...L.labels.map((l) => [l.x, l.y]), ...Object.values(L.pts)];
    for (const g of L.segs) { const n = Math.ceil(Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1]) / 4); for (let k = 0; k <= n; k++) obst.push([g.a[0] + (g.b[0] - g.a[0]) * k / n, g.a[1] + (g.b[1] - g.a[1]) * k / n]); }
    for (const w of others) {
      let q = valuePlace(L, fig, w);
      const ls = w.kind === 'seg' ? longSide(w.part) : null;
      if (ls) q = clearOfLetters(ls);
      if (q) { const h = String(w.text || '').length * 3.7; for (let dx = -h; dx <= h; dx += 4) obst.push([q.x + dx, q.y]); }
    }
    const P = part.map((q) => L.pts[q]), c = [P.reduce((a, x) => a + x[0] / P.length, 0), P.reduce((a, x) => a + x[1] / P.length, 0)];
    const room = (x, y) => Math.min(...obst.map((o) => Math.hypot(Math.max(0, Math.abs(o[0] - x) - hw), Math.max(0, Math.abs(o[1] - y) - 7))));
    let best = null;
    for (let x = hw + 6; x <= W - hw - 6; x += 6) for (let y = 12; y <= H - 10; y += 6) {
      if (holds(L, part, null, [x, y])) continue;
      const r = room(x, y);
      const score = Math.min(r, 16) * 10 - Math.hypot(x - c[0], y - c[1]) * 0.15;
      if (!best || score > best.score) best = { x, y, score };
    }
    return best ? { x: best.x, y: best.y } : { x: c[0], y: c[1] };
  }

  // equal-ticks whose middle is a crossing (two diagonals that cut each other there, "KL = CM"): moved a fifth of the
  // side along it, so two tick groups never meet in an asterisk (check 3 g9d #18)
  function tickShift(part) {
    const a = L.pts[part[0]], b = L.pts[part[1]];
    if (!a || !b) return [0, 0];
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const crossAt = (g) => {
      const p = g.a, q = g.b, r = [b[0] - a[0], b[1] - a[1]], s = [q[0] - p[0], q[1] - p[1]], den = r[0] * s[1] - r[1] * s[0];
      if (Math.abs(den) < 1e-9) return null;
      const t = ((p[0] - a[0]) * s[1] - (p[1] - a[1]) * s[0]) / den, u = ((p[0] - a[0]) * r[1] - (p[1] - a[1]) * r[0]) / den;
      return t > 0.02 && t < 0.98 && u > 0.02 && u < 0.98 ? [a[0] + r[0] * t, a[1] + r[1] * t] : null;
    };
    const hit = L.segs.some((g) => { const c = crossAt(g); return c && Math.hypot(c[0] - m[0], c[1] - m[1]) < 9; });
    return hit ? [(b[0] - a[0]) / len * len * 0.2, (b[1] - a[1]) / len * len * 0.2] : [0, 0];
  }

  return (
    <svg ref={svgRef} className={`pv3-fig${tap ? ' is-tap' : ''}${compact ? ' is-compact' : ''}`} viewBox={`0 0 ${W} ${H}`} role={tap ? 'group' : 'img'} aria-label={label} focusable="false">
      {tints.map((t) => <polygon key={t.key} className={`pv3-tint ${t.cls}`} points={pts(t.pts)} />)}
      {L.tris.filter((t) => focusIds.has(`t:${triKey(t.n)}`) || sel.has(`t:${triKey(t.n)}`)).map((t) => <polygon key={`f${t.id}`} className="pv3-focus-tri" points={pts(t.pts)} />)}
      {L.segs.map((g) => {
        const id = `s:${segKey(g.n)}`;
        return <line key={g.id} className={`pv3-sg${focusIds.has(id) ? ' is-focus' : ''}${sel.has(id) ? ' is-sel' : ''}`} x1={r1(g.a[0])} y1={r1(g.a[1])} x2={r1(g.b[0])} y2={r1(g.b[1])} />;
      })}
      {L.segs.filter((g) => focusIds.has(`s:${segKey(g.n)}`)).map((g) => segHalo(g, 'pv3-halo'))}
      {L.angles.filter((a) => focusIds.has(`a:${angKey(fig, a.part)}`)).map((a) => wedge(a, 'pv3-halo-ang', `h${a.id}`))}
      {L.angles.filter((a) => sel.has(`a:${angKey(fig, a.part)}`)).map((a) => wedge(a, 'pv3-sel-ang', `s${a.id}`))}
      {tap === 'ang' && L.angles.filter((a) => !sel.has(`a:${angKey(fig, a.part)}`)).map((a) => <path key={`q${a.id}`} className="pv3-arc-quiet" d={a.d} />)}
      {marks.map((m) => {
        const k = `${m.type}:${m.type === 'seg' || m.type === 'par' ? segKey(m.part) : m.type === 'tri' ? triKey(m.part) : angKey(fig, m.part)}`;
        const cls = `pv3-mk${m.from === 'given' ? ' is-given' : ''}`;
        if (m.type === 'seg') {
          const ls = longSide(m.part), sh = ls ? [0, 0] : tickShift(m.part), o = ls ? ls.off : sh;
          return (
            <g key={k} className={cls}>
              {ls && <path className="pv3-mk-dim" d={`M${r1(ls.a[0] + o[0] - ls.n[0] * 3)} ${r1(ls.a[1] + o[1] - ls.n[1] * 3)}l${r1(ls.n[0] * 6)} ${r1(ls.n[1] * 6)}M${r1(ls.a[0] + o[0])} ${r1(ls.a[1] + o[1])}L${r1(ls.b[0] + o[0])} ${r1(ls.b[1] + o[1])}M${r1(ls.b[0] + o[0] - ls.n[0] * 3)} ${r1(ls.b[1] + o[1] - ls.n[1] * 3)}l${r1(ls.n[0] * 6)} ${r1(ls.n[1] * 6)}`} />}
              {markGeom(L, m.part, { ticks: m.n }).lines.map((q, i) => <line key={i} x1={r1(q[0] + o[0])} y1={r1(q[1] + o[1])} x2={r1(q[2] + o[0])} y2={r1(q[3] + o[1])} />)}
            </g>
          );
        }
        if (m.type === 'ang') { const a = angleOf(m.part); return <g key={k} className={cls}>{markGeom(L, m.part, { arcs: m.n }).arcs.map((d, i) => <path key={i} d={d} />)}{a && m.n === 1 ? null : null}</g>; }
        if (m.type === 'right') { const g = markGeom(L, m.part, { right: true }); return g.square ? <g key={k} className={cls}><path d={g.square} /></g> : null; }
        if (m.type === 'par') {
          const a = L.pts[m.part[0]], b = L.pts[m.part[1]];
          if (!a || !b) return null;
          let d = [b[0] - a[0], b[1] - a[1]]; const l = Math.hypot(d[0], d[1]) || 1; d = [d[0] / l, d[1] / l];
          if (d[0] < -1e-6 || (Math.abs(d[0]) < 1e-6 && d[1] < 0)) d = [-d[0], -d[1]];     // both arrows point the same way
          const n = [-d[1], d[0]], s = 5;
          // one arrow for the first parallel pair, two (">>") for the second
          const arrow = (c) => { const tip = [c[0] + d[0] * s, c[1] + d[1] * s]; return `M${r1(c[0] - d[0] * s + n[0] * s)} ${r1(c[1] - d[1] * s + n[1] * s)}L${r1(tip[0])} ${r1(tip[1])}L${r1(c[0] - d[0] * s - n[0] * s)} ${r1(c[1] - d[1] * s - n[1] * s)}`; };
          // the arrows leave the side's middle when a point sits there (E, the midpoint where ED and EC start) or the
          // side carries equal-ticks: at a third of the side instead (check 3 g9c P4, g9d #17)
          let m0 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          const busy = Object.entries(L.pts).some(([q, c]) => q !== m.part[0] && q !== m.part[1] && Math.hypot(c[0] - m0[0], c[1] - m0[1]) < 12)
            || marks.some((x) => x.type === 'seg' && Object.values(L.pts).length && (() => { const p = L.pts[x.part[0]], q = L.pts[x.part[1]]; return p && q && Math.hypot((p[0] + q[0]) / 2 - m0[0], (p[1] + q[1]) / 2 - m0[1]) < 12; })());
          if (busy) m0 = [a[0] + (b[0] - a[0]) * 0.32, a[1] + (b[1] - a[1]) * 0.32];
          const na = Math.min(3, m.n || 1), cs = [...Array(na)].map((_, i) => { const o = (i - (na - 1) / 2) * 7; return [m0[0] + d[0] * o, m0[1] + d[1] * o]; });
          return <g key={k} className={cls}><path d={cs.map(arrow).join('')} /></g>;
        }
        return null;
      })}
      {values.map((v, i) => {
        let at = valuePlace(L, fig, v);
        if (!at) return null;
        // an area that holds another area of the question (S△ABC = 150 around the "?" of △BCD): its middle is inside the
        // smaller shape, so its number goes outside the shape, with the shape's name, in the clearest free spot near it
        // (final check g9 S4)
        const big = v.kind === 'area' && values.some((w) => w !== v && w.kind === 'area' && holds(L, v.part, w.part));
        const shown = big ? `S△${v.part.join('')} = ${String(v.text).replace(/^S = /, '')}` : v.text;
        if (big) at = freeSpot(v.part, shown.length * 3.7, values.filter((w) => w !== v));
        // a whole side with a point on it (AB over D): the number sits beside a thin line along the WHOLE side, so it
        // never reads as the length of the piece AD
        const ls = v.kind === 'seg' ? longSide(v.part) : null;
        if (ls) at = clearOfLetters(ls);
        return (
          <g key={`v${i}`} className={`pv3-val${v.ask ? ' is-ask' : ''}`}>
            {ls && <path className="pv3-mk-dim" d={`M${r1(ls.a[0] + ls.off[0] - ls.n[0] * 3)} ${r1(ls.a[1] + ls.off[1] - ls.n[1] * 3)}l${r1(ls.n[0] * 6)} ${r1(ls.n[1] * 6)}M${r1(ls.a[0] + ls.off[0])} ${r1(ls.a[1] + ls.off[1])}L${r1(ls.b[0] + ls.off[0])} ${r1(ls.b[1] + ls.off[1])}M${r1(ls.b[0] + ls.off[0] - ls.n[0] * 3)} ${r1(ls.b[1] + ls.off[1] - ls.n[1] * 3)}l${r1(ls.n[0] * 6)} ${r1(ls.n[1] * 6)}`} />}
            {at.arc && <path className="pv3-val-arc" d={at.arc} />}
            {at.leader && <line className="pv3-mk-dim" x1={r1(at.leader[0])} y1={r1(at.leader[1])} x2={r1(at.leader[2])} y2={r1(at.leader[3])} />}
            <text x={r1(at.x)} y={r1(at.y)} dy=".36em" direction="ltr">{shown}</text>
          </g>
        );
      })}
      {L.labels.map((l) => <text key={l.p} className={`pv3-lb${sel.has(`p:${l.p}`) ? ' is-sel' : ''}`} x={r1(l.x)} y={r1(l.y)} dy=".36em">{l.p}</text>)}
      {tap === 'pt' && Object.entries(L.pts).map(([n, p]) => (
        <circle key={`d${n}`} className={`pv3-dot${sel.has(`p:${n}`) ? ' is-sel' : ''}`} cx={r1(p[0])} cy={r1(p[1])} r="4.2" />
      ))}
      {/* hit shapes: a wide line per segment, a wedge per angle, a disc per corner (and its letter) */}
      {/* the parts as buttons for the keyboard and screen readers; a pointer tap goes to the overlay below them */}
      {tap === 'seg' && L.hits.filter((h) => h.kind === 'seg').map((h) => {
        const g = L.segs.find((x) => x.id === h.id), id = `s:${segKey(g.n)}`;
        return <line key={h.id} className="pv3-hit" x1={h.x1} y1={h.y1} x2={h.x2} y2={h.y2} strokeWidth={h.w} role="button" tabIndex={0} aria-label={`הצלע ${said(id, g.n.join(''))}`} aria-pressed={sel.has(id)} onKeyDown={key(id, 'seg')} />;
      })}
      {tap === 'ang' && L.angles.map((a) => {
        const h = L.hits.find((x) => x.kind === 'ang' && x.id === a.id), id = `a:${angKey(fig, a.part)}`;
        return h ? <path key={`h${a.id}`} className="pv3-hit" d={h.d} role="button" tabIndex={0} aria-label={`הזווית ${said(id, `${a.part.r[0]}${a.part.v}${a.part.r[1]}`)}`} aria-pressed={sel.has(id)} onKeyDown={key(id, 'ang')} /> : null;
      })}
      {tap === 'pt' && L.labels.map((l) => {
        const p = L.pts[l.p], id = `p:${l.p}`, mx = (p[0] + l.x) / 2, my = (p[1] + l.y) / 2;
        return <circle key={`h${l.p}`} className="pv3-hit" cx={r1(mx)} cy={r1(my)} r="19" role="button" tabIndex={0} aria-label={`הקודקוד ${l.p}`} aria-pressed={sel.has(id)} onKeyDown={key(id, 'pt')} />;
      })}
      {tap && <rect className="pv3-hit-all" x={-30} y={-30} width={W + 60} height={H + 60} aria-hidden="true" onClick={hitAt} />}
    </svg>
  );
}
