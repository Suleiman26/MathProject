'use client';
/* qtype qd-6-1-g "זוויות הדלתון כביטויים" (chapter "דלתון", angles). Logic: ./kite-exprs.js */
import React from 'react';
import { QdRun, Done, box } from './qd-ui';
import { EqHead, known, eqStep } from './eq-ui';
import { TEXT, makeDeck } from './kite-exprs';

const view = (it, st) => {
  const n = st[1] ? 2 : st[0] ? 1 : 0;
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: <EqHead over={n === 2} text={it.text} fig={it.fig} h={it.h} veil={it.veil(n)} label={it.figLabel} />,
    steps: [
      eqStep(it, TEXT.label1),
      { kind: 'num', label: TEXT.label2, intro: known(it), rows: [box('∢T', '°'), box('∢L', '°')], check: it.check, solved: <Done text={it.done} line={it.line} /> },
    ],
  };
};
export default function KiteExprs() { return <QdRun makeDeck={makeDeck} view={view} cls="qde qdk-long" />; }
