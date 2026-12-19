'use client';
/* "אופקי ואנכי" (qtypes lf-5-1-a): a chip of tab "תרגול נוסף" in chapter "5. חישוב שיפוע" (list ./more.jsx; link
   ?ch=5. חישוב שיפוע&sub=תרגול נוסף&type=lf-5-1-a). Two points: the differences, the slope, the shape of the line.
   Frame: ../statistics/more-run.jsx (StepRun). Logic: ./flat-steep.js. Styles: src/styles/qt-lf-5-1-a.css (lf5a-). */
import React from 'react';
import '@/styles/qt-lf-5-1-a.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { makeDeck } from './more-kit';
import { make, TEXT, SHAPES, head, rows1, check1, solved1, msg2, why2, msg3 } from './flat-steep';

const deck = () => makeDeck(make);

export default function FlatSteep() {
  return (
    <StepRun
      makeDeck={deck}
      cls="lf5a"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-q lf5a-pts"><Glued text={head(it)} /></p>
            <p className="srn-story lf5a-formula"><Glued text={TEXT.formula} /></p>
          </>
        ),
        steps: [
          {
            kind: 'num', label: TEXT.label1, rows: rows1(), check: (v) => check1(it, v),
            solved: solved1(it).map((l, i) => <p className="srn-solved-ln" key={i}><Glued text={l} /></p>),
          },
          {
            kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: it.opts.map((o) => ({ key: o.key, text: o.text })),
            right: it.right2, wrong: (k) => msg2(it, k), why: why2(it),
          },
          { kind: 'choice', label: TEXT.label3, ask: TEXT.ask3, opts: SHAPES, right: it.right3, wrong: msg3(it), why: msg3(it) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
