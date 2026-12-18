'use client';
/* GeoFig: the geometry kit's static figure (qtypes geometry plan v2 §3, K0a; prefix gk-). One SVG, viewBox 288 wide,
   heights 200 / 240 / 288 only, drawn at ≥ 1:1 (CSS: width 288–400px, centred; on a 320px phone it bleeds into the
   card's padding so it never shrinks). Everything comes from geo-core layout(): lines (main 2.4, helper 1.6, dashed
   5 4 only for extensions / outside), marks (ticks, arcs, right squares, chevrons: accent 700, never green / red),
   the asked part (accent sector or stroke + a "?"), letters / values / expressions placed by the ONE placer.
   States per part id ('s:AB', 'a:BAC', a region or polygon id): plain · focus · selected · ok (✓) · bad (✕ + one
   shake) · dim. Never colour alone: ok / bad carry a badge. `pulse` (a changing number) = the 500ms right pulse.
   Props: fig, h (200 | 240 | 288), states {id: state}, label (aria-label, Hebrew), paper ('plain' | 'dots'),
   prop ({ src, w, at:[x,y] }: one small picture in a story drawing; never carries a measure), children (more SVG on top).
   Styles: src/styles/qt-geo-kit.css. */
import React, { useMemo } from 'react';
import '@/styles/qt-geo-kit.css';
import { layout, anchorOf, STAGE_W } from './geo-core';

const r1 = (n) => Math.round(n * 10) / 10;
const BADGE = { ok: 'M-3.6 0.2l2.4 2.4 4.8-5', bad: 'M-3 -3l6 6M3 -3l-6 6' };

/* a ✓ / ✕ badge sits on its part, moved just enough to never cover a letter or a number */
function clearSpot(L, at) {
  const free = (p) => p[0] > 10 && p[0] < L.W - 10 && p[1] > 10 && p[1] < L.H - 10
    && L.texts.every((t) => Math.abs(p[0] - t.x) > t.w / 2 + 10 || Math.abs(p[1] - t.y) > t.h / 2 + 10);
  for (const k of [0, 10, 16, 22, 30]) {
    for (let i = 0; i < (k ? 8 : 1); i++) {
      const p = [at[0] + k * Math.cos((i * Math.PI) / 4 + Math.PI / 2), at[1] + k * Math.sin((i * Math.PI) / 4 + Math.PI / 2)];
      if (free(p)) return p;
    }
  }
  return at;
}

export function stateOf(states, ...ids) {
  for (const id of ids) if (id && states[id]) return states[id];
  return '';
}

