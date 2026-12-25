'use client';
/* "הסתברות מטבלת סקר" (qtypes st-3-1-g): a chip of tab "תרגול נוסף" in chapter "3. הסתברות" (no groups; list
   ./more.jsx; link ?ch=3. הסתברות&sub=תרגול נוסף&type=st-3-1-g). The survey table (the chapter's own table drawing,
   ../new/figs.jsx), then three number steps, one question each: the total,
   A, B or C (fixes board #216). Frame, double taps, banner:
   ./more-run.jsx. Logic: ./survey-prob.js. Styles: src/styles/qt-st-3-1-g.css (classes ssp-*). */
import React from 'react';
import '@/styles/qt-st-3-1-g.css';
import { Fig } from '../new/figs';
import StepRun from './more-run';
import { Glued } from './more-ui';
import { onceCheck } from './once-check';
import { makeDeck, TEXT, story, table, asks, rowsOf, check, solvedLines, lesson } from './survey-prob';

export default function SurveyProb() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="ssp"
      view={(it) => ({
        title: TEXT.title,
        follow: true,
        head: (
          <>
            <p className="srn-story"><Glued text={story(it)} /></p>
            <div className="ssp-table"><Fig fig={table(it)} /></div>
          </>
        ),
        steps: asks(it).map((ask, k) => ({
          kind: 'num', label: TEXT.labels[k], rows: rowsOf(it, k), check: (v) => onceCheck(it, `q${k}`, v, (x) => check(it, k, x)),
          intro: <p className="srn-q ssp-q"><Glued text={ask} /></p>,
          solved: solvedLines(it)[k].map((l, i) => <p className="srn-solved-ln" key={i}><Glued text={l} /></p>),
        })),
        lesson: lesson(it),
      })}
    />
  );
}
