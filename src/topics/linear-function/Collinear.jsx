'use client';
/* "על ישר אחד?" (qtypes lf-9-1-b): a chip of tab "תרגול נוסף" in chapter "9. ישר מ-2 נקודות" (list ./more.jsx;
   link ?ch=9. ישר מ-2 נקודות&sub=תרגול נוסף&type=lf-9-1-b). Three points: the slopes AB and BC (typed), then are
   they on one line? Frame: ../statistics/more-run.jsx (StepRun). Logic: ./collinear.js.
   Styles: src/styles/qt-lf-9-1-b.css (lf9b-). */
import React from 'react';
import '@/styles/qt-lf-9-1-b.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { makeDeck } from './more-kit';
import { make, TEXT, head, rows1, check1, solved1, opts2, right2, msg2, why2 } from './collinear';

const deck = () => makeDeck(make);

export default function Collinear() {
  return (
    <StepRun
      makeDeck={deck}
      cls="lf9b"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-q lf9b-pts"><Glued text={head(it)} /></p>
            <p className="srn-story lf9b-formula"><Glued text={TEXT.formula} /></p>
          </>
        ),
        steps: [
          {
            kind: 'num', label: TEXT.label1, rows: rows1(), check: (v) => check1(it, v),
            solved: solved1(it).map((l, i) => <p className="srn-solved-ln lf9b-m" key={i}><Glued text={l} /></p>),
          },
          { kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: opts2(), right: right2(it), wrong: msg2(it), why: why2(it) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
