'use client';
/* The graph of the batch lf-3 types: the topic's own Grid / LineSeg / DotPoint (./lf-kit.js), nothing redrawn.
     lines   [{ m, b, tone: 'a' | 'b', dash, draw }]   draw: a new value draws the line again (a short stroke animation)
     points  [{ x, y, tone: 'dot' | 'ask', guides, label }]   guides: dashed lines to both axes
   Colours are the topic's own (teal / amber / violet of its chapters). Styles: src/styles/qt-lf-graph.css (lfg-). */
import React from 'react';
import '@/styles/qt-lf-graph.css';
import { lfKit } from './lf-kit';

const LINE = { a: '#0d9488', b: '#8b5cf6' };
const DOT = { dot: '#134e4a', ask: '#d97706' };

export default function LineGraph({ lines = [], points = [], label }) {
  const K = lfKit.current;
  if (!K) return null;
  const { Grid, LineSeg, DotPoint, toSvg } = K;
  const [ox, oy] = toSvg(0, 0);
  return (
    <div className="svg-wrap lfg" role="img" aria-label={label}>
      <Grid>
        {lines.map((l) => (
          <g key={`${l.tone}-${l.draw || ''}`} className={l.draw ? 'lfg-draw' : undefined} strokeDasharray={l.dash ? '8 13' : undefined}>
            <LineSeg x1={0} y1={l.b} x2={1} y2={l.m + l.b} color={LINE[l.tone]} width={l.dash ? 3.5 : 3} />
          </g>
        ))}
        {points.filter((p) => p.guides).map((p) => {
          const [sx, sy] = toSvg(p.x, p.y);
          return <path key={`g${p.x},${p.y}`} d={`M${sx},${oy} L${sx},${sy} L${ox},${sy}`} fill="none" stroke={DOT.ask} strokeWidth={2} strokeDasharray="5 4" />;
        })}
        {points.map((p) => <DotPoint key={`${p.x},${p.y}`} x={p.x} y={p.y} r={p.tone === 'ask' ? 6.5 : 5.5} color={DOT[p.tone || 'dot']} label={p.label} />)}
      </Grid>
    </div>
  );
}
