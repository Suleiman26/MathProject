'use client';
/* qtype qd-6-1-h "דלתון משני משולשים" (chapter "דלתון", angles). Logic: ./kite-triangles.js */
import React from 'react';
import { QdRun, Head, Done, box } from './qd-ui';
import { TEXT, makeDeck } from './kite-triangles';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <Head text={it.text} fig={it.fig} h={it.h} veil={it.veil(st[1] ? 2 : st[0] ? 1 : 0)} label={it.figLabel} />,
  steps: [
    { kind: 'num', label: TEXT.label1, rows: [box('∢T', '°'), box('∢B', '°')], check: it.check1, solved: <Done text={it.done1} /> },
    { kind: 'num', label: TEXT.label2, rows: [box('∢R', '°')], check: it.check2, solved: <Done text={it.done2} line={it.line} /> },
  ],
});
export default function KiteTriangles() { return <QdRun makeDeck={makeDeck} view={view} />; }
