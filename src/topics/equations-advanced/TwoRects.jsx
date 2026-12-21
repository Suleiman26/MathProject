'use client';
/* "שני מלבנים" (qtypes ea-7-3-b): a chip of tab "תרגול נוסף" in chapter "6 — הכל יחד" (list ./more.jsx, MORE6; link
   …&type=ea-7-3-b). A story: step 1 the equation (choice of 4), step 2 everything on the left (Slots, one signed box),
   step 3 the solution that fits and the one rejected. Frame: ../statistics/more-run.jsx. Logic: ./two-rects.js.
   Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { Solved, SlotIntro } from './b5-ui';
import { SIGNED, FIT_ROWS } from './more-kit';
import { makeDeck, TEXT, wrong1, line2, check2, solved2, check3, solved3, lesson } from './two-rects';

export default function TwoRects() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb qeb-math qeb-words"
      view={(it, st) => ({
        title: TEXT.title,
        head: <div className="qeb-story"><p className="qea-line"><Glued text={it.text} /></p></div>,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: it.opts, right: 'RR', why: TEXT.why1, wrong: (said) => wrong1(it, said) },
          { kind: 'num', label: TEXT.label2, rows: [{ name: 'א' }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} />,
            intro: !st[1] && <SlotIntro line={line2(it)} parts={it.parts2} hint={SIGNED} /> },
          { kind: 'num', label: TEXT.label3, rows: FIT_ROWS, check: (v) => check3(it, v), solved: <Solved text={solved3(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
