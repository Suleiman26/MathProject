'use client';
/* MiniFig: a geometry-kit figure as a small card drawing (96 × 64; qtypes batch B1): SortStep cards { art }, W1's quadrilaterals.
   The same `fig` as GeoFig, but only what can be read at this size: the lines and the marks (ticks, arcs, right squares,
   chevrons). No letters and no numbers: a fig with a value / expr is a mistake (miniErrors, ./geotap-testkit.mjs).
   say = what it shows, in words, goes on the card (`say`), so the drawing itself is hidden from screen readers.
   data-mp-keep: miniLayout centres it; mp-runtime must not slide it. */
import React, { useMemo } from 'react';
import '@/styles/qt-geo-tap.css';
import { miniLayout, MINI } from './mini-core';

const r1 = (n) => Math.round(n * 10) / 10;
export default function MiniFig({ fig }) {
  const L = useMemo(() => miniLayout(fig), [fig]);
  return (
    <svg className="gk-mf" viewBox={`0 0 ${MINI.W} ${MINI.H}`} width="96" height="64" data-mp-keep="" aria-hidden="true" focusable="false" direction="ltr">
      {L.polys.map((p) => <polygon key={p.id} points={p.pts.map((q) => q.map(r1).join(',')).join(' ')} />)}
      {L.lines.map((g) => <line key={g.id} className={`gk-mf-ln is-${g.kind}`} x1={r1(g.a[0])} y1={r1(g.a[1])} x2={r1(g.b[0])} y2={r1(g.b[1])} />)}
      {L.angles.flatMap((a) => a.arcD.map((d, i) => <path key={`${a.id}${i}`} className="gk-mf-mk" d={d} />))}
      {L.marks.squares.map((q) => <path key={q.id} className="gk-mf-mk" d={q.d} />)}
      {L.marks.ticks.map((t, i) => <line key={`t${i}`} className="gk-mf-mk" x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} />)}
      {L.marks.chevrons.map((c, i) => <path key={`c${i}`} className="gk-mf-mk" d={c.d} />)}
    </svg>
  );
}
