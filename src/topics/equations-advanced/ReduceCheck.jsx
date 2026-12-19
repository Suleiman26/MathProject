'use client';
/* "צמצום מותר או אסור?" (qtypes ea-3-1-b): a chip of tab "תרגול נוסף" in chapter "3 — שברים אלגבריים" (list ./more.jsx;
   link …&type=ea-3-1-b). A reduction someone wrote: step 1 right or wrong; step 2 (wrong ones) what went wrong, three
   statements about the crossed-out part, one true. Frame: ../statistics/more-run.jsx. Logic: ./reduce-check.js.
   Styles: src/styles/qt-ea-3-1-b.css (q31b-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-3-1-b.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { makeDeck, TEXT, OPTS1, why1, wrong1, opts2, wrong2, why2, lesson } from './reduce-check';

export default function ReduceCheck() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q31b"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="qea-line">{TEXT.head}</p>
            <p className="qea-eq q31b-line"><Glued text={`[[${it.line}]]`} /></p>
          </>
        ),
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: OPTS1, right: it.good ? 'ok' : 'bad', why: why1(it), wrong: () => wrong1(it) },
          ...(it.good ? [] : [{ kind: 'choice', label: TEXT.label2, ask: 'איזה משפט נכון?', opts: opts2(it), right: it.cls, wide: true, why: why2(it), wrong: () => wrong2(it) }]),
        ],
        lesson: lesson(it),
      })}
    />
  );
}
