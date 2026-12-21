'use client';
/* "מיתר ומרחק מהמרכז" (qtypes cir-6-1-a): chip of tab "תרגול נוסף" in chapter "6. הכל יחד" (list ../more.jsx; link
   ?ch=6. הכל יחד&sub=תרגול נוסף&type=cir-6-1-a). Text only: no picture. Frame: CircRun. Logic: ./chord-dist.js */
import React from 'react';
import { CircRun, PI, CM, Head, Ask, Solved } from './circ-ui';
import { makeDeck, TEXT, head, check1, check2, check3, solved1, solved2, solved3 } from './chord-dist';

export default function ChordDist() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <Head text={head(it)} />,
        steps: [
          { kind: 'num', label: TEXT.labels[0], rows: [{ name: TEXT.rows[0], unit: CM }], check: (v) => check1(it, v), intro: <Ask text={TEXT.why[0]} />, solved: <Solved text={solved1(it)} /> },
          { kind: 'num', label: TEXT.labels[1], rows: [{ name: TEXT.rows[1], unit: CM }], check: (v) => check2(it, v), intro: <Ask text={TEXT.why[1]} />, solved: <Solved text={solved2(it)} /> },
          { kind: 'num', label: TEXT.labels[2], rows: [{ name: TEXT.rows[2], unit: PI }, { name: TEXT.rows[3], unit: PI }], check: (v) => check3(it, v), solved: <Solved text={solved3(it)} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
