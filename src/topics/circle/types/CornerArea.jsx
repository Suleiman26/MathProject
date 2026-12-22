'use client';
/* "ריבוע ומעגל" (qtypes cir-6-1-b): chip of tab "תרגול נוסף" in chapter "6. הכל יחד" (list ../more.jsx; link
   ?ch=6. הכל יחד&sub=תרגול נוסף&type=cir-6-1-b). Text only: no picture. Frame: CircRun. Logic: ./corner-area.js */
import React from 'react';
import { CircRun, PI, Head, Ask, Solved } from './circ-ui';
import { T314 } from './circ-kit';
import { makeDeck, TEXT, head, check1, check2, check3, solved1, solved2, solved3 } from './corner-area';

const CM2 = 'סמ"ר';
export default function CornerArea() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => {
        const L = TEXT.labels[it.kind];
        return {
          title: TEXT.title,
          head: <Head text={head(it)} />,
          steps: [
            { kind: 'num', label: L[0], rows: [{ name: 'השטח', unit: CM2 }], check: (v) => check1(it, v), solved: <Solved text={solved1(it)} /> },
            { kind: 'num', label: L[1], rows: [{ name: 'השטח', unit: PI }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} /> },
            { kind: 'num', label: L[2], rows: [{ name: 'השטח', unit: CM2 }], check: (v) => check3(it, v), intro: <Ask text={T314} />, solved: <Solved text={solved3(it)} /> },
          ],
          lesson: TEXT.lesson,
        };
      }}
    />
  );
}
