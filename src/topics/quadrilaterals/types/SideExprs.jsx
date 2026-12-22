'use client';
/* qtype qd-2-2-c "צלעות כביטויים" (chapter "מלבן"). Logic: ./side-exprs.js */
import React from 'react';
import { QdRun, Done } from './qd-ui';
import { heb } from './measures-ui';
import { CM, CM2 } from './measures';
import { EqHead, known, eqStep } from './eq-ui';
import { TEXT, makeDeck } from './side-exprs';

const view = (it, st) => {
  const n = st[1] ? 2 : st[0] ? 1 : 0;
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: <EqHead over={n === 2} text={it.text} fig={it.fig} h={it.h} veil={it.veil(n)} label={it.figLabel} />,
    steps: [
      eqStep(it, TEXT.label1),
      { kind: 'num', label: TEXT.label2, intro: known(it), rows: [heb('הצלע הארוכה', CM), heb('השטח', CM2)], check: it.check, solved: <Done text={it.done} /> },
    ],
  };
};
export default function SideExprs() { return <QdRun makeDeck={makeDeck} view={view} cls="qde" />; }
