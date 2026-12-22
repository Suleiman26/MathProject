'use client';
/* qtype tri-3-9-c "חוצה זווית שאינו גובה" (chapter 3, "הגובה לבסיס"): three angles, then a judgement. Logic: ./bisector-altitude.js */
import React from 'react';
import '@/styles/qt-tri-a3.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { FillStep } from '@/components/geo/steps';
import { ChoiceFig } from './a3-kit';
import { TEXT, makeDeck } from './bisector-altitude';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <p className="srn-story tc-story"><Glued text={it.text} /></p>,
  steps: [
    { kind: 'own', Comp: FillStep, props: { label: TEXT.label1, fig: it.fig, h: 'snug', figLabel: it.figLabel, parts: it.parts, hint: TEXT.hint } },
    { kind: 'own', Comp: ChoiceFig, props: { step: { label: TEXT.label2, ...it.two }, last: true, before: st[0] === 'done', second: true } },
  ],
});
export default function BisectorAltitude() { return <StepRun makeDeck={makeDeck} view={view} cls="tc tc-yes" />; }
