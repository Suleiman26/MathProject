'use client';
/* "סרט סביב עוגה" (qtypes cir-3-1-g): chip of tab "תרגול נוסף" in chapter "3. היקף" (list ../more.jsx; link
   ?ch=3. היקף&sub=תרגול נוסף&type=cir-3-1-g). Frame: CircRun (./circ-ui.jsx). Logic: ./ribbon.js */
import React from 'react';
import { CircRun, Pic, Head, Note, Solved } from './circ-ui';
import { T314 } from './circ-kit';
import { makeDeck, TEXT, STORY, head, check1, check2, solved1, solved2 } from './ribbon';

export default function Ribbon() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => {
        const unit = STORY[it.kind].unit;
        return {
          title: TEXT.title,
          head: <><Head text={head(it)} /><Note text={T314} />{it.by === 'D' ? <Pic showDiam dVal={it.d} /> : <Pic rVal={it.d / 2} />}</>,
          steps: [
            { kind: 'num', label: TEXT.labels[0], rows: [{ name: 'ההיקף', unit }], check: (v) => check1(it, v), solved: <Solved text={solved1(it)} /> },
            { kind: 'num', label: TEXT.labels[1], rows: [{ name: 'האורך', unit }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} /> },
          ],
          lesson: TEXT.lesson,
        };
      }}
    />
  );
}
