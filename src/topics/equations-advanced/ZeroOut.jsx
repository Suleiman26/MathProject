'use client';
/* "אפס נפסל" (qtypes ea-7-2-a): a chip of tab "תרגול נוסף" in chapter "6 — הכל יחד" (list ./more.jsx, MORE6;
   link …&type=ea-7-2-a). Step 1 the quadratic without denominators (Slots, signed boxes), step 2 its solutions,
   step 3 which ones are kept (the denominator is x). Frame: ../statistics/more-run.jsx. Logic: ./zero-out.js.
   Styles: src/styles/qt-ea-7-2-a.css (q72a-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-7-2-a.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import Slots from './Slots';
import { SIGNED } from './more-kit';
import { makeDeck, TEXT, PARTS1, check1, solved1, rows2, check2, solved2, opts3, right3, why3, wrong3, lesson } from './zero-out';

export default function ZeroOut() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q72a"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="qea-line">{TEXT.head}</p>
            <p className="qea-eq q72a-eq"><Glued text={`[[${it.eq}]]`} /></p>
          </>
        ),
        steps: [
          { kind: 'num', label: TEXT.label1, rows: [{ name: 'א' }, { name: 'ב' }], check: (v) => check1(it, v),
            solved: <p className="srn-solved-ln"><Glued text={solved1(it)} /></p>,
            intro: !st[0] && (
              <div className="q72a-intro">
                <p className="qea-line"><Glued text={TEXT.line1} /></p>
                <Slots parts={PARTS1} />
                <p className="qea-hint"><Glued text={SIGNED} /></p>
              </div>
            ) },
          { kind: 'num', label: TEXT.label2, rows: rows2(it), check: (v) => check2(it, v),
            solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p> },
          { kind: 'choice', label: TEXT.label3, ask: TEXT.ask3, opts: opts3(it), right: right3(it), why: why3(it), wrong: (said) => wrong3(it, said) },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
