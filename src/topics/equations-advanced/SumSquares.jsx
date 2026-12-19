'use client';
/* "סכום של שני ריבועים" (qtypes ea-6-5-g): a chip of tab "תרגול נוסף" in chapter "6 — הכל יחד" (list ./more.jsx, MORE6;
   link …&type=ea-6-5-g). Step 1 expand and collect the left side (Slots, signed boxes), step 2 the solutions.
   Frame: ../statistics/more-run.jsx. Logic: ./sum-squares.js. Styles: src/styles/qt-ea-6-5-g.css (q65g-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-6-5-g.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import Slots from './Slots';
import { SIGNED } from './more-kit';
import { makeDeck, TEXT, PARTS1, check1, solved1, rows2, check2, solved2, lesson } from './sum-squares';

/** a solved equality "[[A = B]]" drawn so it may wrap only at its "=" */
function Eq({ s }) {
  const t = s.replace(/^\[\[|\]\]$/g, ''), k = t.indexOf(' = ');
  return <div className="q65g-solved"><Slots lead={`${t.slice(0, k)} =`} parts={[t.slice(k + 3)]} /></div>;
}
export default function SumSquares() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q65g"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="qea-line">{TEXT.head}</p>
            <p className="qea-eq"><Glued text={`[[${it.eq}]]`} /></p>
          </>
        ),
        steps: [
          { kind: 'num', label: TEXT.label1, rows: [{ name: 'א' }, { name: 'ב' }, { name: 'ג' }], check: (v) => check1(it, v),
            solved: <Eq s={solved1(it)} />,
            intro: !st[0] && (
              <div className="q65g-intro">
                <p className="qea-line">{TEXT.line1}</p>
                <Slots lead={`${it.expr} =`} parts={PARTS1} />
                <p className="qea-hint"><Glued text={SIGNED} /></p>
                <p className="qea-hint"><Glued text={TEXT.zero} /></p>
              </div>
            ) },
          { kind: 'num', label: TEXT.label2, rows: rows2(it), check: (v) => check2(it, v),
            solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
