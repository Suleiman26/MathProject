'use client';
/* "כמה צעדים ביניהן?" (qtypes lf-1-1-c): a chip of tab "תרגול נוסף" in chapter "1. קריאת נקודות" (list ./more.jsx;
   link ?ch=1. קריאת נקודות&sub=תרגול נוסף&type=lf-1-1-c). Two points with the same y (or x): one number step, the
   distance. Frame, double taps, banner: ../statistics/more-run.jsx (StepRun). Logic: ./steps-apart.js.
   Styles: src/styles/qt-lf-1-1-c.css (classes lf1c-). */
import React from 'react';
import '@/styles/qt-lf-1-1-c.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { makeDeck } from './more-kit';
import { make, TEXT, question, rows, check, solvedLine, lesson } from './steps-apart';

const deck = () => makeDeck(make);

export default function StepsApart() {
  return (
    <StepRun
      makeDeck={deck}
      cls="lf1c"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-q lf1c-q"><Glued text={question(it)} /></p>,
        steps: [{
          kind: 'num', label: TEXT.label, rows: rows(it), check: (v) => check(it, v),
          solved: <p className="srn-solved-ln"><Glued text={solvedLine(it)} /></p>,
        }],
        lesson: lesson(it),
      })}
    />
  );
}
