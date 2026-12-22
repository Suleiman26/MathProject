'use client';
/* "ישר לפי שני תנאים" (qtypes lf-6-3-d): a chip of tab "תרגול נוסף" in chapter "6. משוואת y=mx+b" (list ./more.jsx).
   The shared graph step in `line` mode (@/components/graph), then two number steps. Frame: ../statistics/more-run.jsx. Logic: ./two-conditions.js */
import React from 'react';
import '@/styles/qt-lf-graph-types.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { graphStep } from '@/components/graph/GraphStep';
import { deck, TEXT, conds, step1, rows2, check2, solved2, intro3, rows3, check3, solved3 } from './two-conditions';

const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;

export default function TwoConditions() {
  return (
    <StepRun
      makeDeck={deck}
      view={(it) => ({
        title: TEXT.title,
        head: <><P t={TEXT.head} /><ol className="lfgt-conds">{conds(it).map((c, i) => <li key={i}><b>{i + 1}</b><span><Glued text={c} /></span></li>)}</ol></>,
        steps: [
          graphStep(step1(it)),
          { kind: 'num', label: TEXT.label2, intro: <P cls="srn-q lf-ltr" t={TEXT.intro2} />, rows: rows2(), check: (v) => check2(it, v), solved: solved2(it).map((t) => <P key={t} cls="srn-solved-ln" t={t} />) },
          { kind: 'num', label: TEXT.label3, intro: <P cls="srn-q lf-ltr" t={intro3(it)} />, rows: rows3(), check: (v) => check3(it, v), solved: <P cls="srn-solved-ln" t={solved3(it)} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
