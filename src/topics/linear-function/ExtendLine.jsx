'use client';
/* "המשיכו את הישר" (qtypes lf-9-1-g): a chip of tab "תרגול נוסף" in chapter "9. ישר מ-2 נקודות" (list ./more.jsx;
   link ?ch=9. ישר מ-2 נקודות&sub=תרגול נוסף&type=lf-9-1-g). Two points: the equation (m =, b =), then y at a far x.
   Frame: ../statistics/more-run.jsx (StepRun). Logic: ./extend-line.js. Styles: src/styles/qt-lf-9-1-g.css (lf9g-);
   the rows "m =", "b =", "y =" read left to right (lf-ltr). */
import React from 'react';
import '@/styles/qt-lf-9-1-g.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { makeDeck } from './more-kit';
import { make, TEXT, head, rows1, check1, solved1, intro2, rows2, check2, solved2 } from './extend-line';

const deck = () => makeDeck(make);
const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;

export default function ExtendLine() {
  return (
    <StepRun
      makeDeck={deck}
      cls="lf9g"
      view={(it) => ({
        title: TEXT.title,
        head: <P cls="srn-q lf9g-head" t={head(it)} />,
        steps: [
          {
            kind: 'num', label: TEXT.label1, intro: <P cls="srn-q lf-ltr" t={TEXT.intro1} />, rows: rows1(),
            check: (v) => check1(it, v),
            solved: solved1(it).map((l, i) => <P cls="srn-solved-ln lf9g-ln" t={l} key={i} />),
          },
          {
            kind: 'num', label: TEXT.label2, intro: <P cls="srn-q lf-ltr" t={intro2(it)} />, rows: rows2(),
            check: (v) => check2(it, v), solved: <P cls="srn-solved-ln lf9g-ln" t={solved2(it)} />,
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
