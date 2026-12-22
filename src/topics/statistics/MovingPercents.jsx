'use client';
/* "האחוזים זזים" (qtypes st-1-1-e): a chip of tab "תרגול נוסף" in chapter "1. שכיחות ושכיחות יחסית" (list ./more.jsx; link
   ?ch=1. שכיחות ושכיחות יחסית&sub=תרגול נוסף&type=st-1-1-e). One column of the shared data step (src/components/data) may grow; the others are
   given. No percent is written before the check. Frame: ./more-run.jsx. Logic: ./moving-percents.js */
import React from 'react';
import StepRun from './more-run';
import { Glued } from './more-ui';
import { dataStep } from '@/components/data/DataStep';
import { TEXT, makeDeck, story, step1, ask2, check2, solved2 } from './moving-percents';

export default function MovingPercents() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="stb"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-story"><Glued text={story(it)} /></p>,
        steps: [
          dataStep(step1(it)),
          {
            kind: 'num', label: TEXT.label2, intro: <p className="srn-q"><Glued text={ask2(it)} /></p>, rows: [{ name: 'עכשיו', unit: '%' }],
            check: (v) => check2(it, v), solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
