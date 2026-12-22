'use client';
/* "נקודה ושיפוע" (qtypes lf-8-1-d): a chip of tab "תרגול נוסף" in chapter "8. ישר מ-m ונקודה" (list ./more.jsx).
   The shared graph step in `line` mode with a given point (@/components/graph), then two number steps. Frame: ../statistics/more-run.jsx.
   Logic: ./pin-slope.js */
import React from 'react';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { graphStep } from '@/components/graph/GraphStep';
import { deck, TEXT, head, step1, intro2, rows2, check2, solved2, intro3, rows3, check3, solved3 } from './pin-slope';

const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;

export default function PinSlope() {
  return (
    <StepRun
      makeDeck={deck}
      view={(it) => ({
        title: TEXT.title,
        head: <P t={head(it)} />,
        steps: [
          graphStep(step1(it)),
          { kind: 'num', label: TEXT.label2, intro: <P cls="srn-q lf-ltr" t={intro2(it)} />, rows: rows2(), check: (v) => check2(it, v), solved: <P cls="srn-solved-ln" t={solved2(it)} /> },
          { kind: 'num', label: TEXT.label3, intro: <P cls="srn-q lf-ltr" t={intro3(it)} />, rows: rows3(), check: (v) => check3(it, v), solved: solved3(it).map((t) => <P key={t} cls="srn-solved-ln" t={t} />) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
