'use client';
/* "טבלת מכפלה וסכום" (qtypes ea-2-2-a): a chip of tab "תרגול נוסף" in chapter "2 — פירוק לגורמים" (list ./more.jsx;
   link …&type=ea-2-2-a). x² + sx + c: step 1 the table of every whole pair with product c (one tap: the pair whose sum
   is s; the buttons stay as the table), step 2 the same c with another sum, typed in (x + א)(x + ב) (order-free).
   Frame: ../statistics/more-run.jsx. Logic: ./product-sum.js. Styles: src/styles/qt-ea-2-2-a.css (q22a-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-2-2-a.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import Slots from './Slots';
import { SIGNED } from './more-kit';
import { makeDeck, TEXT, head, wrong1, why1, rows2, check2, solved2, lesson } from './product-sum';

export default function ProductSum() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q22a"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="qea-eq"><Glued text={`[[${it.expr}]]`} /></p>
            <p className="qea-line q22a-cap"><Glued text={head(it)} /></p>
          </>
        ),
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: it.opts, right: it.right, why: why1(it), wrong: (said) => wrong1(it, said) },
          { kind: 'num', label: TEXT.label2, rows: rows2, check: (v) => check2(it, v), solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
            intro: !st[1] && (
              <div className="q22a-intro">
                <Slots lead={`${it.expr2} =`} parts={['(x + ', 'א', ')(x + ', 'ב', ')']} />
                <p className="qea-hint"><Glued text={SIGNED} /></p>
              </div>
            ) },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
