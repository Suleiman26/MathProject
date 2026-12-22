'use client';
/* "בלי מספר חופשי" (qtypes ea-7-3-d): a chip of tab "תרגול נוסף" in chapter "6 — הכל יחד", group "ריבועים" (list ./more.jsx, MORE6; link
   …&type=ea-7-3-d). Head: the equation with the slider's c, the arranged equation under it, and the table of the places passed
   (src/components/slide). Frame: ../statistics/more-run.jsx. Logic: ./no-free.js. */
import React, { useRef } from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-sl2.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { M } from '../new/rich';
import { SlideHead, Trail, useWalk } from '@/components/slide/SlideStep';
import { valuesOf } from '@/components/slide/slide-core';
import { Solved } from './b5-ui';
import { onceOnly } from './sl2-kit';
import { makeDeck, TEXT, slider, left, line, trail, head, rows1, check1, solved1, ask2, rows2, check2, solved2, lesson } from './no-free';

export default function NoFree() {
  const walk = useWalk(), mem = useRef(new Set());
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea sl2"
      view={(it, st) => {
        const open = !!st[1], s = slider(it, open), { v, far } = walk.of(it.key, s.start);
        const table = <Trail cols={trail(it, { v, far, open })} here={v} label={TEXT.table} names={TEXT.names} />; // one table only: beside the box of step 1, under the slider once the exercise is over
        return {
          title: TEXT.title,
          head: (
            <>
              <p className="srn-q"><Glued text={head} /></p>
              <SlideHead sliders={[s]} value={v} line={line(it, v)} onChange={(x) => walk.go(it.key, valuesOf(s), s.start, x)}>
                <p className="qsl-line is-math sl2-eq" dir="ltr"><M s={`${left(it)} =`} /> <b className="qsl-hot"><M s={String(v)} /></b></p>
                <p className="sl2-cap">{TEXT.sorted}</p>
              </SlideHead>
              {open && table}
            </>
          ),
          steps: [
            { kind: 'num', label: TEXT.label1, intro: !st[0] && <><p className="srn-ask sl2-ltr"><Glued text={TEXT.ask1} /></p>{table}</>, rows: rows1, check: onceOnly(mem.current, `${it.key}-1`, (x) => check1(it, x)), solved: <Solved text={solved1(it)} /> },
            { kind: 'num', label: TEXT.label2, intro: <p className="srn-ask sl2-ltr"><Glued text={ask2(it)} /></p>, rows: rows2, check: onceOnly(mem.current, `${it.key}-2`, (x) => check2(it, x)), solved: <Solved text={solved2(it)} /> },
          ],
          lesson,
        };
      }}
    />
  );
}
