'use client';
/* "כמה סיבובים עושה הגלגל?" (qtypes cir-6-1-c): chip of tab "תרגול נוסף" in chapter "6. הכל יחד" (list ../more.jsx; link
   ?ch=6. הכל יחד&sub=תרגול נוסף&type=cir-6-1-c). Frame: CircRun (./circ-ui.jsx). Logic: ./wheel-turns.js */
import React from 'react';
import { CircRun, Pic, CM, Head, Note, Solved } from './circ-ui';
import { T314 } from './circ-kit';
import { makeDeck, TEXT, head, check1, check2, solved1, solved2 } from './wheel-turns';

export default function WheelTurns() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => {
        const L = TEXT.labels[it.kind], R = TEXT.rows[it.kind];
        return {
          title: TEXT.title,
          head: <><Head text={head(it)} /><Note text={T314} /><Pic showDiam dVal={it.d} /></>,
          steps: [
            { kind: 'num', label: L[0], rows: [{ name: R[0], unit: CM }], check: (v) => check1(it, v), solved: <Solved text={solved1(it)} /> },
            { kind: 'num', label: L[1], rows: [{ name: R[1], ...(it.kind === 'DIST' ? { unit: 'מטר' } : {}) }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} /> },
          ],
          lesson: TEXT.lesson,
        };
      }}
    />
  );
}
