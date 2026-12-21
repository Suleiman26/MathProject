'use client';
/* "מתי הישרים לא נפגשים?" (qtypes ix-1-1-g; link ?ch=1. ישר–ישר&sub=תרגול נוסף&type=ix-1-1-g).
   Logic: ./no-meet.js. Frame and look: ./more-ui.jsx. */
import React from 'react';
import { IxRun, P, Ltr, Solved } from './more-ui';
import { makeDeck, TEXT, head, rows1, check1, solved1, intro2, rows2, check2, solved2 } from './no-meet';

const deck = () => makeDeck();

export default function NoMeet() {
  return (
    <IxRun
      makeDeck={deck}
      view={(it) => ({
        title: TEXT.title,
        head: <P t={head(it)} />,
        steps: [
          { kind: 'num', label: TEXT.label1, intro: <Ltr t={TEXT.intro1} />, rows: rows1(), check: (v) => check1(it, v), solved: <Solved t={solved1(it)} /> },
          { kind: 'num', label: TEXT.label2, intro: <Ltr t={intro2(it)} />, rows: rows2(), check: (v) => check2(it, v), solved: <Solved t={solved2(it)} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
