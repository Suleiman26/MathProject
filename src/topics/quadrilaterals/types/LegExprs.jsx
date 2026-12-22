'use client';
/* qtype qd-5-1-g "זוויות ליד שוק כביטויים" (chapter "טרפז", angles). Logic: ./leg-exprs.js */
import React from 'react';
import { QdRun, Done, box } from './qd-ui';
import { EqHead, known, eqStep } from './eq-ui';
import { TEXT, makeDeck } from './leg-exprs';

const view = (it, st) => {
  const n = st[1] ? 2 : st[0] ? 1 : 0;
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: <EqHead over={n === 2} text={it.text} fig={it.fig} h={it.h} veil={it.veil(n)} label={it.figLabel} />,
    steps: [
      eqStep(it, TEXT.label1),
      { kind: 'num', label: TEXT.label2, intro: known(it), rows: it.two.map((m) => box(`∢${m}`, '°')), check: it.check, solved: <Done text={it.done} line={it.line} cap="שתי הזוויות ליד אותה שוק" /> },
    ],
  };
};
export default function LegExprs() { return <QdRun makeDeck={makeDeck} view={view} cls="qde qdk-long" />; }
