'use client';
/* qtype qd-3-2-a "שטח בשתי דרכים" (chapter "מעוין", measures). Logic: ./two-ways.js */
import React from 'react';
import { QdRun, Head, Done, box } from './qd-ui';
import { heb, Tip } from './measures-ui';
import { CM, CM2 } from './measures';
import { TEXT, makeDeck } from './two-ways';

const view = (it, st) => {
  const n = st[1] ? 2 : st[0] ? 1 : 0, tip = <Tip text={TEXT.tip} />;
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: <Head text={it.text} fig={it.fig} h={it.h} veil={it.veil(n)} label={it.figLabel} />,
    steps: [
      { kind: 'num', label: TEXT.label1, intro: it.byH ? null : tip, rows: [heb('השטח', CM2)], check: it.check1, solved: <Done text={it.done1} /> },
      { kind: 'num', label: it.byH ? TEXT.label2h : TEXT.label2d, intro: it.byH ? tip : null, rows: [it.byH ? heb('הגובה', CM) : box(it.qn, CM)], check: it.check2, solved: <Done text={it.done2} /> },
    ],
  };
};
export default function TwoWays() { return <QdRun cls="qdm-w" makeDeck={makeDeck} view={view} />; }
