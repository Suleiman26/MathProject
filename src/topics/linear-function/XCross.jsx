'use client';
/* "חיתוך עם ציר x" (qtypes lf-6-2-c "איפה הישר חוצה את ציר x"): a chip of tab "תרגול נוסף" in chapter
   "6. משוואת y=mx+b" (list ./more.jsx; link ?ch=6. משוואת y=mx+b&sub=תרגול נוסף&type=lf-6-2-c). The point on the
   x axis (typed), then the whole positive domain (4 options). Frame: ../statistics/more-run.jsx (StepRun).
   Logic: ./x-cross.js. Styles: src/styles/qt-lf-6-2-c.css (lf6c-); rows "x =", "y =" read left to right (lf-ltr). */
import React from 'react';
import '@/styles/qt-lf-6-2-c.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { makeDeck } from './more-kit';
import { make, TEXT, head, rows1, check1, solved1, optText, msg2, why2 } from './x-cross';

const deck = () => makeDeck(make);
const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;

export default function XCross() {
  return (
    <StepRun
      makeDeck={deck}
      cls="lf6c"
      view={(it) => ({
        title: TEXT.title,
        head: <P cls="srn-q lf6c-head" t={head(it)} />,
        steps: [
          {
            kind: 'num', label: TEXT.label1, intro: <P cls="srn-q lf-ltr" t={TEXT.intro1} />, rows: rows1(),
            check: (v) => check1(it, v), solved: <P cls="srn-solved-ln" t={solved1(it)} />,
          },
          {
            kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: it.opts.map((k) => ({ key: k, text: optText(it, k) })),
            right: it.right2, wrong: (k) => msg2(it, k), why: why2(it),
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
