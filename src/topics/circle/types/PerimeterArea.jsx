'use client';
/* "היקף או שטח?" (qtypes cir-4-1-f): chip of tab "תרגול נוסף" in chapter "4. שטח" (list ../more.jsx).
   Frame: CircRun (./circ-ui.jsx); step 1: the shared sorting step (src/components/sort); step 2: two π boxes.
   Logic: ./perimeter-area.js */
import React from 'react';
import { CircRun, PI, Ask, Solved } from './circ-ui';
import { sortStep } from '@/components/sort/SortStep';
import { makeDeck, spec, TEXT, ask2, rowNames, check, solved } from './perimeter-area';

export default function PerimeterArea() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        steps: [
          sortStep({ label: TEXT.labels[0], ask: TEXT.ask, ...spec(it) }),
          { kind: 'num', label: TEXT.labels[1], intro: <Ask text={ask2(it)} />, rows: rowNames(it).map((name) => ({ name, unit: PI })), check: (v) => check(it, v), solved: <Solved text={solved(it)} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
