'use client';
/* "פיצה גדולה או שתיים קטנות?" (qtypes cir-4-1-a): chip of tab "תרגול נוסף" in chapter "4. שטח" (list ../more.jsx;
   link ?ch=4. שטח&sub=תרגול נוסף&type=cir-4-1-a). Words only (two circles side by side would be a new drawing).
   Frame: CircRun (./circ-ui.jsx). Logic: ./pizza.js */
import React from 'react';
import { CircRun, PI, Head, Solved } from './circ-ui';
import { makeDeck, TEXT, ROWS, OPTS, head, check, solved, compare } from './pizza';

const rows = ROWS.map((name) => ({ name, unit: PI }));
export default function Pizza() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <Head text={head(it)} />,
        steps: [
          { kind: 'num', label: TEXT.labels[0], rows, check: (v) => check(it, v), solved: <Solved text={solved(it)} /> },
          { kind: 'choice', label: TEXT.labels[1], opts: OPTS, right: it.kind, why: compare(it), wrong: compare(it) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
