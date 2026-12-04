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

/** Where a number sits: inside its angle (further out when the angle is narrow), or beside its side (away from the
    drawing's middle). → { x, y, arc? } in the layout's pixels. */
function valuePlace(L, fig, v) {
  const P = L.pts;
  const un = (d) => { const l = Math.hypot(d[0], d[1]) || 1; return [d[0] / l, d[1] / l]; };
  if (v.kind === 'area') {                               // an area: the number (or "?") in the middle of its shape
    const ps = v.part.map((q) => P[q]);
    if (ps.some((x) => !x)) return null;
    return { x: ps.reduce((s, x) => s + x[0], 0) / ps.length, y: ps.reduce((s, x) => s + x[1], 0) / ps.length };
  }
  if (v.kind === 'ang') {
    const o = P[v.part.v], a = P[v.part.r[0]], b = P[v.part.r[1]];
    if (!o || !a || !b) return null;
    const u1 = un([a[0] - o[0], a[1] - o[1]]), u2 = un([b[0] - o[0], b[1] - o[1]]);
    const bis = un([u1[0] + u2[0], u1[1] + u2[1]]), half = Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1]))) / 2;
    const at = L.angles.find((x) => angKey(fig, x.part) === angKey(fig, v.part));
    const d = Math.min(64, Math.max((at ? at.r : 18) + 14, 13 / Math.max(Math.sin(half), 0.2)));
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
          const ls = longSide(m.part), o = ls ? ls.off : [0, 0];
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
          const m0 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          const cs = (m.n || 1) > 1 ? [[m0[0] - d[0] * 3.5, m0[1] - d[1] * 3.5], [m0[0] + d[0] * 3.5, m0[1] + d[1] * 3.5]] : [m0];
          return <g key={k} className={cls}><path d={cs.map(arrow).join('')} /></g>;
        }
        return null;
      })}
      {values.map((v, i) => {
        let at = valuePlace(L, fig, v);
        if (!at) return null;
        // a whole side with a point on it (AB over D): the number sits beside a thin line along the WHOLE side, so it
        // never reads as the length of the piece AD
        const ls = v.kind === 'seg' ? longSide(v.part) : null;
        if (ls) at = { x: (ls.a[0] + ls.b[0]) / 2 + ls.n[0] * 21, y: (ls.a[1] + ls.b[1]) / 2 + ls.n[1] * 21 };
        return (
          <g key={`v${i}`} className={`pv3-val${v.ask ? ' is-ask' : ''}`}>
            {ls && <path className="pv3-mk-dim" d={`M${r1(ls.a[0] + ls.off[0] - ls.n[0] * 3)} ${r1(ls.a[1] + ls.off[1] - ls.n[1] * 3)}l${r1(ls.n[0] * 6)} ${r1(ls.n[1] * 6)}M${r1(ls.a[0] + ls.off[0])} ${r1(ls.a[1] + ls.off[1])}L${r1(ls.b[0] + ls.off[0])} ${r1(ls.b[1] + ls.off[1])}M${r1(ls.b[0] + ls.off[0] - ls.n[0] * 3)} ${r1(ls.b[1] + ls.off[1] - ls.n[1] * 3)}l${r1(ls.n[0] * 6)} ${r1(ls.n[1] * 6)}`} />}
            {at.arc && <path className="pv3-val-arc" d={at.arc} />}
            <text x={r1(at.x)} y={r1(at.y)} dy=".36em" direction="ltr">{v.text}</text>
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
