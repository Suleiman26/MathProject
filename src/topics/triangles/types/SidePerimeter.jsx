'use client';
/* qtype tri-3-11-h "היקף נתון" (chapter 3, equilateral): the perimeter → an equation with brackets, x, the side. Logic: ./side-perimeter.js */
import React from 'react';
import { onceCheck } from '../../statistics/once-check';
import { Done, HOW, Head, Run, eqStep } from './a4-kit.jsx';
import { CM } from './a4-kit.js';
import { TEXT, makeDeck } from './side-perimeter';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <Head text={it.text} fig={it.fig} veil={it.veil(HOW[st[1]])} label={it.figLabel} over={st[1] === 'done'} />,
  steps: [
    eqStep(it),
    { kind: 'num', label: TEXT.label2, rows: [{ name: TEXT.row, unit: CM }], check: (v) => onceCheck(it, 'side', v, it.check), solved: <Done text={it.solved} line={it.line} /> },
  ],
});
export default function SidePerimeter() { return <Run makeDeck={makeDeck} view={view} />; }
