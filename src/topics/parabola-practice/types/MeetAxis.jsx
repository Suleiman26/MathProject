'use client';
/* "כמה פעמים פוגשת?" (qtypes pp-2-1-b): chip of tab "תרגול נוסף" in chapter "2. הזזות של פרבולה", group "הזזה אנכית"
   (list ../more.jsx; link ?ch=2. הזזות של פרבולה&sub=תרגול נוסף&type=pp-2-1-b). A drawn parabola is moved up / down:
   type the y of its lowest / highest point, then choose how many points it shares with the x-axis. Once step 2 is
   over the picture shows the moved parabola. Frame: PPRun (./pp-kit.jsx). Logic: ./meet-axis.js */
import React from 'react';
import { PPRun, GraphHead, Glued } from './pp-kit';
import { makeDeck, TEXT, COUNT_OPTS, rows, label1, head, ask1, check, solved, countLine, lesson, graph } from './meet-axis';

export default function MeetAxis() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppd"
      view={(it, st) => {
        const moved = st[1] !== undefined && st[1] !== null;
        return {
          title: TEXT.title,
          head: (
            <>
              <p className="srn-story"><Glued text={head(it)} /></p>
              <GraphHead g={graph(it, moved)} />
              {moved && <p className="ppk-cap"><Glued text="בגרף: הפרבולה אחרי ההזזה" /></p>}
            </>
          ),
          steps: [
            {
              kind: 'num', label: label1(it), rows, check: (v) => check(it, v),
              intro: <p className="srn-ask"><Glued text={ask1(it)} /></p>,
              solved: <p className="srn-solved-ln"><Glued text={solved(it)} /></p>,
            },
            { kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: COUNT_OPTS, wide: true, right: it.ans, why: countLine(it), wrong: countLine(it) },
          ],
          lesson: lesson(it),
        };
      }}
    />
  );
}
