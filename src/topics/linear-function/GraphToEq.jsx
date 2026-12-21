'use client';
/* "איזו משוואה לישר?" (qtypes lf-6-3-a): a chip of tab "תרגול נוסף" in chapter "6. משוואת y=mx+b" (list ./more.jsx).
   A drawn line with two marked dots: b (typed), then the whole equation typed after "y =" (the shared ExprStep).
   Frame: ../statistics/more-run.jsx (StepRun). Logic: ./graph-to-eq.js. Graph: ./LineGraph.jsx.
   Styles: src/styles/qt-lf-3.css. */
import React from 'react';
import '@/styles/qt-lf-3.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import ExprStep from '@/components/expr-step/ExprStep';
import LineGraph from './LineGraph';
import { deck, dots, TEXT, rows1, check1, solved1, check2, solved2 } from './graph-to-eq';

const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;

export default function GraphToEq() {
  return (
    <StepRun
      makeDeck={deck}
      cls="lf3 lf6e"
      view={(it) => ({
        title: TEXT.title,
        head: <><P t={TEXT.head} /><LineGraph label="ישר ששתי נקודות מסומנות עליו" lines={[{ m: it.m, b: it.b, tone: 'a' }]} points={dots(it)} /></>,
        steps: [
          {
            kind: 'num', label: TEXT.label1, intro: <P cls="srn-q lf-ltr" t={TEXT.intro1} />, rows: rows1(),
            check: (v) => check1(it, v), solved: <P cls="srn-solved-ln" t={solved1(it)} />,
          },
          {
            kind: 'own', Comp: ExprStep,
            props: {
              label: TEXT.label2, prefix: 'y =', ask: TEXT.ask2, boxLabel: 'משוואת הישר: y =', check: (s) => check2(it, s),
              solved: solved2(it).map((t) => <P key={t} cls="srn-solved-ln" t={t} />),
            },
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
