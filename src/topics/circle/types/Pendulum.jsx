'use client';
/* "מטוטלת" (qtypes cir-5-1-a): chip of tab "תרגול נוסף" in chapter "5. קשת" (list ../more.jsx; link
   ?ch=5. קשת&sub=תרגול נוסף&type=cir-5-1-a). Frame: CircRun; picture: the chapter's own sector (./circ-ui.jsx).
   Logic: ./pendulum.js */
import React from 'react';
import { CircRun, Pic, PI, CM, Head, Ask, Solved } from './circ-ui';
import { T314 } from './circ-kit';
import { makeDeck, TEXT, head, check1, check2, solved1, solved2 } from './pendulum';

export default function Pendulum() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title[it.story],
        head: <><Head text={head(it)} /><Pic rVal={it.r} arcHighlight={[0, it.deg]} sectorAngle={it.deg} sectorColor="rgba(3,105,161,0.06)" label={`${it.deg}°`} /></>,
        steps: [
          { kind: 'num', label: TEXT.labels[it.kind][0], rows: [{ name: TEXT.rows[0], unit: PI }], check: (v) => check1(it, v), solved: <Solved text={solved1(it)} /> },
          { kind: 'num', label: TEXT.labels[it.kind][1], rows: [{ name: TEXT.rows[1], unit: CM }], check: (v) => check2(it, v), intro: <Ask text={T314} />, solved: <Solved text={solved2(it)} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
