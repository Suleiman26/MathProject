'use client';
/* qtype tri-3-8-g "סכום של 90 במשולש הקטן" (chapter 3, "הגובה לבסיס"): words → the equation, x, base and apex angle. Logic: ./sum-ninety.js */
import React from 'react';
import { onceCheck } from '../../statistics/once-check';
import { Done, HOW, Head, Run, eqStep } from './a4-kit.jsx';
import { TEXT, makeDeck } from './sum-ninety';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <Head text={it.text} fig={it.fig} veil={it.veil(HOW[st[1]])} label={it.figLabel} over={st[1] === 'done'} />,
  steps: [
    eqStep(it),
    { kind: 'num', label: TEXT.label2, rows: [{ name: 'זווית הבסיס', unit: '°' }, { name: 'זווית הראש', unit: '°' }], check: (v) => onceCheck(it, 'angles', v, it.check), solved: <Done text={it.solved} line={it.line} /> },
  ],
});
export default function SumNinety() { return <Run makeDeck={makeDeck} view={view} cls="te-deg te-long" />; }
