'use client';
/* "קוראים בלי משוואה" (qtypes lf-6-3-g): a chip of tab "תרגול נוסף" in chapter "6. משוואת y=mx+b" (list ./more.jsx).
   A drawn line without its equation: y for a given x, then x for a given y (typed). A step that is over draws its point
   with dashed lines to both axes. Frame: ../statistics/more-run.jsx (StepRun). Logic: ./read-graph.js. Graph:
   ./LineGraph.jsx. Styles: src/styles/qt-lf-3.css. */
import React from 'react';
import '@/styles/qt-lf-3.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import LineGraph from './LineGraph';
import { deck, TEXT, intro1, rows1, check1, solved1, intro2, rows2, check2, solved2 } from './read-graph';

const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;

export default function ReadGraph() {
  return (
    <StepRun
      makeDeck={deck}
      cls="lf3 lf6r"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <P t={TEXT.head} />
            <LineGraph
              label="ישר ששתי נקודות מסומנות עליו"
              lines={[{ m: it.m, b: it.b, tone: 'a' }]}
              points={[...it.dots, st[0] && { x: it.x0, y: it.y0, tone: 'ask', guides: true }, st[1] && { x: it.x1, y: it.y1, tone: 'ask', guides: true }].filter(Boolean)}
            />
          </>
        ),
        steps: [
          {
            kind: 'num', label: TEXT.label1, intro: <P cls="srn-q lf-ltr" t={intro1(it)} />, rows: rows1(),
            check: (v) => check1(it, v), solved: <P cls="srn-solved-ln" t={solved1(it)} />,
          },
          {
            kind: 'num', label: TEXT.label2, intro: <P cls="srn-q lf-ltr" t={intro2(it)} />, rows: rows2(),
            check: (v) => check2(it, v), solved: <P cls="srn-solved-ln" t={solved2(it)} />,
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
