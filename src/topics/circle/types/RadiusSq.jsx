'use client';
/* "כמה ריבועי רדיוס?" (qtypes cir-4-1-c): chip of tab "תרגול נוסף" in chapter "4. שטח" (list ../more.jsx; link
   ?ch=4. שטח&sub=תרגול נוסף&type=cir-4-1-c). The circle in Sulaiman's own colours (CircleSVG, ../Topic.jsx) with a painted
   part and a square on the radius beside it, to the same scale. Frame: CircRun (./circ-ui.jsx). Logic: ./radius-sq.js */
import React from 'react';
import '@/styles/qt-cir-4-1-c.css';
import { CircRun, Head, Note, Solved } from './circ-ui';
import { makeDeck, TEXT, OPTS, head, why1, check2, solved2, check3, solved3 } from './radius-sq';

const R = 74, CX = 84, CY = 82, SX = 196;
function Pic({ r, k }) {
  const end = [[0, -1], [-1, 0], [0, 1]][k - 1];   // the painted part grows from the radius, against the clock
  return (
    <svg className="qcr-pic" viewBox="0 0 280 164" role="img" aria-label={`עיגול שרדיוסו ${r}, ולידו ריבוע שצלעו היא הרדיוס`}>
      {k === 4 ? <circle className="qcr-fill" cx={CX} cy={CY} r={R} />
        : <path className="qcr-fill" d={`M${CX} ${CY}H${CX + R}A${R} ${R} 0 ${k === 3 ? 1 : 0} 0 ${CX + end[0] * R} ${CY + end[1] * R}Z`} />}
      <circle className="qcr-ring" cx={CX} cy={CY} r={R} />
      <line className="qcr-r" x1={CX} y1={CY} x2={CX + R} y2={CY} />
      <circle className="qcr-dot" cx={CX} cy={CY} r="3.5" />
      <text x={CX + R / 2} y={CY + 17}>{r}</text>
      <rect className="qcr-sq" x={SX} y={CY - R / 2} width={R} height={R} />
      <text x={SX + R / 2} y={CY + R / 2 + 18}>{r}</text>
    </svg>
  );
}

export default function RadiusSq() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <><Head text={head(it)} /><Pic r={it.r} k={it.k} /></>,
        steps: [
          { kind: 'choice', label: TEXT.labels[0], ask: TEXT.ask, opts: OPTS, right: it.right, why: why1(it), wrong: () => why1(it) },
          { kind: 'num', label: TEXT.labels[1], rows: [{ name: TEXT.rows[0], unit: 'סמ"ר' }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} /> },
          { kind: 'num', label: TEXT.labels[2], rows: [{ name: TEXT.rows[1], unit: 'סמ"ר' }], check: (v) => check3(it, v), intro: <Note text={TEXT.note} />, solved: solved3(it).map((t, i) => <Solved key={i} text={t} />) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
