'use client';
/* Fixes board #104: draws a figure laid out by figs.js (any rotation, slanted / vertical parallels,
   to scale). Same look as the explain drawings (kit.jsx): marked angles are an amber sector + bold arc,
   numbers in badges, the asked angle "?" in a dashed chip, the parallel chevrons on both parallels
   (turned with the lines). Named-points style: letters at the line ends and the crossing points. */
import React from 'react';
import { AngleMark, HL, SEL, PLAIN } from './kit';
import { FS } from './figs';

const COL = { hl: HL, sel: SEL };
const LINE = { a: '#0d9488', b: '#dc2626', par: '#0d9488', trans: '#dc2626' };
const chevrons = (dx) => `M${dx - 3.5},-5 L${dx + 2.5},0 L${dx - 3.5},5`;

export default function Fig({ lay, label }) {
  const { vb } = lay;
  // about 1.2 px per unit on wide screens, never taller than ~400 px; phones shrink it to the card
  const maxW = Math.round(Math.min(vb.w * 1.2, (400 * vb.w) / vb.h));
  return (
    <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} className={`ap-fig ap-fig-v ap-fig-${lay.kind}`} style={{ direction: 'ltr', maxWidth: maxW }} role="img" aria-label={label || 'שרטוט'}>
      {lay.marks.map((m, i) => <AngleMark key={'m' + i} cx={m.x} cy={m.y} r={m.r} start={m.s} end={m.e} col={COL[m.col] || HL} />)}
      {lay.lines.map((l, i) => <line key={'l' + i} x1={l.p[0]} y1={l.p[1]} x2={l.q[0]} y2={l.q[1]} stroke={LINE[l.role]} strokeWidth={2.75} strokeLinecap="round" />)}
      {lay.ticks.map((t, i) => (
        <path key={'t' + i} transform={`translate(${t.x} ${t.y}) rotate(${-t.a})`} d={`${chevrons(-4)} ${chevrons(4)}`} fill="none" stroke={LINE.par} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {lay.vertices.map((v, i) => <circle key={'v' + i} cx={v[0]} cy={v[1]} r={3.1} fill="#1e293b" />)}
      {lay.badges.map((b) => {
        const c = COL[b.col] || HL;
        return b.marked ? (
          <g key={'b' + b.n}>
            <circle cx={b.x} cy={b.y} r={10} fill={c.badge} stroke="#fff" strokeWidth={2} />
            <text x={b.x} y={b.y} textAnchor="middle" dominantBaseline="central" fontSize={FS.num} fontWeight="800" fill="#fff" stroke="none">{b.n}</text>
          </g>
        ) : (
          <text key={'b' + b.n} x={b.x} y={b.y} textAnchor="middle" dominantBaseline="central" fontSize={FS.num} fontWeight="700" fill={PLAIN}>{b.n}</text>
        );
      })}
      {lay.vals.map((v) => {
        const c = COL[v.col] || HL;
        return v.ask ? (
          <g key={'q' + v.i}>
            <rect x={v.x - v.w / 2} y={v.y - v.h / 2} width={v.w} height={v.h} rx={6} fill="#fff" stroke={c.arc} strokeWidth={1.6} strokeDasharray="3 2.4" />
            <text x={v.x} y={v.y + 0.5} textAnchor="middle" dominantBaseline="central" fontSize={FS.val} fontWeight="800" fill={c.text} stroke="none">?</text>
          </g>
        ) : (
          <text key={'q' + v.i} x={v.x} y={v.y + 0.5} textAnchor="middle" dominantBaseline="central" fontSize={FS.val} fontWeight="800" fill={c.text} style={{ direction: 'ltr', unicodeBidi: 'plaintext' }}>{v.text}</text>
        );
      })}
      {lay.letters.map((l, i) => (
        <text key={'L' + i} x={l.x} y={l.y + 0.5} textAnchor="middle" dominantBaseline="central" fontSize={FS.letter} fontWeight="700" fill="#334155" className="ap-pt">{l.t}</text>
      ))}
    </svg>
  );
}
