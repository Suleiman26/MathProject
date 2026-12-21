'use client';
/* "שיפוע שהוא שבר" (qtypes lf-7-1-a): a chip of tab "תרגול נוסף" in chapter "7. סידור וזיהוי" (list ./more.jsx).
   Ax + By = C: isolate y in the site's shared EqBox (EqStep), then type m as a fraction and b.
   Frame: ../statistics/more-run.jsx (StepRun). Logic: ./frac-slope.js. Styles: src/styles/qt-lf-3.css. */
import React from 'react';
import '@/styles/qt-lf-3.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { EqStep } from '@/components/geo/steps';
import { deck, TEXT, accept, line, rows2, check2, solved2 } from './frac-slope';

const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;
const BOX = { goal: 'slope', chips: ['y', 'x'] };

export default function FracSlope() {
  return (
    <StepRun
      makeDeck={deck}
      cls="lf3 lf7a"
      view={(it) => ({
        title: TEXT.title,
        head: <P t={`נתונה המשוואה [[${it.eq}]]`} />,
        steps: [
          {
            kind: 'own', Comp: EqStep,
            props: { label: TEXT.label1, ask: TEXT.ask1, equation: it.eq, box: BOX, accept: accept(it), solvedText: line(it), shownText: line(it) },
          },
          {
            kind: 'num', label: TEXT.label2, intro: <P cls="srn-q lf-ltr" t={TEXT.intro2} />, rows: rows2(),
            check: (v) => check2(it, v), solved: <P cls="srn-solved-ln" t={solved2(it)} />,
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
