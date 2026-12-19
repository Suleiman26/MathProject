'use client';
/* "מי תלול יותר?" (qtypes lf-6-2-g): a chip of tab "תרגול נוסף" in chapter "6. משוואת y=mx+b" (list ./more.jsx;
   link ?ch=6. משוואת y=mx+b&sub=תרגול נוסף&type=lf-6-2-g). Two equations, no graph: which rises, which cuts the
   y axis higher, which is steeper. Frame: ../statistics/more-run.jsx (StepRun). Logic: ./steeper.js.
   Styles: src/styles/qt-lf-6-2-g.css (lf6g-). */
import React from 'react';
import '@/styles/qt-lf-6-2-g.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { makeDeck } from './more-kit';
import { make, TEXT, OPTS1, OPTS2, OPTS3, headLines, msg1, msg2, msg3, why3 } from './steeper';

const deck = () => makeDeck(make);

export default function Steeper() {
  return (
    <StepRun
      makeDeck={deck}
      cls="lf6g"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <div className="lf6g-lines">
            {headLines(it).map((l, i) => <p className="srn-q lf6g-line" key={i}><Glued text={l} /></p>)}
          </div>
        ),
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: OPTS1, right: it.right1, wrong: msg1(it), why: msg1(it) },
          { kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: OPTS2, right: it.right2, wrong: msg2(it), why: msg2(it) },
          { kind: 'choice', label: TEXT.label3, ask: TEXT.ask3, opts: OPTS3, right: it.right3, wrong: (k) => msg3(it, k), why: why3(it) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
