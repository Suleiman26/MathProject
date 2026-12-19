'use client';
/* "ריבועים של מספרים עוקבים" (qtypes ea-6-5-h): a chip of tab "תרגול נוסף" in chapter "6 — הכל יחד" (list ./more.jsx,
   MORE6; link …&type=ea-6-5-h). A story: step 1 the equation (choice of 4), step 2 expand (Slots, signs printed),
   step 3 the two numbers. Frame: ../statistics/more-run.jsx. Logic: ./consecutive.js.
   Styles: src/styles/qt-ea-6-5-h.css (q65h-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-6-5-h.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import Slots from './Slots';
import { PRINTED } from './more-kit';
import { makeDeck, TEXT, wrong1, check2, solved2, rows3, check3, solved3, lesson } from './consecutive';

export default function Consecutive() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q65h"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <div className="q65h-story">
            <p className="qea-line"><Glued text={it.story} /></p>
            <p className="qea-line"><Glued text={it.mark} /></p>
          </div>
        ),
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: it.opts, right: 'R', why: TEXT.why1, wrong: (said) => wrong1(it, said) },
          { kind: 'num', label: TEXT.label2, rows: [{ name: 'א' }, { name: 'ב' }], check: (v) => check2(it, v),
            solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
            intro: !st[1] && (
              <div className="q65h-intro">
                <p className="qea-line">{TEXT.line2}</p>
                <Slots lead={it.lead2} parts={it.parts2} />
                <p className="qea-hint"><Glued text={PRINTED} /></p>
              </div>
            ) },
          { kind: 'num', label: TEXT.label3, rows: rows3(), check: (v) => check3(it, v),
            solved: <p className="srn-solved-ln"><Glued text={solved3(it)} /></p> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
