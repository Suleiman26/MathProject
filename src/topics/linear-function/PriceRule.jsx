'use client';
/* "מחירון: מה אומר כל מספר?" (qtypes lf-3-1-h "מנוי לבריכה"): a chip of tab "תרגול נוסף" in chapter
   "3. מבוא לפונקציות" (engine chapter; list ./more.jsx; link ?ch=3. מבוא לפונקציות&sub=תרגול נוסף&type=lf-3-1-h).
   A price table from one of 5 stories: the rule (a =, b =), a far value, then what each number means.
   Frame: ../statistics/more-run.jsx (StepRun). Logic: ./price-rule.js. Table: ./XYTable.jsx.
   Styles: src/styles/qt-lf-3-1-h.css (classes lf3h-; the rule rows read left to right: "a = [box]"). */
import React from 'react';
import '@/styles/qt-lf-3-1-h.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { makeDeck } from './more-kit';
import XYTable from './XYTable';
import {
  make, TEXT, story, head, intro1, rows1, check1, solved1, intro2, rows2, check2, solved2, ask3, optText, msg3, why3,
} from './price-rule';

const deck = () => makeDeck(make);
const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;

export default function PriceRule() {
  return (
    <StepRun
      makeDeck={deck}
      cls="lf3h"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <P cls="srn-story lf3h-story" t={story(it)} />
            <XYTable xs={it.xs} ys={it.ys} head={head(it)} label="טבלת מחירים" />
          </>
        ),
        steps: [
          {
            kind: 'num', label: TEXT.label1, intro: <P cls="srn-q lf3h-intro1" t={intro1} />, rows: rows1(), check: (v) => check1(it, v),
            solved: <P cls="srn-solved-ln lf3h-rule" t={solved1(it)} />,
          },
          {
            kind: 'num', label: TEXT.label2, intro: <P t={intro2(it)} />, rows: rows2(it), check: (v) => check2(it, v),
            solved: <P cls="srn-solved-ln" t={solved2(it)} />,
          },
          {
            kind: 'choice', label: TEXT.label3, ask: ask3(it),
            opts: it.opts.map((k) => ({ key: k, text: optText(it, k) })),
            right: 'R', wrong: (k) => msg3(it, k), why: why3(it),
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
