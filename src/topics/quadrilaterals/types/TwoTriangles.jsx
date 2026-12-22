'use client';
/* qtype qd-0-1-g "מרובע משני משולשים" (chapter "מהו מרובע"). Logic: ./two-triangles.js */
import React from 'react';
import { QdRun, Head, Done, box } from './qd-ui';
import { TEXT, H, makeDeck } from './two-triangles';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <Head text={it.text} fig={it.fig} h={H} veil={it.veil(st[1] ? 2 : st[0] ? 1 : 0)} label={it.figLabel} />,
  steps: [
    { kind: 'num', label: TEXT.label1, rows: [box('∢BCA', '°'), box('∢D', '°')], check: it.check1, solved: <Done text={it.done1} /> },
    { kind: 'num', label: TEXT.label2, rows: [box('∢A', '°'), box('∢C', '°')], check: it.check2, solved: <Done text={it.done2} line={it.line} /> },
  ],
});
export default function TwoTriangles() { return <QdRun makeDeck={makeDeck} view={view} />; }
