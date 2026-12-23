'use client';
/* qtype tri-3-11-c "משולשים צמודים" (chapter 3, "שווה צלעות"): the four angles typed in the drawing (the kit's FillStep), then the perimeter.
   Logic: ./joined.js */
import React from 'react';
import '@/styles/qt-tri-a3.css';
import '@/styles/qt-tri-a5.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { onceCheck } from '../../statistics/once-check';
import { FillStep } from '@/components/geo/steps';
import { FigNum, Lines } from './a3-kit';
import { CM, TEXT, makeDeck } from './joined';

const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <p className="srn-story tc-story"><Glued text={it.text} /></p>,
  steps: [
    { kind: 'own', Comp: FillStep, props: { label: TEXT.label1, fig: it.fig, h: 'snug', figLabel: it.figLabel, parts: it.parts, hint: TEXT.hint } },
    { kind: 'own', Comp: FigNum, props: { label: TEXT.label2, text: it.text2, ask: it.ask2, fig: it.fig2, figLabel: it.figLabel2, veil: {}, part: null, rows: [{ name: 'ההיקף', unit: CM }], check: (v) => onceCheck(it, 'p', v, it.check), solved: <Lines lines={[it.solved]} />, second: true } },
  ],
});
export default function Joined() { return <StepRun makeDeck={makeDeck} view={view} cls="tc tc-num tg tg-join" />; }
