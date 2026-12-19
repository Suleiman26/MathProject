'use client';
/* "הגורם הגדול ביותר" (qtypes ea-2-1-c): a chip of tab "תרגול נוסף" in chapter "2 — פירוק לגורמים", group "הוצאת
   גורם משותף" (list ./more.jsx; link …&type=ea-2-1-c). Four true factorings of one expression; one tap: the one with
   the greatest common factor. Frame: ../statistics/more-run.jsx. Logic: ./biggest-factor.js.
   Styles: src/styles/qt-ea-2-1-c.css (q21c-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-2-1-c.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { makeDeck, TEXT, head, wrong, why, lesson } from './biggest-factor';

export default function BiggestFactor() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q21c"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="qea-line q21c-head"><Glued text={head(it)} /></p>,
        steps: [
          { kind: 'choice', label: TEXT.label, ask: TEXT.ask, opts: it.opts.map((o) => ({ key: o.key, text: o.text })), right: 'right', why: why(it), wrong: (said) => wrong(it, said) },
        ],
        lesson: lesson(),
      })}
    />
  );
}
