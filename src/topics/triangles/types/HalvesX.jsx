'use client';
/* qtype tri-3-10-i "שני חצאים עם נעלם" (chapter 3, "הגובה לבסיס"): the parts of the base → the equation, x, the base. Logic: ./halves-x.js */
import React from 'react';
import { onceCheck } from '../../statistics/once-check';
import { Done, HOW, Head, Run, eqStep, mathRow } from './a4-kit.jsx';
import { CM } from './a4-kit.js';
import { TEXT, makeDeck } from './halves-x';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <Head text={it.text} fig={it.fig} veil={it.veil(HOW[st[1]])} label={it.figLabel} over={st[1] === 'done'} />,
  steps: [
    eqStep(it),
    { kind: 'num', label: TEXT.label2, rows: [mathRow('הבסיס [[BC]]', TEXT.row, CM)], check: (v) => onceCheck(it, 'base', v, it.check), solved: <Done text={it.solved} line={it.line} /> },
  ],
});
export default function HalvesX() { return <Run makeDeck={makeDeck} view={view} />; }
