'use client';
/* "מי המקדמים?" (qtypes qs-4-1-d): tab "תרגול נוסף" of chapter "4. נוסחת השורשים" (list ../more.jsx; link …&type=qs-4-1-d).
   Two number steps, each with its own equation above the boxes a, b, c. Frame: ./qs-ui.jsx QsRun. Logic: ./who-coefs.js */
import React from 'react';
import { QsRun, EqHead, Solved } from './qs-ui';
import { makeDeck, TEXT, ROWS, check, usual, abc } from './who-coefs';

const step = (label, ask, q, over) => ({
  kind: 'num', label, rows: ROWS, check: (v) => check(q, v),
  intro: <div className={over ? 'qsk-intro' : undefined}><EqHead line={ask} eq={q.eq} /></div>,
  solved: <div><Solved text={usual(q)} /><Solved text={abc(q)} /></div>,
});
export default function WhoCoefs() {
  return (
    <QsRun
      makeDeck={makeDeck}
      cls="is-x"
      view={(it) => ({ title: TEXT.title, steps: [step(TEXT.label1, TEXT.ask1, it.one), step(TEXT.label2, TEXT.ask2, it.two, true)], lesson: TEXT.lesson })}
    />
  );
}
