'use client';
/* "מסגרת עם קשת" (qtypes cir-5-1-b): chip of tab "תרגול נוסף" in chapter "5. קשת" (list ../more.jsx; link
   ?ch=5. קשת&sub=תרגול נוסף&type=cir-5-1-b). Text only: no picture. Frame: CircRun. Logic: ./arch-frame.js */
import React from 'react';
import { CircRun, PI, CM, Head, Ask, Solved } from './circ-ui';
import { T314 } from './circ-kit';
import { makeDeck, TEXT, head, check1, check2, check3, solved1, solved2, solved3 } from './arch-frame';

export default function ArchFrame() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => {
        const L = TEXT.labels[it.kind];
        return {
          title: TEXT.title,
          head: <Head text={head(it)} />,
          steps: [
            { kind: 'num', label: L[0], rows: [{ name: 'הסכום', unit: CM }], check: (v) => check1(it, v), solved: <Solved text={solved1(it)} /> },
            { kind: 'num', label: L[1], rows: [{ name: 'האורך', unit: PI }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} /> },
            { kind: 'num', label: L[2], rows: [{ name: 'ההיקף', unit: CM }], check: (v) => check3(it, v), intro: <Ask text={T314} />, solved: <Solved text={solved3(it)} /> },
          ],
          lesson: TEXT.lesson,
        };
      }}
    />
  );
}
