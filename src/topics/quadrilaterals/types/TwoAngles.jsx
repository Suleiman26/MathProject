'use client';
/* qtype qd-5-1-a "רק שתי זוויות" (chapter "טרפז", angles). Logic: ./two-angles.js */
import React from 'react';
import { QdRun, Head, Done, box } from './qd-ui';
import { TEXT, makeDeck } from './two-angles';

const view = (it, st) => {
  const n = st[1] ? 2 : st[0] ? 1 : 0;
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: <Head text={it.text} fig={it.fig} h={it.h} veil={it.veil(n)} states={it.states(n)} label={it.figLabel} />,
    steps: [
      { kind: 'choice', label: TEXT.label1, ask: it.ask1, opts: it.opts, right: it.mate, why: it.why1, wrong: it.wrong1 },
      { kind: 'num', label: TEXT.label2, rows: it.miss.map((x) => box(`∢${x}`, '°')), check: it.check, solved: <Done text={it.done} line={it.line} /> },
    ],
  };
};
export default function TwoAngles() { return <QdRun makeDeck={makeDeck} view={view} cls="qdk-3" />; }
