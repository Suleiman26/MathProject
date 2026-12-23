'use client';
/* qtype qd-0-1-a "זוויות כביטויים" (chapter "מהו מרובע"). Logic: ./angle-exprs.js */
import React from 'react';
import { QdRun, Done } from './qd-ui';
import { EqHead, known, eqStep, degBox } from './eq-ui';
import { TEXT, makeDeck } from './angle-exprs';

const view = (it, st) => {
  const n = st[1] ? 2 : st[0] ? 1 : 0;
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: <EqHead over={n === 2} text={it.text} fig={it.fig} h={it.h} veil={it.veil(n)} label={it.figLabel} />,
    steps: [
      eqStep(it, TEXT.label1),
      { kind: 'num', label: TEXT.label2, intro: known(it), rows: [degBox('הגדולה ביותר'), degBox('הקטנה ביותר')], check: it.check, solved: <Done text={it.done} line={it.line} /> },
    ],
  };
};
export default function AngleExprs() { return <QdRun makeDeck={makeDeck} view={view} cls="qde" />; }
