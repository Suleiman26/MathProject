'use client';
/* "נקודה שנעלמה" (qtypes ix-2-1-c; link ?ch=2. ישר–פרבולה&sub=תרגול נוסף&type=ix-2-1-c).
   Step 1 tap the line with the mistake (the shared tap-a-line step: lineStep of equations-advanced/more-kit.js), step 2 both
   points; the graph comes only after them. Logic: ./vanished-point.js. Frame and look: ./more-ui.jsx. */
import React from 'react';
import { LINE_TEXT, lineStep, oneDeck } from '../equations-advanced/more-kit';
import { IxRun, P, Solved, EndGraph } from './more-ui';
import { BLUE, RED } from './lessons';
import { makeDeck, TEXT, rows2, check2, solved2, lesson, graphOf, values } from './vanished-point';

const deck = oneDeck(makeDeck);
const graph = (it) => ({
  ...graphOf(it), alt: `הישר והפרבולה נחתכים ב-x = 0 וב-x = ${it.r}`,
  funcs: [{ f: (x) => values.curve(it, x), color: BLUE, label: 'הפרבולה' }, { f: (x) => values.line(it, x), color: RED, label: 'הישר' }],
});

export default function VanishedPoint() {
  return (
    <IxRun
      makeDeck={deck}
      cls="ixm-lost"
      view={(it) => ({
        title: TEXT.title,
        head: <>{it.eqs.map((e) => <P key={e} cls="srn-q ixm-fn" t={`[[${e}]]`} />)}<P cls="ixm-story" t={LINE_TEXT.head} /></>,
        steps: [
          lineStep(it),
          {
            kind: 'num', label: LINE_TEXT.label2, intro: <P cls="srn-ask" t={TEXT.ask2} />, rows: rows2, check: (v) => check2(it, v),
            solved: <><Solved t={solved2(it)} /><EndGraph graph={graph(it)} caption={TEXT.caption} /></>,
          },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
