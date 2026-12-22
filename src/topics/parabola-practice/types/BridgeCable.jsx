'use client';
/* "הכבל של הגשר" (qtypes pp-4-1-f): chip of tab "תרגול נוסף" in chapter "4. קודקוד מגרף" (list ../more.jsx PP_MORE).
   The shared graph step (@/components/graph), then two steps of number boxes. Frame: PPRun (./pp-ui.jsx). Logic: ./bridge-cable.js */
import React, { useRef } from 'react';
import { graphStep } from '@/components/graph/GraphStep';
import { PPRun } from './pp-ui';
import { Ask, Done, Q, Xy } from './graph-parts';
import { once, XY } from './graph-kit';
import { makeDeck, TEXT, step1, rows2, check2, solved2, ask3, check3, solved3 } from './bridge-cable';

export default function BridgeCable() {
  const seen = useRef({});
  return (
    <PPRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <Q t={TEXT.head} />,
        steps: [
          graphStep(step1(it)),
          { kind: 'num', label: TEXT.label2, intro: <Ask t={TEXT.ask2} />, rows: rows2, check: once(seen.current, `${it.key}-2`, (v) => check2(it, v), true), solved: <Done t={solved2(it)} /> },
          { kind: 'num', label: TEXT.label3, intro: <Xy t={ask3(it)} />, rows: XY, check: once(seen.current, `${it.key}-3`, (v) => check3(it, v)), solved: <Done t={solved3(it)} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
