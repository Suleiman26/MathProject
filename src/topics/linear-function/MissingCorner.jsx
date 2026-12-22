'use client';
/* "השלימו למלבן" (qtypes lf-2-1-c): a chip of tab "תרגול נוסף" in chapter "2. סימון נקודות" (list ./more.jsx).
   The shared graph step (@/components/graph), then the same without a picture. Frame: ../statistics/more-run.jsx. Logic: ./missing-corner.js */
import React from 'react';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { graphStep } from '@/components/graph/GraphStep';
import PointList from './PointList';
import { deck, TEXT, head, step1, given, INTRO2, list2, ASK2, rows2, check2, solved2 } from './missing-corner';

const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;

export default function MissingCorner() {
  return (
    <StepRun
      makeDeck={deck}
      view={(it) => ({
        title: TEXT.title,
        head: <><P t={head(it)} /><PointList list={given(it)} /></>,
        steps: [
          graphStep(step1(it)),
          { kind: 'num', label: TEXT.label2, intro: <div className="lf-ltr"><P t={INTRO2} /><PointList list={list2(it)} /><P t={ASK2} /></div>, rows: rows2(), check: (v) => check2(it, v), solved: <P cls="srn-solved-ln" t={solved2(it)} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
