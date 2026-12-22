'use client';
/* qtype tri-3-9-a "ממלאים את כל הציור" (chapter 3, "הגובה לבסיס"): one FillStep of the geometry kit. Logic: ./fill-figure.js */
import React from 'react';
import '@/styles/qt-tri-more.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { FillStep } from '@/components/geo/steps';
import { TEXT, makeDeck } from './fill-figure';

const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <p className="srn-story tm-story"><Glued text={it.text} /></p>,
  steps: [{ kind: 'own', Comp: FillStep, props: { label: TEXT.label, fig: it.fig, h: 'snug', figLabel: it.figLabel, parts: it.parts } }],
});
export default function FillFigure() { return <StepRun makeDeck={makeDeck} view={view} cls="tm" />; }
