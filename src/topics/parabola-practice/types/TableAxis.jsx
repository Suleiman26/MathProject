'use client';
/* "ציר מטבלה" (qtypes pp-3-1-c): chip of tab "תרגול נוסף" in chapter "3. ציר סימטריה" (list ../more.jsx PP_MORE;
   link ?ch=3. ציר סימטריה&sub=תרגול נוסף&type=pp-3-1-c). A table of values: type the axis of symmetry, then the y at an
   x outside the table. Once step 1 is over the equal pair nearest the axis is lit; once step 2 is over, the twin of X.
   Frame: PPRun (./pp-ui.jsx). Logic: ./table-axis.js */
import React from 'react';
import { PPRun, ValTable, Glued } from './pp-ui';
import { makeDeck, TEXT, rows1, rows2, check1, check2, solved1, solved2, ask2, nearPair } from './table-axis';

const over = (x) => x !== undefined && x !== null;

export default function TableAxis() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppx"
      view={(it, st) => {
        const lit = over(st[1]) ? [it.tc] : over(st[0]) ? nearPair(it) : [];
        return {
          title: TEXT.title,
          head: (
            <>
              <p className="srn-story"><Glued text={TEXT.head} /></p>
              <ValTable label="טבלת ערכים של הפרבולה" rows={[{ head: 'x', vals: it.xs }, { head: 'y', vals: it.ys }]} lit={lit} />
            </>
          ),
          steps: [
            {
              kind: 'num', label: TEXT.label1, rows: rows1, check: (v) => check1(it, v),
              intro: <p className="srn-ask"><Glued text={TEXT.ask1} /></p>,
              solved: <p className="srn-solved-ln"><Glued text={solved1(it)} /></p>,
            },
            {
              kind: 'num', label: TEXT.label2, rows: rows2, check: (v) => check2(it, v),
              intro: <p className="srn-ask"><Glued text={ask2(it)} /></p>,
              solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
            },
          ],
          lesson: TEXT.lesson,
        };
      }}
    />
  );
}
