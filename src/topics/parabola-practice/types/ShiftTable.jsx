'use client';
/* "טבלה שזזה" (qtypes pp-2-1-c): chip of tab "תרגול נוסף" in chapter "2. הזזות של פרבולה", group "הזזה אנכית"
   (list ../more.jsx; link ?ch=2. הזזות של פרבולה&sub=תרגול נוסף&type=pp-2-1-c). A table of values of y = ax^2, moved
   up / down: type the 5 new values, then choose a point outside the table on the moved parabola. Once step 1 is over
   a 2nd table with the new values (lit) comes under the first. Frame: PPRun (./pp-ui.jsx). Logic: ./shift-table.js */
import React from 'react';
import { PPRun, ValTable, Glued } from './pp-ui';
import { makeDeck, TEXT, rows, head1, head2, ask1, cap2, check, solved, ask2, wrong2, why2 } from './shift-table';

const ALL = [0, 1, 2, 3, 4];

export default function ShiftTable() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppt"
      view={(it, st) => {
        const moved = st[0] !== undefined && st[0] !== null;
        return {
          title: TEXT.title,
          head: (
            <>
              <p className="srn-story"><Glued text={head1(it)} /></p>
              <ValTable label="טבלת ערכים לפני ההזזה" rows={[{ head: 'x', vals: it.xs }, { head: 'y', vals: it.base }]} />
              <p className="srn-story"><Glued text={head2(it)} /></p>
              {moved && <ValTable cap={cap2(it)} label="טבלת ערכים אחרי ההזזה" rows={[{ head: 'x', vals: it.xs }, { head: 'y', vals: it.vals }]} lit={ALL} />}
            </>
          ),
          steps: [
            {
              kind: 'num', label: TEXT.label1, rows: rows(it), check: (v) => check(it, v),
              intro: <p className="srn-ask"><Glued text={ask1(it)} /></p>,
              solved: <p className="srn-solved-ln"><Glued text={solved(it)} /></p>,
            },
            { kind: 'choice', label: TEXT.label2, ask: ask2(it), opts: it.opts, right: 'right', why: why2(it), wrong: (said) => wrong2(it, said) },
          ],
          lesson: TEXT.lesson,
        };
      }}
    />
  );
}
