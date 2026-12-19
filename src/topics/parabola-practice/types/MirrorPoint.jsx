'use client';
/* "הנקודה במראה" (qtypes pp-3-1-b): chip of tab "תרגול נוסף" in chapter "3. ציר סימטריה" (list ../more.jsx PP_MORE;
   link ?ch=3. ציר סימטריה&sub=תרגול נוסף&type=pp-3-1-b). The axis and one point: type its twin.
   Frame: PPRun (./pp-ui.jsx). Logic: ./mirror-point.js */
import React from 'react';
import { PPRun, Glued } from './pp-ui';
import { makeDeck, TEXT, rows, head, check, solved } from './mirror-point';

export default function MirrorPoint() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppr"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-story ppk-q"><Glued text={head(it)} /></p>,
        steps: [
          { kind: 'num', label: TEXT.label1, rows, check: (v) => check(it, v), solved: <p className="srn-solved-ln"><Glued text={solved(it)} /></p> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
