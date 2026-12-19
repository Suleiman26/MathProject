'use client';
/* "כמה פתרונות?" (qtypes ea-6-4-b): a chip of tab "תרגול נוסף" in chapter "6 — הכל יחד" (list ./more.jsx, MORE6;
   link …&type=ea-6-4-b). Step 1 the left side as a square (Slots, sign printed), step 2 how many solutions (choice),
   step 3 the solutions (none → no step 3). Frame: ../statistics/more-run.jsx. Logic: ./one-root.js.
   Styles: src/styles/qt-ea-6-4-b.css (q64b-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-6-4-b.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import Slots from './Slots';
import { PRINTED } from './more-kit';
import { makeDeck, TEXT, OPTS2, parts1, check1, solved1, ask2, why2, wrong2, rows3, check3, solved3, lesson } from './one-root';

export default function OneRoot() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q64b"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="qea-line">{TEXT.head}</p>
            <p className="qea-eq"><Glued text={`[[${it.eq}]]`} /></p>
          </>
        ),
        steps: [
          { kind: 'num', label: TEXT.label1, rows: [{ name: 'א' }], check: (v) => check1(it, v),
            solved: <p className="srn-solved-ln"><Glued text={solved1(it)} /></p>,
            intro: !st[0] && (
              <div className="q64b-intro">
                <p className="qea-line">{TEXT.line1}</p>
                <Slots lead={`${it.left} =`} parts={parts1(it)} />
                <p className="qea-hint"><Glued text={PRINTED} /></p>
              </div>
            ) },
          { kind: 'choice', label: TEXT.label2, ask: ask2(it), opts: OPTS2, right: it.count, why: why2(it), wrong: (said) => wrong2(it, said) },
          ...(it.count ? [{ kind: 'num', label: TEXT.label3, rows: rows3(it), check: (v) => check3(it, v),
            solved: <p className="srn-solved-ln"><Glued text={solved3(it)} /></p> }] : []),
        ],
        lesson: lesson(it),
      })}
    />
  );
}
