'use client';
/* "נכון או לא נכון" on the parts of a circle (qtypes cir-1-1-a): chip of tab "תרגול נוסף" in chapter "1. היכרות" (list
   ../more.jsx; link ?ch=1. היכרות&sub=תרגול נוסף&type=cir-1-1-a). Frame: CircRun (./circ-ui.jsx). Logic: ./parts-tf.js */
import React from 'react';
import { CircRun } from './circ-ui';
import { makeDeck, TEXT, OPTS, right } from './parts-tf';

export default function PartsTF() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: null,
        steps: it.claims.map((c, i) => ({ kind: 'choice', label: TEXT.labels[i], ask: `״${c.t}״`, opts: OPTS, right: right(c), why: c.why, wrong: c.why })),
        lesson: TEXT.lesson,
      })}
    />
  );
}
