'use client';
/* "איפה הקודקוד?" (qtypes pp-4-1-a): chip of tab "תרגול נוסף" in chapter "4. קודקוד מגרף" (list ../more.jsx PP_MORE).
   The shared graph step (@/components/graph), then two number boxes. Frame: PPRun (./pp-ui.jsx). Logic: ./hidden-vertex.js */
import React, { useRef } from 'react';
import { graphStep } from '@/components/graph/GraphStep';
import { PPRun } from './pp-ui';
import { Xy, Done } from './graph-parts';
import { once, XY } from './graph-kit';
import { makeDeck, TEXT, step1, check2, solved2 } from './hidden-vertex';

export default function HiddenVertex() {
  const seen = useRef({});
  return (
    <PPRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        steps: [
          graphStep(step1(it)),
          { kind: 'num', label: TEXT.label2, intro: <Xy t={TEXT.ask2} />, rows: XY, check: once(seen.current, it.key, (v) => check2(it, v)), solved: <Done t={solved2(it)} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
