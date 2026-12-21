'use client';
/* "הרדיוס גדל ב-1" (qtypes cir-3-1-b): chip of tab "תרגול נוסף" in chapter "3. היקף" (list ../more.jsx; link
   ?ch=3. היקף&sub=תרגול נוסף&type=cir-3-1-b). Frame: CircRun (./circ-ui.jsx). Logic: ./grow-r.js */
import React from 'react';
import { CircRun, PI, Head, Ask, Solved } from './circ-ui';
import { makeDeck, TEXT, ROWS, WHY, head, askRow, check, solved, ask3, opts3, right3, wrong3 } from './grow-r';

const rows = ROWS.map((name) => ({ name, unit: PI }));
export default function GrowR() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <Head text={head(it)} />,
        steps: [
          ...[0, 1].map((n) => ({ kind: 'num', label: TEXT.labels[n], rows, check: (v) => check(it, n, v), intro: <Ask text={askRow(it, n)} />, solved: <Solved text={solved(it, n)} /> })),
          { kind: 'choice', label: TEXT.labels[2], ask: ask3(it), opts: opts3(it), right: right3(it), why: WHY, wrong: (said) => wrong3(it, said) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
