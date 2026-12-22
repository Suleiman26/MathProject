'use client';
/* "טבלה ואז ציור" (qtypes pp-6-1-b): chip of tab "תרגול נוסף" in chapter "6. שרטוט חופשי" (list ../more.jsx PP_MORE).
   Number boxes, then two shared graph steps (@/components/graph); the finished table stands right above the grid it is copied to.
   Frame: PPRun (./pp-ui.jsx). Logic: ./table-draw.js */
import React, { useRef } from 'react';
import { graphStep } from '@/components/graph/GraphStep';
import { PPRun, ValTable } from './pp-ui';
import { Ask, Done, Eq } from './graph-parts';
import { once } from './graph-kit';
import { makeDeck, TEXT, eq, rows1, check1, solved1, step2, step3 } from './table-draw';

export default function TableDraw() {
  const seen = useRef({});
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppt"
      view={(it) => ({
        title: TEXT.title,
        head: <Eq t={eq(it)} />,
        steps: [
          { kind: 'num', label: TEXT.label1, intro: <Ask t={TEXT.ask1} />, rows: rows1(it), check: once(seen.current, it.key, (v) => check1(it, v)), solved: <Done t={solved1(it)} /> },
          graphStep({ ...step2(it), above: () => <ValTable label="הטבלה" rows={[{ head: 'x', vals: it.xs }, { head: 'y', vals: it.ys }]} /> }),
          graphStep(step3(it)),
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
