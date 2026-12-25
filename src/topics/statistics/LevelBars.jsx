'use client';
/* "מיישרים עמודות" (qtypes st-2-3-e): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים" › ממוצע (list ./more.jsx; link
   ?ch=2. מדדים סטטיסטיים&sub=תרגול נוסף&type=st-2-3-e). While step 1 is open the cubes in the head move from column to column (board #212;
   src/components/data/CubeStep.jsx, never counted); after it they stand there as they were, for step 2, and the student levels a second
   copy (already level when it was done in step 1). Step 3 has its own five columns to move. Every mean here is a whole number
   (./level-bars.js), so the cubes can always be levelled. Frame: ./more-run.jsx */
import React, { useRef } from 'react';
import StepRun from './more-run';
import { Glued } from './more-ui';
import MeanCalc from './MeanCalc';
import CubeStep, { CubesPic, CubePlay } from '@/components/data/CubeStep';
import { TEXT, makeDeck, story, check1, check2, check3, ask3, solved1, solved2, solved3, overText, calc1, calc3 } from './level-bars';

const num = (label, ask, name, check, solved, calc, pic) => ({
  kind: 'num', label, intro: <><p className="srn-q"><Glued text={ask} /></p>{pic}</>, rows: [{ name }], check, solved: <p className="srn-solved-ln"><Glued text={solved} /></p>,
  tool: calc && ((box) => <MeanCalc spec={calc} {...box} />),
});
export default function LevelBars() {
  const flat = useRef({});      // the cubes the student levelled in step 1: { key: the exercise, state }
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="stb"
      view={(it, st) => {
        const five = [...it.h.map(() => it.m), it.five];
        return {
          title: TEXT.title,
          head: (
            <>
              <p className="srn-story"><Glued text={story(it)} /></p>
              {st[0] === undefined ? <CubePlay key={it.key} start={it.h} onLevel={(state) => { flat.current = { key: it.key, state }; }} /> : <div className="qd qd-head"><CubesPic list={it.h} /></div>}
            </>
          ),
          steps: [
            num(TEXT.labels[0], TEXT.ask1, 'הגובה', (v) => check1(it, v), solved1(it), calc1(it)),
            num(TEXT.labels[1], TEXT.ask2, 'קוביות', (v) => check2(it, v), solved2(it)),
            { kind: 'own', Comp: CubeStep, props: { start: it.h, ask: TEXT.askCubes, over: (n) => overText(it, n), saved: flat.current.key === it.key ? flat.current.state : undefined } },
            num(TEXT.labels[2], ask3(it), 'הגובה', (v) => check3(it, v), solved3(it), calc3(it),
              st[3] === undefined ? <CubePlay key={`${it.key}-5`} start={five} /> : <div className="qd qd-head"><CubesPic list={five} /></div>),
          ],
          lesson: TEXT.lesson,
        };
      }}
    />
  );
}
