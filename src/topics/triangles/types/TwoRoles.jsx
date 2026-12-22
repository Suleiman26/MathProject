'use client';
/* qtype tri-3-1-d "קטע אחד, שני תפקידים" (chapter 3, right triangle): tap the hypotenuse of the coloured triangle, twice; then one
   segment in two triangles. Logic: ./two-roles.js. Styles: src/styles/qt-tri-b3.css (tb3-) */
import React from 'react';
import '@/styles/qt-tri-b3.css';
import StepRun from '../../statistics/more-run';
import GeoFig from '@/components/geo/GeoFig';
import { geoTaps } from '@/components/geo/GeoTap';
import { TEXT, makeDeck } from './two-roles';

const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <p className="tb3-note">{TEXT.note}</p>,
  steps: [
    geoTaps({ fig: it.rounds[0].fig, h: it.h, figLabel: it.figLabel, targets: it.rounds[0].targets, hint: TEXT.hint, empty: TEXT.empty, rounds: it.rounds }),
    { kind: 'choice', ...it.choice, intro: <GeoFig fig={it.last.fig} h={it.h} states={it.last.states} label={`${it.figLabel}. הקטע ${it.asked} מודגש`} /> },
  ],
});
export default function TwoRoles() { return <StepRun makeDeck={makeDeck} view={view} cls="tb3 tb3-roles" />; }
