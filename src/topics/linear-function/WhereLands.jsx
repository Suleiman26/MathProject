'use client';
/* "לאן תגיע הנקודה?" (qtypes lf-1-1-f): a chip of tab "תרגול נוסף" in chapter "1. קריאת נקודות" (list ./more.jsx). Number boxes; the path is drawn on
   the shared plane (@/components/graph) only after the first answer. Frame: ../statistics/more-run.jsx. Logic: ./where-lands.js */
import React from 'react';
import '@/styles/qt-lf-graph-types.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { GraphPicture } from '@/components/graph/GraphPad';
import { deck, TEXT, WIN, head, rows, pathItems, check1, check2, solved1, solved2, intro2 } from './where-lands';

const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;
const lines = (l) => l.map((t, i) => <P key={i} cls="srn-solved-ln" t={t} />);

export default function WhereLands() {
  return (
    <StepRun
      makeDeck={deck}
      view={(it) => ({
        title: TEXT.title,
        head: <div className="lf-ltr lfgt-go">{head(it).map((t, i) => <P key={i} t={t} cls={`srn-q${i ? ' lfgt-moves' : ''}`} />)}</div>,
        steps: [
          { kind: 'num', label: TEXT.label1, intro: <span className="lf-ltr" />, rows: rows(), check: (v) => check1(it, v), solved: lines(solved1(it)) },
          {
            kind: 'num', label: TEXT.label2, rows: rows(), check: (v) => check2(it, v), solved: lines(solved2(it)),
            intro: <div className="lf-ltr lfgt-path"><GraphPicture win={WIN} items={pathItems(it)} label={TEXT.path}>{TEXT.path}</GraphPicture><P t={intro2(it)} /></div>,
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
