'use client';
/* "הפרש שגדל" (qtypes ea-6-5-e): a chip of tab "תרגול נוסף" in chapter "6 — הכל יחד", group "ריבועים" (list ./more.jsx, MORE6; link
   …&type=ea-6-5-e). Head: the small square cut out of the big one, the shared slider that only shows facts and the table of the
   places passed (src/components/slide). Frame: ../statistics/more-run.jsx. Logic: ./growing-gap.js. */
import React, { useRef } from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-sl2.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { SlideHead, Trail, useWalk } from '@/components/slide/SlideStep';
import { valuesOf } from '@/components/slide/slide-core';
import SizedRects from '@/components/slide/SizedRects';
import { Solved } from './b5-ui';
import { onceOnly, seenOf } from './sl2-kit';
import { makeDeck, TEXT, slider, trail, line, head, gapAt, rows1, check1, solved1, ask2, rows2, check2, solved2, lesson } from './growing-gap';

function Pic({ it, x, max }) {
  const a = x + it.p, b = x + it.q, big = max + it.p;
  return (
    <SizedRects
      box={[big, big]} over={[a, a]} px={140} alt={`ריבוע שצלעו ${a}, ובפינה שלו ריבוע שצלעו ${b}`}
      rects={[{ x: 0, y: 0, w: a, h: a, tone: 'part' }, { x: 0, y: b, w: a, h: a - b, tone: 'none', text: gapAt(it, x) }, { x: 0, y: 0, w: b, h: b, tone: 'hole' }]}
      lens={[{ side: 't', from: 0, to: b, at: 0, t: b }, { side: 'b', from: 0, to: a, at: a, t: a }, { side: 'r', from: 0, to: a, at: a, t: a }]}
    />
  );
}
export default function GrowingGap() {
  const walk = useWalk(), mem = useRef(new Set());
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea sl2 sl2-gap"
      view={(it, st) => {
        const open = !!st[1], s = slider(it), { v, far } = walk.of(it.key, it.x0), got = seenOf(s, far);
        const table = (goal) => <Trail cols={trail(it, { far, goal, open })} here={v} label={TEXT.table} names={TEXT.names} />; // beside the box; step 2's stays there, so nothing moves at the end
        return {
          title: TEXT.title,
          head: (
            <>
              <p className="srn-q"><Glued text={head(it)} /></p>
              <SlideHead sliders={[s]} value={v} line={line(it, v)} onChange={(x) => walk.go(it.key, valuesOf(s), it.x0, x)}>
                <Pic it={it} x={v} max={s.max} />
              </SlideHead>
            </>
          ),
          steps: [
            { kind: 'num', label: TEXT.label1, intro: !st[0] && <><p className="srn-ask"><Glued text={TEXT.ask1} /></p>{table(false)}</>, rows: rows1, check: onceOnly(mem.current, `${it.key}-1`, (x) => check1(it, x, got)), solved: <Solved text={solved1(it)} /> },
            { kind: 'num', label: TEXT.label2, intro: <><p className="srn-ask sl2-ltr"><Glued text={ask2(it)} /></p>{table(true)}</>, rows: rows2, check: onceOnly(mem.current, `${it.key}-2`, (x) => check2(it, x)), solved: solved2(it).map((t) => <Solved key={t} text={t} />) },
          ],
          lesson: lesson(it),
        };
      }}
    />
  );
}
