'use client';
/* "אותם מספרים, סימנים אחרים" (qtypes lf-2-1-f): a chip of tab "תרגול נוסף" in chapter "2. סימון נקודות" (list ./more.jsx).
   The shared graph step (@/components/graph), then two number boxes. Frame: ../statistics/more-run.jsx. Logic: ./other-signs.js */
import React from 'react';
import '@/styles/qt-lf-graph-types.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { graphStep } from '@/components/graph/GraphStep';
import { deck, TEXT, head, step1, rows2, check2, solved2 } from './other-signs';

const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;

export default function OtherSigns() {
  return (
    <StepRun
      makeDeck={deck}
      view={(it) => ({
        title: TEXT.title,
        head: <P t={head(it)} />,
        steps: [
          graphStep(step1(it)),
          { kind: 'num', label: TEXT.label2, intro: <P cls="srn-q lfgt-size" t={TEXT.ask2} />, rows: rows2(), check: (v) => check2(it, v), solved: <P cls="srn-solved-ln" t={solved2(it)} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
