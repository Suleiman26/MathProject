'use client';
/* qtype qd-4-3-a "צלע מתוך ההיקף" (chapter "מקבילית", measures). Logic: ./other-side.js */
import React from 'react';
import { QdRun, Head, Done, box } from './qd-ui';
import { heb, Tip } from './measures-ui';
import { CM, CM2 } from './measures';
import { TEXT, makeDeck } from './other-side';

const view = (it, st) => {
  const n = st[1] ? 2 : st[0] ? 1 : 0;
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: <Head text={it.text} fig={it.fig} h={it.h} veil={it.veil(n)} states={it.states(n)} label={it.figLabel(n)} />,
    steps: [
      { kind: 'num', label: TEXT.label1, rows: [box('BC', CM)], check: it.check1, solved: <Done text={it.done1} /> },
      { kind: 'num', label: TEXT.label2, intro: <Tip text={it.intro} />, rows: [heb('השטח', CM2)], check: it.check2, solved: <Done text={it.done2} /> },
    ],
  };
};
export default function OtherSide() { return <QdRun makeDeck={makeDeck} view={view} />; }
