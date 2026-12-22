'use client';
/* "השביל של הקודקוד" (qtypes pp-1-1-f): chip of tab "תרגול נוסף" in chapter "1. השפעת מקדמים" (list ../more.jsx PP_MORE).
   Head: the shared slider that only shows facts, its parabola on the shared graph plane and the table of the places passed
   (src/components/slide); then a number step and a choice. Frame: PPRun (./pp-ui.jsx). Logic: ./vertex-trail.js.
   Styles: src/styles/qt-slide-3.css */
import React from 'react';
import '@/styles/qt-slide-3.css';
import { PPRun } from './pp-ui';
import { Q, Xy, Done } from './graph-parts';
import { SlideHead, Trail, useWalk } from '@/components/slide/SlideStep';
import SlidePad from '@/components/slide/SlidePad';
import { makeDeck, TEXT, STOPS, head, sliders, line, pic, trail, ask1, rows1, check1, solved1, ask2, opts2, wrong2, why2 } from './vertex-trail';

export default function VertexTrail() {
  const walk = useWalk();
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="sl3 sl3-trail"
      view={(it, st) => {
        const { v, far } = walk.of(it.key, it.start);
        const table = (again) => <Trail cols={trail(it, far)} here={v} label={TEXT.table} again={again} names={['b', 'x']} />;
        return {
          title: TEXT.title,
          head: (
            <>
              <Q t={head(it)} />
              <SlideHead sliders={sliders(it)} value={v} onChange={(b) => walk.go(it.key, STOPS, it.start, b)} line={line(it, v)}>
                <SlidePad p={pic(it, { v, far, end: !!st[1] })} />{table()}
              </SlideHead>
            </>
          ),
          steps: [
            { kind: 'num', label: TEXT.label1, intro: <><Xy t={ask1(it)} />{!st[0] && table(true)}</>, rows: rows1, check: (x) => check1(it, x), solved: <Done t={solved1(it)} /> },
            { kind: 'choice', label: TEXT.label2, ask: ask2, opts: opts2(it), right: 'stay', wrong: (k) => wrong2(it, k), why: why2(it) },
          ],
          lesson: TEXT.lesson,
        };
      }}
    />
  );
}
