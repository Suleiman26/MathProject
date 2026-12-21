'use client';
/* "מקביל דרך נקודה" (qtypes lf-8-1-b): a chip of tab "תרגול נוסף" in chapter "8. ישר מ-m ונקודה" (list ./more.jsx).
   A line and a point: the parallel line's slope, then its b (typed). Frame: ../statistics/more-run.jsx (StepRun).
   Logic: ./parallel.js. Styles: src/styles/qt-lf-3.css. */
import React from 'react';
import '@/styles/qt-lf-3.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { deck, TEXT, head, rows1, check1, solved1, rows2, check2, solved2 } from './parallel';

const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;

export default function Parallel() {
  return (
    <StepRun
      makeDeck={deck}
      cls="lf3 lf8b"
      view={(it) => ({
        title: TEXT.title,
        head: <><P t={head(it)} /><P cls="srn-story lf3-rule" t={TEXT.rule} /></>,
        steps: [
          {
            kind: 'num', label: TEXT.label1, intro: <P cls="srn-q lf-ltr" t={TEXT.intro1} />, rows: rows1(),
            check: (v) => check1(it, v), solved: <P cls="srn-solved-ln" t={solved1(it)} />,
          },
          {
            kind: 'num', label: TEXT.label2, intro: <P cls="srn-q lf-ltr" t={TEXT.intro2} />, rows: rows2(),
            check: (v) => check2(it, v), solved: solved2(it).map((t) => <P key={t} cls="srn-solved-ln" t={t} />),
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
