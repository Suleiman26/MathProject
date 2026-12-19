'use client';
/* "הנקודה על הישר?" (qtypes lf-6-2-b): a chip of tab "תרגול נוסף" in chapter "6. משוואת y=mx+b" (list ./more.jsx;
   link ?ch=6. משוואת y=mx+b&sub=תרגול נוסף&type=lf-6-2-b). A line and a point: substitute its x, then is it on the
   line? P's y shows only once step 1 is over (view gets `st`). Frame: ../statistics/more-run.jsx (StepRun).
   Logic: ./point-on-line.js. Styles: src/styles/qt-lf-6-2-b.css (lf6b-); the row "y =" reads left to right (lf-ltr). */
import React from 'react';
import '@/styles/qt-lf-6-2-b.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { makeDeck } from './more-kit';
import { make, TEXT, head, intro1, rows1, check1, solved1, ask2, opts2, right2, msg2, why2 } from './point-on-line';

const deck = () => makeDeck(make);
const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;

export default function PointOnLine() {
  return (
    <StepRun
      makeDeck={deck}
      cls="lf6b"
      view={(it, st) => ({
        title: TEXT.title,
        head: <P cls="srn-q lf6b-head" t={head(it, st[0] === undefined)} />,
        steps: [
          {
            kind: 'num', label: TEXT.label1, intro: <P cls="srn-q lf-ltr" t={intro1(it)} />, rows: rows1(),
            check: (v) => check1(it, v), solved: <P cls="srn-solved-ln lf6b-solved" t={solved1(it)} />,
          },
          { kind: 'choice', label: TEXT.label2, ask: ask2(it), opts: opts2(), right: right2(it), wrong: msg2(it), why: why2(it) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
