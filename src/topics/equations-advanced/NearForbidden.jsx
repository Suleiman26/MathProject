'use client';
/* "ליד האסור" (qtypes ea-4-3-e): a chip of tab "תרגול נוסף" in chapter "4 — לינארית עם מכנה" (list ./more.jsx, MORE4; link
   …&type=ea-4-3-e). Head: columns of the value over the shared slider that only shows facts, uneven places (src/components/slide).
   Frame: ../statistics/more-run.jsx. Logic: ./near-forbidden.js. */
import React, { useRef } from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-sl2.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { SlideHead, Trail, useWalk } from '@/components/slide/SlideStep';
import ValueBars from '@/components/slide/ValueBars';
import { show } from '@/components/slide/slide-core';
import { Solved } from './b5-ui';
import { onceOnly, seenOf } from './sl2-kit';
import { makeDeck, TEXT, stops, slider, frame, line, trail, valueAt, head, ask1, rows1, check1, solved1, ask2, rows2, check2, solved2, step3, lesson } from './near-forbidden';

export default function NearForbidden() {
  const walk = useWalk(), mem = useRef(new Set());
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea sl2 sl2-near"
      view={(it, st) => {
        const open = !!st[2], s = slider(it, open), all = stops(it, open), { v, far } = walk.of(it.key, s.start);
        const got = open ? all : seenOf(s, far), y = valueAt(it, v);
        const p = `⁦x = ${show(it.p)}⁩`;
        return {
          title: TEXT.title,
          head: (
            <>
              <p className="srn-q"><Glued text={head(it)} /></p>
              <SlideHead sliders={[s]} value={v} line={line(it, v)} onChange={(x) => walk.go(it.key, all, s.start, x)}>
                <ValueBars
                  stops={all} here={v} seen={got} value={(x) => valueAt(it, x)} frame={frame(it)} line={{ at: open ? 4 : 3.5, text: p }}
                  alt={y === null ? `ב-x = ${v} אין ערך` : `ב-x = ${v} ערך השבר הוא ${y}`}
                />
              </SlideHead>
            </>
          ),
          steps: [
            { kind: 'num', label: TEXT.label1, intro: !st[0] && <><p className="srn-ask"><Glued text={ask1} /></p><Trail cols={trail(it, got)} here={v} label={TEXT.table} names={TEXT.names} again /></>, rows: rows1(it), check: onceOnly(mem.current, `${it.key}-1`, (x) => check1(it, x)), solved: <Solved text={solved1(it)} /> },
            { kind: 'num', label: TEXT.label2, intro: !st[1] && <p className="srn-ask sl2-ltr"><Glued text={ask2(it)} /></p>, rows: rows2, check: onceOnly(mem.current, `${it.key}-2`, (x) => check2(it, x)), solved: <Solved text={solved2(it)} /> },
            { kind: 'choice', ...step3(it) },
          ],
          lesson,
        };
      }}
    />
  );
}
