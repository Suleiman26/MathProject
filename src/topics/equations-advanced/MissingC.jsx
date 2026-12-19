'use client';
/* "מצאו את המספר שבאגף ימין" (qtypes ea-7-2-b): a chip of tab "תרגול נוסף" in chapter "6 — הכל יחד" (list ./more.jsx,
   MORE6; link …&type=ea-7-2-b). Step 1 c (substitute the given solution), step 2 the quadratic (Slots, signed boxes),
   step 3 the other solution. Frame: ../statistics/more-run.jsx. Logic: ./missing-c.js.
   Styles: src/styles/qt-ea-7-2-b.css (q72b-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-7-2-b.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import Slots from './Slots';
import { SIGNED } from './more-kit';
import { makeDeck, TEXT, check1, solved1, PARTS2, check2, solved2, check3, solved3, lesson } from './missing-c';

export default function MissingC() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q72b"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="qea-eq q72b-eq"><Glued text={`[[${it.eq}]]`} /></p>
            <p className="qea-line"><Glued text={TEXT.given(it.x1)} /></p>
            <p className="qea-line"><Glued text={TEXT.ask} /></p>
          </>
        ),
        steps: [
          { kind: 'num', label: TEXT.label1, rows: [{ name: 'c =' }], check: (v) => check1(it, v),
            solved: <p className="srn-solved-ln"><Glued text={solved1(it)} /></p> },
          { kind: 'num', label: TEXT.label2, rows: [{ name: 'א' }, { name: 'ב' }], check: (v) => check2(it, v),
            solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
            intro: !st[1] && (
              <div className="q72b-intro">
                <p className="qea-line"><Glued text={TEXT.line2} /></p>
                <Slots parts={PARTS2} />
                <p className="qea-hint"><Glued text={SIGNED} /></p>
              </div>
            ) },
          { kind: 'num', label: TEXT.label3, rows: [{ name: 'x =' }], check: (v) => check3(it, v),
            solved: <p className="srn-solved-ln"><Glued text={solved3(it)} /></p> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
