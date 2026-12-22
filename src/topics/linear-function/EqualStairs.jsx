'use client';
/* "מדרגות שוות" (qtypes lf-5-1-f): a chip of tab "תרגול נוסף" in chapter "5. חישוב שיפוע" (list ./more.jsx). Two shared slider steps
   (src/components/slide, onceStep) on the shared graph plane, then a number box. Frame: ../statistics/more-run.jsx (StepRun).
   Logic: ./equal-stairs.js. Styles: src/styles/qt-slide-3.css */
import React from 'react';
import '@/styles/qt-slide-3.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { onceStep } from '@/components/slide/OnceSlide';
import SlidePad from '@/components/slide/SlidePad';
import { deck, TEXT, spec1, spec2, ask1, ask2, ask3, rows3, check3, solved3 } from './equal-stairs';

const step = ({ pic, ...set }, label, ask) => onceStep({ ...set, label, ask, stage: (view) => <SlidePad p={pic(view)} /> });
const deal = () => deck();

export default function EqualStairs() {
  return (
    <StepRun
      makeDeck={deal}
      cls="sl3 sl3-stairs"
      view={(it) => ({
        title: TEXT.title,
        steps: [
          step(spec1(it), TEXT.label1, ask1(it)), step(spec2(it), TEXT.label2, ask2(it)),
          { kind: 'num', label: TEXT.label3, intro: <p className="srn-ask"><Glued text={ask3(it)} /></p>, rows: rows3(it), check: (x) => check3(it, x), solved: <p className="srn-solved-ln"><Glued text={solved3(it)} /></p> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
