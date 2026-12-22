'use client';
/* "מסמנים מיתרים" (qtypes cir-1-1-e): chip of tab "תרגול נוסף" in chapter "1. היכרות" (list ../more.jsx; link
   ?ch=1. היכרות&sub=תרגול נוסף&type=cir-1-1-e). Frame: CircRun; both steps: PickLines (./PickLines.jsx). Logic: ./mark-chords.js */
import React from 'react';
import { CircRun } from './circ-ui';
import { pickLines } from './PickLines';
import { makeDeck, TEXT, C, R, fig, step1, step2 } from './mark-chords';

const draw = (it) => ({
  ...fig(it),
  under: <circle className="qcl-rim" cx={C[0]} cy={C[1]} r={R} />,
  over: (
    <g className="qcl-dots">
      {it.lines.flatMap((l) => l.dots.map((p, i) => <circle key={`${l.id}-${i}`} cx={p[0].toFixed(2)} cy={p[1].toFixed(2)} r="3" />))}
      <circle className="qcl-o" cx={C[0]} cy={C[1]} r="3.6" />
      <text className="qcl-name" stroke="none" x={it.O[0].toFixed(1)} y={(it.O[1] + 4.6).toFixed(1)}>O</text>
    </g>
  ),
});
export default function MarkChords() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => { const f = draw(it); return { title: TEXT.title, steps: [pickLines({ ...step1(it), fig: f }), pickLines({ ...step2(it), fig: f })], lesson: TEXT.lesson }; }}
    />
  );
}
