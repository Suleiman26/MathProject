'use client';
/* "מיישרים עמודות" (qtypes st-2-3-e): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים" › ממוצע (list ./more.jsx; link
   ?ch=2. מדדים סטטיסטיים&sub=תרגול נוסף&type=st-2-3-e). The cubes stand in the head as they were; the student levels a second copy
   (src/components/data/CubeStep.jsx, not counted). Frame: ./more-run.jsx. Logic: ./level-bars.js */
import React from 'react';
import StepRun from './more-run';
import { Glued } from './more-ui';
import CubeStep, { CubesPic } from '@/components/data/CubeStep';
import { TEXT, makeDeck, story, check1, check2, check3, ask3, solved1, solved2, solved3, overText } from './level-bars';

const num = (label, ask, name, check, solved) => ({
  kind: 'num', label, intro: <p className="srn-q"><Glued text={ask} /></p>, rows: [{ name }], check, solved: <p className="srn-solved-ln"><Glued text={solved} /></p>,
});
export default function LevelBars() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="stb"
      view={(it) => ({
        title: TEXT.title,
        head: <><p className="srn-story"><Glued text={story(it)} /></p><div className="qd qd-head"><CubesPic list={it.h} /></div></>,
        steps: [
          num(TEXT.labels[0], TEXT.ask1, 'הגובה', (v) => check1(it, v), solved1(it)),
          num(TEXT.labels[1], TEXT.ask2, 'קוביות', (v) => check2(it, v), solved2(it)),
          { kind: 'own', Comp: CubeStep, props: { start: it.h, ask: TEXT.askCubes, over: (n) => overText(it, n) } },
          num(TEXT.labels[2], ask3(it), 'הגובה', (v) => check3(it, v), solved3(it)),
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
