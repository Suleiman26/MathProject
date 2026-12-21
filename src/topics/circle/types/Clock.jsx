'use client';
/* "המחוגים בשעון" (qtypes cir-2-1-a): chip of tab "תרגול נוסף" in chapter "2. רדיאנים" (list ../more.jsx, key rad; link
   ?ch=2. רדיאנים&sub=תרגול נוסף&type=cir-2-1-a). Frame: CircRun (./circ-ui.jsx). Logic: ./clock.js */
import React from 'react';
import { CircRun, DEG, Head, Solved } from './circ-ui';
import { makeDeck, TEXT, head, check, solved, lesson } from './clock';

const rows = [{ name: 'הזווית', unit: DEG }];
export default function Clock() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <Head text={head(it)} />,
        steps: [{ kind: 'num', label: TEXT.labels[0], rows, check: (v) => check(it, v), solved: <Solved text={solved(it)} /> }],
        lesson: lesson(it),
      })}
    />
  );
}
