'use client';
/* qtype tri-3-7-a "תכונה אחת נותנת שלוש" (chapter 3, "הגובה לבסיס"): a FillStep, then what is sure in another triangle.
   Logic: ./one-gives-three.js */
import React from 'react';
import '@/styles/qt-tri-a3.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { FillStep } from '@/components/geo/steps';
import GeoFig from '@/components/geo/GeoFig';
import { ChoiceFig } from './a3-kit';
import { TEXT, makeDeck } from './one-gives-three';

const view = ({ one, two }, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <p className="srn-story tc-story"><Glued text={one.text} /></p>,
  steps: [
    { kind: 'own', Comp: FillStep, props: { label: TEXT.label1, fig: one.fig, h: 'snug', figLabel: one.figLabel, parts: one.parts, hint: TEXT.hint } },
    { kind: 'own', Comp: ChoiceFig, props: { step: { label: TEXT.label2, ...two }, last: true, before: st[0] === 'done', second: true,
      head: <p className="srn-story tc-story"><Glued text={two.text} /></p>,
      after: <GeoFig fig={two.fig} h="snug" label={two.figLabel} className="tc-after" /> } },
  ],
});
export default function OneGivesThree() { return <StepRun makeDeck={makeDeck} view={view} cls="tc tc-two" />; }
