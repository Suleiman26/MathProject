'use client';
/* qtype tri-3-5-b "שוק מתוך היקף" (chapter 3, "הגדרות ותכונות"): EqStep = pick the equation, solve it in EqBox. Logic: ./leg-perimeter.js */
import React from 'react';
import '@/styles/qt-tri-more.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import GeoFig from '@/components/geo/GeoFig';
import { EqStep } from '@/components/geo/steps';
import { TEXT, makeDeck } from './leg-perimeter';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: (
    <>
      <p className="srn-story tm-story"><Glued text={it.text} /></p>
      <GeoFig fig={it.fig} h="snug" veil={it.veil(!!st[0])} label={it.figLabel} />
    </>
  ),
  steps: [{ kind: 'own', Comp: EqStep, props: { label: TEXT.label, ask: it.ask, pick: it.pick, equation: it.equation, answer: it.answer, solvedText: it.solvedText } }],
});
export default function LegPerimeter() { return <StepRun makeDeck={makeDeck} view={view} cls="tm" />; }
