'use client';
/* "קודקוד בלי נוסחה" (qtypes pp-5-1-f): chip of tab "תרגול נוסף" in chapter "5. קודקוד ממשוואה" (list ../more.jsx PP_MORE).
   A shared graph step (@/components/graph), a number box, a second graph step. Frame: PPRun (./pp-ui.jsx). Logic: ./no-formula.js */
import React, { useRef } from 'react';
import { graphStep } from '@/components/graph/GraphStep';
import { PPRun } from './pp-ui';
import { Done, Eq, Q, Xy } from './graph-parts';
import { once } from './graph-kit';
import { makeDeck, TEXT, eq, step1, rows2, ask2, check2, solved2, step3 } from './no-formula';

export default function NoFormula() {
  const seen = useRef({});
  return (
    <PPRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <><Q t={TEXT.head} /><Eq t={eq(it)} /></>,
        steps: [
          graphStep(step1(it)),
          { kind: 'num', label: TEXT.label2, intro: <Xy t={ask2(it)} />, rows: rows2, check: once(seen.current, it.key, (v) => check2(it, v), true), solved: <Done t={solved2(it)} /> },
          graphStep(step3(it)),
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
