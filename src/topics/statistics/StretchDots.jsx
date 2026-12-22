'use client';
/* "מותחים נתונים" (qtypes st-2-5-d): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים" › טווח (list ./more.jsx; link
   ?ch=2. מדדים סטטיסטיים&sub=תרגול נוסף&type=st-2-5-d). Dots on an axis (the shared data step, look 'dots'); the range and the mean are
   drawn only once the step is over. Frame: ./more-run.jsx. Logic: ./stretch-dots.js */
import React from 'react';
import StepRun from './more-run';
import { Glued } from './more-ui';
import { dataStep } from '@/components/data/DataStep';
import { TEXT, makeDeck, story, step1, ask2, rows2, check2, solved2 } from './stretch-dots';

export default function StretchDots() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="stb"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-story"><Glued text={story(it)} /></p>,
        steps: [
          dataStep(step1(it)),
          { kind: 'num', label: TEXT.labels[1], intro: <p className="srn-q"><Glued text={ask2(it)} /></p>, rows: rows2, check: (v) => check2(it, v), solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
