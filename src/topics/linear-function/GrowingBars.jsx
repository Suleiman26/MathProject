'use client';
/* "עמודות שגדלות" (qtypes lf-3-1-e): a chip of tab "תרגול נוסף" in the engine chapter "3. מבוא לפונקציות" (list ./more.jsx; link
   ?ch=3. מבוא לפונקציות&sub=תרגול נוסף&type=lf-3-1-e). The missing columns are built on the shared data step (src/components/data); the
   steps between the columns are drawn (without a number) only once it is over. Frame: ../statistics/more-run.jsx.
   Logic: ./growing-bars.js */
import React from 'react';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { dataStep } from '@/components/data/DataStep';
import { TEXT, makeDeck, step1, rows2, check2, solved2, ask3, check3, solved3 } from './growing-bars';

const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;

export default function GrowingBars() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="stb"
      view={(it) => ({
        title: TEXT.title,
        head: <P cls="srn-story" t={TEXT.story} />,
        steps: [
          dataStep(step1(it)),
          { kind: 'num', label: TEXT.labels[1], intro: <P t={TEXT.ask2} />, rows: rows2, check: (v) => check2(it, v), solved: <P cls="srn-solved-ln" t={solved2(it)} /> },
          { kind: 'num', label: TEXT.labels[2], intro: <P t={ask3(it)} />, rows: [{ name: 'הערך' }], check: (v) => check3(it, v), solved: <P cls="srn-solved-ln" t={solved3(it)} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
