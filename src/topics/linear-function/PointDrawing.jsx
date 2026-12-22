'use client';
/* "ציור בנקודות" (qtypes lf-2-1-e): a chip of tab "תרגול נוסף" in chapter "2. סימון נקודות" (list ./more.jsx). The shared graph step in order mode
   (@/components/graph): the points carry their numbers and the student's own line joins them. Frame: ../statistics/more-run.jsx. Logic: ./point-drawing.js */
import React from 'react';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { graphStep } from '@/components/graph/GraphStep';
import { xy } from '@/components/graph/graph-core';
import PointList from './PointList';
import { deck, TEXT, step1, label2, intro2, rows2, check2, solved2 } from './point-drawing';

const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;

export default function PointDrawing() {
  return (
    <StepRun
      makeDeck={deck}
      view={(it) => ({
        title: TEXT.title,
        head: <PointList order list={it.list.map(xy)} />,
        steps: [
          graphStep(step1(it)),
          { kind: 'num', label: label2(it), intro: <P cls={`srn-q ${it.move ? 'lf-ltr' : 'lfgt-size'}`} t={intro2(it)} />, rows: rows2(it), check: (v) => check2(it, v), solved: solved2(it).map((t, i) => <P key={i} cls="srn-solved-ln" t={t} />) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
