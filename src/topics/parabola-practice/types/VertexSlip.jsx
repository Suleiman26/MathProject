'use client';
/* "איפה הטעות?" (qtypes pp-5-1-b): chip of tab "תרגול נוסף" in chapter "5. קודקוד ממשוואה" (list ../more.jsx PP_MORE; link
   ?ch=5. קודקוד ממשוואה&sub=תרגול נוסף&type=pp-5-1-b). Step 1 tap the line with the mistake (the shared tap-a-line step:
   lineStep of equations-advanced/more-kit.js), step 2 the right vertex. Frame: PPRun (./pp-ui.jsx). Logic: ./vertex-slip.js */
import React from 'react';
import { PPRun, Glued } from './pp-ui';
import { LINE_TEXT, lineStep, oneDeck } from '../../equations-advanced/more-kit';
import { makeDeck, TEXT, rows2, check2, solved2, lesson } from './vertex-slip';

const deck = oneDeck(makeDeck);
export default function VertexSlip() {
  return (
    <PPRun
      makeDeck={deck}
      cls="ppk-slip"
      view={(it) => ({
        title: TEXT.title,
        head: <><p className="srn-q ppk-eq"><Glued text={`[[${it.eq}]]`} /></p><p className="srn-story"><Glued text={LINE_TEXT.head} /></p></>,
        steps: [
          lineStep(it),
          { kind: 'num', label: LINE_TEXT.label2, rows: rows2, check: (v) => check2(it, v),
            intro: <p className="srn-ask"><Glued text={TEXT.ask2} /></p>,
            solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
