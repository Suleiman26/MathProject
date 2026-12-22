'use client';
/* "בנו את הפרבולה" (qtypes ineq-4-1-d): a chip of tab "תרגול נוסף" in chapter "4. אי-שוויון ריבועי" (list ./more.jsx).
   The shared graph step (@/components/graph) with ∪ / ∩ buttons and points on the x axis, then a choice. Frame: IQRun (./iq-ui.jsx). Logic: ./build-parabola.js */
import React from 'react';
import { graphStep } from '@/components/graph/GraphStep';
import { Glued, IQRun } from './iq-ui';
import { makeDeck, TEXT, goal, step1, intro2, ask2, wrong2, why2 } from './build-parabola';

const Story = ({ t }) => <p className="srn-story iqk-goal"><Glued text={t} /></p>;

export default function BuildParabola() {
  return (
    <IQRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <Story t={goal(it)} />,
        steps: [
          graphStep(step1(it)),
          { kind: 'choice', label: TEXT.label2, intro: <Story t={intro2(it)} />, ask: ask2, opts: it.opts, right: 'right', why: why2(it), wrong: (said) => wrong2(it, said) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
