'use client';
/* "מצאו את השיעור החסר" (qtypes lf-5-1-c): a chip of tab "תרגול נוסף" in chapter "5. חישוב שיפוע" (list ./more.jsx;
   link ?ch=5. חישוב שיפוע&sub=תרגול נוסף&type=lf-5-1-c). The slope and one point are known, the other point has k:
   choose the equation, then type k (checked by value). Frame: ../statistics/more-run.jsx (StepRun).
   Logic: ./missing-coord.js. Styles: src/styles/qt-lf-5-1-c.css (lf5c-; the row "k = [box]" reads left to right). */
import React from 'react';
import '@/styles/qt-lf-5-1-c.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { makeDeck } from './more-kit';
import { make, TEXT, head, eqText, msg1, rows2, check2, solved2, lesson } from './missing-coord';

const deck = () => makeDeck(make);

export default function MissingCoord() {
  return (
    <StepRun
      makeDeck={deck}
      cls="lf5c"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-q lf5c-q"><Glued text={head(it)} /></p>,
        steps: [
          {
            kind: 'choice', label: TEXT.label1, ask: TEXT.ask1,
            opts: it.opts.map((k) => ({ key: k, text: `[[${eqText(it, k)}]]` })),
            right: 'R', wrong: (k) => msg1(it, k), why: TEXT.why1,
          },
          {
            kind: 'num', label: TEXT.label2, rows: rows2(), check: (v) => check2(it, v),
            solved: <p className="srn-solved-ln lf5c-k"><Glued text={solved2(it)} /></p>,
          },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
