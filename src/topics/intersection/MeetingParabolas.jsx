'use client';
/* "פרבולה שזזה" (qtypes ix-3-2-d; link ?ch=3. פרבולה–פרבולה&sub=תרגול נוסף&type=ix-3-2-d). Step 1: the shared slider step (src/components/slide, onceStep)
   on the shared graph plane; step 2: a choice; then the slider moves freely. Logic: ./meeting-parabolas.js. Frame: ./more-ui.jsx.
   Styles: src/styles/qt-slide-3.css */
import React from 'react';
import '@/styles/qt-slide-3.css';
import { IxRun } from './more-ui';
import { onceStep } from '@/components/slide/OnceSlide';
import SlidePad from '@/components/slide/SlidePad';
import { deck, TEXT, spec, ask1, wrong2, why2 } from './meeting-parabolas';

const deal = () => deck();

export default function MeetingParabolas() {
  return (
    <IxRun
      makeDeck={deal}
      cls="sl3 sl3-range"
      view={(it, st) => {
        const { pic, ...set } = spec(it);
        return {
          title: TEXT.title,
          steps: [
            onceStep({ ...set, label: TEXT.label1, ask: ask1(it), stage: (view) => <SlidePad p={pic(view)} />, free: !!st[1] }),
            { kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: it.opts, right: it.right, wrong: (k) => wrong2(it, k), why: why2(it) },
          ],
          lesson: TEXT.lesson,
        };
      }}
    />
  );
}
