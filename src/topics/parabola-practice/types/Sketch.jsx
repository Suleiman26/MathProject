/* A hand-like sketch of a parabola: two axes, the curve, a dot on the vertex; no grid and no numbers (qtypes pp-6-1-a).
   Props: { up, sx, sy } (./which-sketch.js shape). Decorative: its button carries the words. Styles: qt-pp-5.css */
import React from 'react';
import { shape } from './which-sketch';

export default function Sketch(s) {
  const g = shape(s);
  const f = (v) => Math.round(v * 100) / 100;
  return (
    <svg className="pp5-sk" viewBox="-2 -12 114 114" aria-hidden="true" focusable="false">
      <path className="pp5-ax" d="M2 50H100M96 46.5L100.5 50L96 53.5M50 98V3M46.5 7L50 2.5L53.5 7" />
      <text className="pp5-axt" x="106.5" y="53.5" textAnchor="middle">x</text>
      <text className="pp5-axt" x="50" y="-2.5" textAnchor="middle">y</text>
      <path className="pp5-cv" d={`M${f(g.vx - g.ex)} ${f(g.ey)}Q${g.vx} ${f(g.cy)} ${f(g.vx + g.ex)} ${f(g.ey)}`} />
      <circle className="pp5-dot" cx={g.vx} cy={g.vy} r="3.6" />
    </svg>
  );
}
