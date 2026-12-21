'use client';
/* "עד איזה מחיר?" (qtypes pp-9-1-b): chip of tab "תרגול נוסף" in chapter "9. עלייה/ירידה" (list ../more.jsx PP_MORE;
   link ?ch=9. עלייה/ירידה&sub=תרגול נוסף&type=pp-9-1-b). A profit (∩) or a night temperature (∪): type the x of the best
   price / coldest hour, then the rising and falling ranges in his chapter-9 rows. Frame: PPRun (./pp-ui.jsx).
   Logic: ./best-price.js; step 2: ./RangeStep.jsx */
import React from 'react';
import '@/styles/qt-pp-5.css';
import { PPRun, Glued } from './pp-ui';
import RangeStep from './RangeStep';
import { makeDeck, text, LABEL2, head, formula, rows1, check1, solved1, msg2, solved2 } from './best-price';

const AskRange = ({ ask, ...p }) => <><p className="srn-ask"><Glued text={ask} /></p><RangeStep {...p} /></>;

export default function BestPrice() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="pp5"
      view={(it) => {
        const t = text(it);
        return {
          title: t.title,
          head: <><p className="srn-story"><Glued text={head(it)} /></p><p className="pp5-f"><Glued text={formula(it)} /></p></>,
          steps: [
            {
              kind: 'num', label: t.label1, rows: rows1(it), check: (v) => check1(it, v),
              intro: <p className="srn-ask"><Glued text={t.ask1} /></p>,
              solved: <p className="srn-solved-ln"><Glued text={solved1(it)} /></p>,
            },
            {
              kind: 'own', Comp: AskRange,
              props: {
                ask: t.ask2, label: LABEL2, a: it.a, h: it.h,
                msg: (res, R, F) => msg2(it, res, R, F),
                solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
              },
            },
          ],
          lesson: t.lesson,
        };
      }}
    />
  );
}
