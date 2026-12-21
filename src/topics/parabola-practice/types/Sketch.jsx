/* A hand-like sketch of a parabola: two axes, the curve, a dot on the vertex; no grid and no numbers (qtypes pp-6-1-a).
   Props: { up, sx, sy } (./which-sketch.js shape). Decorative: its button carries the words. Styles: qt-pp-5.css */
import React from 'react';
import { shape } from './which-sketch';

export default function Sketch(s) {
  const g = shape(s);
  const f = (v) => Math.round(v * 100) / 100;
  return (
    <svg className="pp5-sk" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path className="pp5-ax" d="M4 50H95M91 46.5L95.5 50L91 53.5M50 96V5M46.5 9L50 4.5L53.5 9" />
      <text className="pp5-axt" x="93" y="62">x</text>
      <text className="pp5-axt" x="41" y="11">y</text>
      <path className="pp5-cv" d={`M${f(g.vx - g.ex)} ${f(g.ey)}Q${g.vx} ${f(g.cy)} ${f(g.vx + g.ex)} ${f(g.ey)}`} />
      <circle className="pp5-dot" cx={g.vx} cy={g.vy} r="3.6" />
    </svg>
  );
}
