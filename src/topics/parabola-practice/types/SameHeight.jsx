'use client';
/* "שתי נקודות באותו גובה" (qtypes pp-2-2-d): chip of tab "תרגול נוסף" in chapter "2. הזזות של פרבולה", group "הזזה אופקית" (list ../more.jsx).
   A shared graph step (@/components/graph), a choice and a number box. Frame: PPRun (./pp-ui.jsx). Logic: ./same-height.js */
import React, { useRef } from 'react';
import { graphStep } from '@/components/graph/GraphStep';
import { PPRun } from './pp-ui';
import { Done, Q, Xy } from './graph-parts';
import { once } from './graph-kit';
import { makeDeck, TEXT, head, step1, wrong2, why2, rows3, ask3, check3, solved3 } from './same-height';

export default function SameHeight() {
  const seen = useRef({});
  return (
    <PPRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <Q t={head(it)} />,
        steps: [
          graphStep(step1(it)),
          { kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: it.opts, right: 'right', why: why2(it), wrong: (said) => wrong2(it, said) },
          { kind: 'num', label: TEXT.label3, intro: <><Q t={ask3(it)} /><Xy t={TEXT.ask3} /></>, rows: rows3, check: once(seen.current, it.key, (v) => check3(it, v), true), solved: <Done t={solved3(it)} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
