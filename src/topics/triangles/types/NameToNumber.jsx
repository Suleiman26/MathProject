'use client';
/* qtype tri-3-7-h "מהשם אל המספר" (chapter 3, "הגובה לבסיס"): three triangles, one number in each. Logic: ./name-to-number.js */
import React from 'react';
import '@/styles/qt-tri-a3.css';
import StepRun from '../../statistics/more-run';
import { onceCheck } from '../../statistics/once-check';
import { FigNum, Lines } from './a3-kit';
import { TEXT, makeDeck } from './name-to-number';

const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  steps: it.parts.map((p, i) => ({ kind: 'own', Comp: FigNum, props: {
    cls: p.unit === '°' ? 'tc-deg' : '', label: p.label, text: p.text, ask: p.ask, fig: p.fig, figLabel: p.figLabel, veil: p.veil, part: p.part, rows: [{ name: p.row, unit: p.unit }],
    check: (v) => onceCheck(p, 'n', v, p.check), solved: <Lines lines={[p.solved]} />, second: i > 0 } })),
});
export default function NameToNumber() { return <StepRun makeDeck={makeDeck} view={view} cls="tc tc-num" />; }
