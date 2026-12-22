'use client';
/* "דרך שתי נקודות" (qtypes pp-1-1-d): chip of tab "תרגול נוסף" in chapter "1. השפעת מקדמים" (list ../more.jsx PP_MORE).
   Step 1: the shared slider step with two sliders (src/components/slide, onceStep) on the shared graph plane; step 2: a number box.
   Frame: PPRun (./pp-ui.jsx). Logic: ./two-coefs.js. Styles: src/styles/qt-slide-3.css */
import React from 'react';
import '@/styles/qt-slide-3.css';
import { PPRun } from './pp-ui';
import { Xy, Done } from './graph-parts';
import { onceStep } from '@/components/slide/OnceSlide';
import SlidePad from '@/components/slide/SlidePad';
import { makeDeck, TEXT, spec, ask1, ask2, rows2, check2, solved2 } from './two-coefs';

export default function TwoCoefs() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="sl3 sl3-two"
      view={(it, st) => {
        const { pic, ...set } = spec(it);
        return {
          title: TEXT.title,
          steps: [
            onceStep({ ...set, label: TEXT.label1, ask: ask1(it), stage: (view) => <SlidePad p={pic(view)} />, free: !!st[1] }),
            { kind: 'num', label: TEXT.label2, intro: <Xy t={ask2(it)} />, rows: rows2, check: (v) => check2(it, v), solved: <Done t={solved2(it)} /> },
          ],
          lesson: TEXT.lesson,
        };
      }}
    />
  );
}
