'use client';
/* "חמש נקודות, פרבולה אחת" (qtypes pp-2-1-f): chip of tab "תרגול נוסף" in chapter "2. הזזות של פרבולה", group "הזזה אנכית" (list ../more.jsx).
   A shared graph step with five points (@/components/graph), then a number box. Frame: PPRun (./pp-ui.jsx). Logic: ./five-points.js */
import React, { useRef } from 'react';
import { graphStep } from '@/components/graph/GraphStep';
import { PPRun } from './pp-ui';
import { Done, Eq, Xy } from './graph-parts';
import { once } from './graph-kit';
import { makeDeck, TEXT, eq, step1, rows2, ask2, check2, solved2 } from './five-points';

export default function FivePoints() {
  const seen = useRef({});
  return (
    <PPRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <Eq t={eq(it)} />,
        steps: [
          graphStep(step1(it)),
          { kind: 'num', label: TEXT.label2, intro: <Xy t={ask2(it)} />, rows: rows2, check: once(seen.current, it.key, (v) => check2(it, v), true), solved: <Done t={solved2(it)} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
