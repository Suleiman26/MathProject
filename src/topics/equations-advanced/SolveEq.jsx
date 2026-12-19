'use client';
/* "פירוק פותר משוואה" (qtypes ea-2-2-c): a chip of tab "תרגול נוסף" in chapter "2 — פירוק לגורמים" (list ./more.jsx;
   link …&type=ea-2-2-c). x² + sx + c = 0: step 1 the factoring (x + א)(x + ב) = 0, step 2 the two solutions
   (both order-free). Frame: ../statistics/more-run.jsx. Logic: ./solve-eq.js.
   Styles: src/styles/qt-ea-2-2-c.css (q22c-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-2-2-c.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import Slots from './Slots';
import { SIGNED } from './more-kit';
import { makeDeck, TEXT, rows1, check1, solved1, rows2, check2, solved2, lesson } from './solve-eq';

const line = (s) => <p className="srn-solved-ln"><Glued text={s} /></p>;
export default function SolveEq() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q22c"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="qea-line">פתרו את המשוואה בעזרת פירוק</p>
            <p className="qea-eq"><Glued text={`[[${it.expr} = 0]]`} /></p>
            {!st[0] && (
              <>
                <Slots parts={['(x + ', 'א', ')(x + ', 'ב', ') = 0']} />
                <p className="qea-hint"><Glued text={SIGNED} /></p>
              </>
            )}
          </>
        ),
        steps: [
          { kind: 'num', label: TEXT.label1, rows: rows1, check: (v) => check1(it, v), solved: line(solved1(it)) },
          { kind: 'num', label: TEXT.label2, rows: rows2, check: (v) => check2(it, v), solved: line(solved2(it)) },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
