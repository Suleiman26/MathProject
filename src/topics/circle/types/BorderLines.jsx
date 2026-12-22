'use client';
/* "מה שייך להיקף?" (qtypes cir-5-1-e): chip of tab "תרגול נוסף" in chapter "5. קשת" (list ../more.jsx; link
   ?ch=5. קשת&sub=תרגול נוסף&type=cir-5-1-e). Frame: CircRun; both steps: PickLines (./PickLines.jsx). Logic: ./border-lines.js */
import React from 'react';
import { CircRun } from './circ-ui';
import { pickLines } from './PickLines';
import { makeDeck, TEXT, H, step } from './border-lines';

const draw = (s) => ({
  h: H, lines: s.lines, path: s.path,
  under: <path className="qcl-fill" d={s.path} />,
  over: s.o && <circle className="qcl-o" cx={s.o[0]} cy={s.o[1]} r="3.6" />,
});
export default function BorderLines() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => ({ title: TEXT.title, steps: [pickLines({ ...step(it, 0), fig: draw(it.a) }), pickLines({ ...step(it, 1), fig: draw(it.b) })], lesson: TEXT.lesson })}
    />
  );
}
