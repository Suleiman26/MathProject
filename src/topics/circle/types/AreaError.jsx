'use client';
/* "איפה הטעות בשטח?" (qtypes cir-4-1-b): chip of tab "תרגול נוסף" in chapter "4. שטח" (list ../more.jsx; link
   ?ch=4. שטח&sub=תרגול נוסף&type=cir-4-1-b). Step 1 tap the wrong line itself (the shared tap-a-line step: lineStep of
   equations-advanced/more-kit.js), step 2 the right area. Frame: CircRun (./circ-ui.jsx). Logic: ./area-error.js */
import React from 'react';
import { lineStep, oneDeck } from '../../equations-advanced/more-kit';
import { CircRun, Pic, PI, Head, Solved } from './circ-ui';
import { makeDeck, TEXT, head, check, solved } from './area-error';

const deck = oneDeck(makeDeck);

export default function AreaError() {
  return (
    <CircRun
      makeDeck={deck}
      view={(it) => ({
        title: TEXT.title,
        head: <><Pic showDiam dVal={it.d} /><Head text={head(it)} /></>,
        steps: [
          lineStep(it),
          { kind: 'num', label: TEXT.label2, rows: [{ name: 'השטח', unit: PI }], check: (v) => check(it, v), solved: <Solved text={solved(it)} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
