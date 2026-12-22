'use client';
/* The drawing of qtypes lf-5-1-e: separate segments on one grid of squares (no axes, no numbers), a letter beside each.
   The topic's own Grid / LineSeg (./LineGraph.jsx) draw full lines over 16 × 16 with axes: too tall for a phone with the
   cards under it, so this one is its own small svg in the same colours of grid and ground.
     segs [{ name, x1, y1, x2, y2, side: 'left' | 'right' }], grid { w, h }, label (for screen readers)
   The letter stands outside the segment, level with its left / right end, never on the line. Styles: src/styles/qt-sort-2.css */
import React from 'react';

const U = 30, PAD = 6;
const COLORS = ['#dc2626', '#2563eb', '#15803d', '#c2410c'];

export default function Segments({ segs, grid, label }) {
  const X = (x) => PAD + x * U, Y = (y) => PAD + (grid.h - y) * U;
  const W = grid.w * U + 2 * PAD, H = grid.h * U + 2 * PAD;
  const range = (n) => Array.from({ length: n + 1 }, (_, i) => i);
  return (
    <div className="qs2-graph">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
        <rect x={PAD} y={PAD} width={grid.w * U} height={grid.h * U} fill="#f0fdfa" />
        <g stroke="#c3d3dd" strokeWidth="1.2">
          {range(grid.w).map((x) => <line key={`v${x}`} x1={X(x)} y1={Y(0)} x2={X(x)} y2={Y(grid.h)} />)}
          {range(grid.h).map((y) => <line key={`h${y}`} x1={X(0)} y1={Y(y)} x2={X(grid.w)} y2={Y(y)} />)}
        </g>
        {segs.map((s, i) => {
          const left = s.side === 'left', ex = left ? s.x1 : s.x2, ey = left ? s.y1 : s.y2;
          return (
            <g key={s.name} fill={COLORS[i]}>
              <line x1={X(s.x1)} y1={Y(s.y1)} x2={X(s.x2)} y2={Y(s.y2)} stroke={COLORS[i]} strokeWidth="4.5" strokeLinecap="round" />
              <circle cx={X(s.x1)} cy={Y(s.y1)} r="5.5" stroke="#fff" strokeWidth="1.5" />
              <circle cx={X(s.x2)} cy={Y(s.y2)} r="5.5" stroke="#fff" strokeWidth="1.5" />
              <text x={X(ex) + (left ? -17 : 17)} y={Y(ey) + 8} textAnchor="middle" fontSize="23" fontWeight="800" stroke="#f0fdfa" strokeWidth="5" strokeLinejoin="round" paintOrder="stroke">{s.name}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