export default function GeoFig({ fig, h = 240, states = {}, label, paper, prop, pulse, children, className = '' }) {
  const H = [200, 240, 288].includes(h) ? h : 240;
  const L = useMemo(() => layout(fig, { W: STAGE_W, H }), [fig, H]);
  const polyOf = (lineId) => (fig.polys || []).find((p) => p.pts.some((q, i) => `s:${[q, p.pts[(i + 1) % p.pts.length]].sort().join('')}` === lineId));
  const st = (id, extra) => stateOf(states, id, extra);
  const cls = (s) => (s ? ` is-${s}` : '');
  const badges = Object.entries(states).filter(([, s]) => s === 'ok' || s === 'bad').map(([id, s]) => {
    const pg = L.polys.find((p) => p.id === id);
    const at = pg ? [pg.pts.reduce((x, p) => x + p[0], 0) / pg.pts.length, pg.pts.reduce((x, p) => x + p[1], 0) / pg.pts.length] : anchorOf(L, id);
    return at ? { id, s, at: clearSpot(L, at) } : null;
  }).filter(Boolean);

  return (
    <div className={`gk-stage${paper === 'dots' || fig.grid ? ' gk-stage--dots' : ''}${className ? ` ${className}` : ''}`} data-h={H}>
      <svg
        key={pulse} className={`gk-fig${pulse ? ' gk-pulse' : ''}`} viewBox={`0 0 ${STAGE_W} ${H}`} width={STAGE_W} height={H}
        role="img" aria-label={label} direction="ltr"
      >
        {L.gridDots.map((p, i) => <circle key={`g${i}`} className="gk-grid" cx={r1(p[0])} cy={r1(p[1])} r="1.3" />)}
        {L.polys.map((p) => <polygon key={`pf${p.id}`} className={`gk-fill${cls(st(p.id))}`} points={p.pts.map((q) => q.map(r1).join(',')).join(' ')} />)}
        {L.regions.map((g) => <polygon key={`rg${g.id}`} className={`gk-region${cls(st(g.id))}`} points={g.pts.map((q) => q.map(r1).join(',')).join(' ')} />)}
        {L.angles.filter((a) => a.spec.ask || st(a.id)).map((a) => (
          <path key={`sc${a.id}`} className={`gk-sector${a.spec.ask && !st(a.id) ? ' is-ask' : ''}${cls(st(a.id))}`} d={a.sector} />
        ))}
        {prop && <image className="gk-prop" href={prop.src} x={prop.at[0]} y={prop.at[1]} width={prop.w} height={prop.h || prop.w} preserveAspectRatio="xMidYMid meet" />}
        {/* halos under focused / selected parts */}
        {L.lines.filter((g) => st(g.id) === 'focus').map((g) => <line key={`hl${g.id}`} className="gk-halo" x1={r1(g.a[0])} y1={r1(g.a[1])} x2={r1(g.b[0])} y2={r1(g.b[1])} />)}
        {L.angles.filter((a) => st(a.id) === 'focus').map((a) => <path key={`ha${a.id}`} className="gk-halo" d={a.d} />)}
        {L.circles.map((c) => <path key={c.id} className={`gk-ln gk-ln--${c.kind}`} d={c.d} />)}
        {L.arcsC.map((c) => <path key={c.id} className={`gk-ln gk-ln--${c.kind}`} d={c.d} />)}
        {['ext', 'helper', 'main'].map((k) => L.lines.filter((g) => g.kind === k).map((g) => {
          const pg = k === 'main' ? polyOf(g.id) : null;
          const sides = (fig.sides || []).find((x) => `s:${[x.a, x.b].sort().join('')}` === g.id);
          return (
            <line
              key={g.id} className={`gk-ln gk-ln--${k}${sides && sides.ask && !st(g.id) ? ' is-ask' : ''}${cls(st(g.id, pg && pg.id))}`}
              x1={r1(g.a[0])} y1={r1(g.a[1])} x2={r1(g.b[0])} y2={r1(g.b[1])}
            />
          );
        }))}
        {L.angles.map((a) => a.arcD.map((d, i) => <path key={`ar${a.id}${i}`} className={`gk-mark gk-arc${cls(st(a.id))}`} d={d} />))}
        {L.marks.squares.map((q) => <path key={`sq${q.id}`} className={`gk-mark gk-square${cls(st(q.id))}`} d={q.d} />)}
        {L.marks.ticks.map((t, i) => <line key={`tk${i}`} className="gk-mark gk-tick" x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} />)}
        {L.marks.chevrons.map((c, i) => <path key={`cv${i}`} className="gk-mark gk-chev" d={c.d} />)}
        {L.dots.map((d) => <circle key={d.id} className={`gk-dot${cls(st(d.id))}`} cx={r1(d.c[0])} cy={r1(d.c[1])} r="2.6" />)}
        {L.texts.map((t, i) => (
          <text
            key={`t${i}`} className={`gk-t gk-t--${t.kind}${cls(st(t.for))}`} x={r1(t.x)} y={r1(t.y)}
            textAnchor="middle" dominantBaseline="central" data-w={r1(t.w)} data-h={r1(t.h)}
          >{t.text}</text>
        ))}
        {badges.map((b) => (
          <g key={`b${b.id}`} className={`gk-badge is-${b.s}`} transform={`translate(${r1(b.at[0])} ${r1(b.at[1])})`} aria-hidden="true">
            <circle r="8.5" /><path d={BADGE[b.s]} />
          </g>
        ))}
        {children}
      </svg>
    </div>
  );
}
