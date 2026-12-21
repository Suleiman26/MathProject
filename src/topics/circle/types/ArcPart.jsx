'use client';
/* "איזה חלק מהמעגל?" (qtypes cir-5-1-g): chip of tab "תרגול נוסף" in chapter "5. קשת" (list ../more.jsx; link
   ?ch=5. קשת&sub=תרגול נוסף&type=cir-5-1-g). Frame: CircRun (./circ-ui.jsx). Logic: ./arc-part.js */
import React from 'react';
import { CircRun, DEG, Head, Ask, Solved } from './circ-ui';
import { makeDeck, TEXT, head, check1, check2, solved1, solved2, lesson } from './arc-part';

export default function ArcPart() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <Head text={head(it)} />,
        steps: [
          { kind: 'num', label: TEXT.labels[0], rows: [{ name: TEXT.rows[0], frac: true }], check: (v) => check1(it, v), intro: <Ask text={TEXT.ask} />, solved: <Solved text={solved1(it)} /> },
          { kind: 'num', label: TEXT.labels[1], rows: [{ name: TEXT.rows[1], unit: DEG }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
