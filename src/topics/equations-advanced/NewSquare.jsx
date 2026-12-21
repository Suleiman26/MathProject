'use client';
/* "ריבוע חדש" (qtypes ea-6-4-c): a chip of tab "תרגול נוסף" in chapter "6 — הכל יחד" (list ./more.jsx, MORE6; link
   …&type=ea-6-4-c). A story: step 1 the equation (choice of 4), step 2 the difference of squares (Slots, signs printed),
   step 3 the solution that fits and the one rejected. Frame: ../statistics/more-run.jsx. Logic: ./new-square.js.
   Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { Solved, SlotIntro } from './b5-ui';
import { PRINTED_ONE, FIT_ROWS } from './more-kit';
import { makeDeck, TEXT, why1, wrong1, check2, solved2, check3, solved3, lesson } from './new-square';

const NAMES = ['א', 'ב', 'ג'];
export default function NewSquare() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb qeb-math qeb-words"
      view={(it, st) => ({
        title: TEXT.title,
        head: <div className="qeb-story"><p className="qea-line"><Glued text={it.text} /></p></div>,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: it.opts, right: 'RR', why: why1(it), wrong: (said) => wrong1(it, said) },
          { kind: 'num', label: TEXT.label2, rows: it.ans2.map((_, i) => ({ name: NAMES[i] })), check: (v) => check2(it, v), solved: <Solved text={solved2(it)} />,
            intro: !st[1] && <SlotIntro line={TEXT.line2} parts={it.parts2} hint={PRINTED_ONE} /> },
          { kind: 'num', label: TEXT.label3, rows: FIT_ROWS, check: (v) => check3(it, v), solved: <Solved text={solved3(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
