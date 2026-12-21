'use client';
/* "איפה הטעות בשטח?" (qtypes cir-4-1-b): chip of tab "תרגול נוסף" in chapter "4. שטח" (list ../more.jsx; link
   ?ch=4. שטח&sub=תרגול נוסף&type=cir-4-1-b). Frame: CircRun (./circ-ui.jsx). Logic: ./area-error.js */
import React from 'react';
import { CircRun, Pic, PI, Head, Lines, Solved } from './circ-ui';
import { makeDeck, TEXT, OPTS, head, lines, right, reason, check, solved } from './area-error';

export default function AreaError() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <><Pic showDiam dVal={it.d} /><Head text={head(it)} /><Lines items={lines(it)} /></>,
        steps: [
          { kind: 'choice', label: TEXT.labels[0], opts: OPTS, right: right(it), why: reason(it), wrong: reason(it) },
          ...(it.kind === 'NONE' ? [] : [{ kind: 'num', label: TEXT.labels[1], rows: [{ name: 'השטח', unit: PI }], check: (v) => check(it, v), solved: <Solved text={solved(it)} /> }]),
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
