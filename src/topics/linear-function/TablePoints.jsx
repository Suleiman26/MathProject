'use client';
/* "נקודות מטבלה" (qtypes lf-2-1-a): a chip of tab "תרגול נוסף" in chapter "2. סימון נקודות" (list ./more.jsx).
   The shared graph step (@/components/graph), one choice, the graph step again. Frame: ../statistics/more-run.jsx. Logic: ./table-points.js */
import React from 'react';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { graphStep } from '@/components/graph/GraphStep';
import XYTable from './XYTable';
import { deck, TEXT, step1, step2, step3 } from './table-points';

export default function TablePoints() {
  return (
    <StepRun
      makeDeck={deck}
      view={(it) => ({
        title: TEXT.title,
        head: <><p className="srn-story"><Glued text={TEXT.head} /></p><XYTable xs={it.pts.map((p) => p[0])} ys={it.pts.map((p) => p[1])} label={TEXT.title} /></>,
        steps: [graphStep(step1(it)), step2(it), graphStep(step3(it))],
        lesson: TEXT.lesson,
      })}
    />
  );
}
