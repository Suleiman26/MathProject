'use client';
/* "בונים זווית" (qtypes cir-2-1-d): chip of tab "תרגול נוסף" in chapter "2. רדיאנים" (list ../more.jsx, key rad; link
   ?ch=2. רדיאנים&sub=תרגול נוסף&type=cir-2-1-d). Frame: CircRun; step 1: TurnStep (./TurnStep.jsx), whose picture stays above step 2.
   Logic: ./build-angle.js */
import React from 'react';
import { CircRun, Ask, Solved, DEG } from './circ-ui';
import { turnStep } from './TurnStep';
import { makeDeck, TEXT, START, ask1, check1, again1, solved1, ask2, check2, solved2 } from './build-angle';

export default function BuildAngle() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        steps: [
          turnStep({ label: TEXT.labels[0], ask: ask1(it), base: it.base, start: START, target: it.t, check: (a) => check1(it, a), again: (a) => again1(it, a), solved: (a) => solved1(it, a) }),
          { kind: 'num', label: TEXT.labels[1], intro: <Ask text={ask2(it)} />, rows: [{ name: TEXT.row, unit: DEG }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
