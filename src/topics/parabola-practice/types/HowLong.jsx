'use client';
/* "כמה זמן?" (qtypes pp-10-1-f): chip of tab "תרגול נוסף" in chapter "10. חיוביות/שליליות" (list ../more.jsx PP_MORE; link
   ?ch=10. חיוביות/שליליות&sub=תרגול נוסף&type=pp-10-1-f). Frame: PPRun (./pp-ui.jsx); step 1: the shared number line as a time
   axis (src/components/line), step 2: one number box. Logic: ./how-long.js */
import React from 'react';
import '@/styles/qt-pp-5.css';
import { lineStep } from '@/components/line/LineStep';
import { PPRun, Glued } from './pp-ui';
import { makeDeck, STORY, spec1, rows2, check2, solved2, TEXT } from './how-long';

export default function HowLong() {
  return (
    <PPRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={STORY[it.story].head} /></p>
            <p className="pp5-f" dir="ltr"><Glued text={`[[${it.text}]]`} /></p>
            <p className="srn-q"><Glued text={STORY[it.story].q} /></p>
          </>
        ),
        steps: [
          lineStep(spec1(it)),
          { kind: 'num', label: TEXT.labels[1], rows: rows2(it), check: (v) => check2(it, v), solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p> },
        ],
        lesson: TEXT.lesson[it.out ? 'OUT' : 'IN'],
      })}
    />
  );
}
