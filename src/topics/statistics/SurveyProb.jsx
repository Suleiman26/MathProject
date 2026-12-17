'use client';
/* "הסתברות מטבלת סקר" (qtypes st-3-1-g): a chip of tab "תרגול נוסף" in chapter "3. הסתברות" (no groups; list
   ./more.jsx; link ?ch=3. הסתברות&sub=תרגול נוסף&type=st-3-1-g). The survey table (the chapter's own table drawing,
   ../new/figs.jsx), then one number step with two fraction boxes (A; B or C). Frame, double taps, banner:
   ./more-run.jsx. Logic: ./survey-prob.js. Styles: src/styles/qt-st-3-1-g.css (classes ssp-*). */
import React from 'react';
import '@/styles/qt-st-3-1-g.css';
import { Fig } from '../new/figs';
import StepRun from './more-run';
import { Glued } from './more-ui';
import { makeDeck, TEXT, story, table, question, rows, check, solvedLines, lesson } from './survey-prob';

export default function SurveyProb() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="ssp"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={story(it)} /></p>
            <div className="ssp-table"><Fig fig={table(it)} /></div>
            <p className="srn-q"><Glued text={question(it)} /></p>
          </>
        ),
        steps: [{
          kind: 'num', label: TEXT.label, rows: rows(it), check: (v) => check(it, v),
          solved: solvedLines(it).map((l, i) => <p className="srn-solved-ln" key={i}><Glued text={l} /></p>),
        }],
        lesson: lesson(it),
      })}
    />
  );
}
