'use client';
/* "נקודה לפי תנאי" (qtypes lf-2-1-b): a chip of tab "תרגול נוסף" in chapter "2. סימון נקודות" (list ./more.jsx).
   Two shared graph steps (@/components/graph); the point the first one ended with is drawn, and taken, in the second.
   Frame: ../statistics/more-run.jsx. Logic: ./by-condition.js */
import React, { useState } from 'react';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { graphStep } from '@/components/graph/GraphStep';
import { deck, TEXT, step } from './by-condition';

export default function ByCondition() {
  const [first, setFirst] = useState({});
  return (
    <StepRun
      makeDeck={deck}
      view={(it) => {
        const one = step(it, 1), p = first.key === it.key ? first.p : one.answer[0];
        return {
          title: TEXT.title,
          head: <p className="srn-story"><Glued text={TEXT.head} /></p>,
          steps: [graphStep({ ...one, onValue: ([q]) => setFirst({ key: it.key, p: q }) }), graphStep(step(it, 2, p))],
          lesson: TEXT.lesson,
        };
      }}
    />
  );
}
