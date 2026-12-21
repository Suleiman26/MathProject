'use client';
/* "יותר מסיבוב אחד" (qtypes cir-2-1-g): chip of tab "תרגול נוסף" in chapter "2. רדיאנים" (list ../more.jsx, key rad;
   link ?ch=2. רדיאנים&sub=תרגול נוסף&type=cir-2-1-g). Frame: CircRun (./circ-ui.jsx). Logic: ./more-turns.js */
import React from 'react';
import { CircRun, DEG, NO_UNIT, Head, Ask, Solved } from './circ-ui';
import { makeDeck, TEXT, ROWS, head, check1, check2, checkDeg, solved1, solved2, solvedDeg } from './more-turns';

export default function MoreTurns() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <Head text={head(it)} />,
        steps: it.kind === 'TURN' ? [
          { kind: 'num', label: TEXT.turn[0], rows: [{ name: ROWS[0], unit: NO_UNIT }, { name: ROWS[1], unit: DEG }], check: (v) => check1(it, v), solved: <Solved text={solved1(it)} /> },
          { kind: 'num', label: TEXT.turn[1], rows: [{ name: ROWS[0] }], check: (v) => check2(it, v), intro: <Ask text="כתבו מספר עשרוני" />, solved: <Solved text={solved2(it)} /> },
        ] : [
          { kind: 'num', label: TEXT.deg[0], rows: [{ name: 'הזווית', unit: DEG }], check: (v) => checkDeg(it, v), solved: <Solved text={solvedDeg(it)} /> },
        ],
        lesson: TEXT.lesson[it.kind],
      })}
    />
  );
}
