'use client';
/* "פונקציה או לא?" (qtypes lf-3-1-b): a chip of tab "תרגול נוסף" in chapter "3. מבוא לפונקציות" (engine chapter;
   list ./more.jsx; link ?ch=3. מבוא לפונקציות&sub=תרגול נוסף&type=lf-3-1-b). A table of x over y: step 1 the verdict
   (its message says only the verdict), step 2 the reason; once step 2 is over the two same-x columns are marked.
   Frame: ../statistics/more-run.jsx (StepRun). Logic: ./fn-or-not.js. Table: ./XYTable.jsx.
   Styles: src/styles/qt-lf-3-1-b.css (classes lf3b-). */
import React from 'react';
import '@/styles/qt-lf-3-1-b.css';
import StepRun from '../statistics/more-run';
import { makeDeck } from './more-kit';
import XYTable from './XYTable';
import { make, TEXT, right2, msg1, ask2, msg2, why2 } from './fn-or-not';

const deck = () => makeDeck(make);

export default function FnOrNot() {
  return (
    <StepRun
      makeDeck={deck}
      cls="lf3b"
      view={(it, st) => ({
        title: TEXT.title,
        head: <XYTable xs={it.xs} ys={it.ys} mark={st[1] !== undefined ? it.clash : []} label="טבלה של x ו-y" />,
        steps: [
          {
            kind: 'choice', label: TEXT.label1, ask: TEXT.ask1,
            opts: [{ key: 'y', text: TEXT.yes }, { key: 'n', text: TEXT.no }],
            right: it.fn ? 'y' : 'n', wrong: msg1(it),
          },
          {
            kind: 'choice', label: TEXT.label2, ask: ask2(it),
            opts: it.opts.map((o) => ({ key: o.key, text: o.text })),
            right: right2(it), wrong: (k) => msg2(it, k), why: why2(it),
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
