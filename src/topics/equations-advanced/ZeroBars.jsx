'use client';
/* "איפה מתאפס?" (qtypes ea-2-2-f): a chip of tab "תרגול נוסף" in chapter "2 — פירוק לגורמים", group "משלימים מספרים" (list ./more.jsx,
   MORE2; link …&type=ea-2-2-f). Head: columns of the value over the shared slider that only shows facts (src/components/slide).
   Frame: ../statistics/more-run.jsx. Logic: ./zero-bars.js. */
import React, { useRef } from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-sl2.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { SlideHead, Trail, useWalk } from '@/components/slide/SlideStep';
import ValueBars from '@/components/slide/ValueBars';
import { valuesOf } from '@/components/slide/slide-core';
import { Solved, SlotIntro } from './b5-ui';
import { SIGNED } from './more-kit';
import { onceOnly, seenOf } from './sl2-kit';
import { makeDeck, TEXT, at, slider, frame, trail, head, ask1, rows1, check1, solved1, parts2, rows2, check2, solved2 } from './zero-bars';

export default function ZeroBars() {
  const walk = useWalk(), mem = useRef(new Set());
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea sl2"
      view={(it, st) => {
        const open = !!st[1], s = slider(it, open), all = valuesOf(s), { v, far } = walk.of(it.key, 0);
        const own = valuesOf(slider(it)), got = seenOf(slider(it), own.includes(far) ? far : own[own.length - 1]);
        const table = <Trail cols={trail(it, got)} here={v} label={TEXT.table} names={TEXT.names} again />;
        return {
          title: TEXT.title,
          head: (
            <>
              <p className="qea-eq"><Glued text={`[[${it.text}]]`} /></p>
              <p className="srn-q"><Glued text={head} /></p>
              <SlideHead sliders={[s]} value={v} onChange={(x) => walk.go(it.key, all, 0, x)}>
                <ValueBars stops={all} here={v} seen={open ? all : got} value={(x) => at(it, x)} frame={frame(it, open)} alt={`ב-x = ${v} ערך הטרינום הוא ${at(it, v)}`} />
              </SlideHead>
            </>
          ),
          steps: [
            { kind: 'num', label: TEXT.label1, intro: !st[0] && <><p className="srn-ask sl2-ltr"><Glued text={ask1(it)} /></p>{table}</>, rows: rows1, check: onceOnly(mem.current, `${it.key}-1`, (x) => check1(it, x, got)), solved: <Solved text={solved1(it)} /> },
            { kind: 'num', label: TEXT.label2, intro: !open && <SlotIntro line={TEXT.line2} lead={`${it.text} =`} parts={parts2} hint={SIGNED} />, rows: rows2, check: onceOnly(mem.current, `${it.key}-2`, (x) => check2(it, x)), solved: <Solved text={solved2(it)} /> },
          ],
          lesson: TEXT.lesson,
        };
      }}
    />
  );
}
