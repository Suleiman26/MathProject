'use client';
/* Shared screen parts of batch A1 (right triangle: WhereRight, NotPossible, OtherLetters).
   The frame (StepRun) never scrolls the top of the card away, so a second step under a tall drawing would start below a phone's screen:
   useArrive brings the new step fully into view, a moment after the frame's own scroll. */
import React, { useEffect, useRef, useState } from 'react';
import { ChoiceStep } from '../../statistics/more-run';
import { bringUp, fine } from '../../statistics/more-ui';

export function useArrive(on = true) {
  const el = useRef(null);
  useEffect(() => {
    if (!on) return undefined;
    const t = setTimeout(() => bringUp(el.current, el.current), fine() ? 700 : 320);
    return () => clearTimeout(t);
  }, [on]);
  return el;
}
/** the last choice step of a type: before = all steps before it were right at the first tap; after = shown under it once it is answered */
export function LastChoice({ step, before, after = null, onEnd }) {
  const [res, setRes] = useState(null);
  const el = useArrive();
  return (
    <div ref={el}>
      <ChoiceStep step={step} res={res} last allGood={before} onEnd={(x) => { setRes(x); onEnd(x); }} />
      {res && after}
    </div>
  );
}
