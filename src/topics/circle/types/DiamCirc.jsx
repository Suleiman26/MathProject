'use client';
/* "נתון קוטר" (qtypes cir-3-1-c): chip of tab "תרגול נוסף" in chapter "3. היקף" (list ../more.jsx; link
   ?ch=3. היקף&sub=תרגול נוסף&type=cir-3-1-c). Frame: CircRun (./circ-ui.jsx). Logic: ./diam-circ.js */
import React from 'react';
import { CircRun, Pic, PI, CM, Head, Ask, Solved } from './circ-ui';
import { T314 } from './circ-kit';
import { makeDeck, TEXT, head, check1, check2, solved1, solved2 } from './diam-circ';

export default function DiamCirc() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <><Head text={head(it)} />{it.kind === 'D' ? <Pic showDiam dVal={it.g} /> : <Pic rVal={it.g} />}</>,
        steps: [
          { kind: 'num', label: TEXT.labels[0], rows: [{ name: 'ההיקף', unit: PI }], check: (v) => check1(it, v), solved: <Solved text={solved1(it)} /> },
          { kind: 'num', label: TEXT.labels[1], rows: [{ name: 'ההיקף', unit: CM }], check: (v) => check2(it, v), intro: <Ask text={T314} />, solved: <Solved text={solved2(it)} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
