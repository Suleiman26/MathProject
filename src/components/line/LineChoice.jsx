'use client';
/* A choice question under a picture of the number line (qtypes numline batch 2: ea-6-4-f step 3). A StepRun "own" step: the picture
   stands above the card, as in LineStep, and the question itself is StepRun's own ChoiceStep (one tap answers it).
     lineChoice({ pic: node, before, … the props of a choice step })   before = were all the steps before it right (then a right
     answer to the last step turns the card "done" together with the banner, as StepRun does) */
import React, { useState } from 'react';
import '@/styles/qt-line.css';
import { ChoiceStep } from '../../topics/statistics/more-run';

function LineChoice({ pic, before, onEnd, ...step }) {
  const [res, setRes] = useState(null);
  return (
    <div className="qln">
      <div className="gk-figstep-stage">{pic}</div>
      <ChoiceStep step={step} res={res} last allGood={before && !!res && res.ok} onEnd={(x) => { if (res) return; setRes(x); onEnd(x.ok ? 'done' : 'shown'); }} />
    </div>
  );
}
export const lineChoice = (props) => ({ kind: 'own', Comp: LineChoice, props });
