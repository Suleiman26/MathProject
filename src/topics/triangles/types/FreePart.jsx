'use client';
/* qtype tri-4-1-f "הנתון שמקבלים בחינם" (chapter 4): tap the equality nobody wrote, then the congruence theorem. Logic: ./free-part.js.
   The head says which two triangles are to be proved congruent (board #244), in the look of tri-4-1-c. Styles: src/styles/qt-tri-b3.css (tb3-), the panel qt-tri-a3.css (tc-given) */
import React from 'react';
import '@/styles/qt-tri-a3.css';
import '@/styles/qt-tri-b3.css';
import StepRun from '../../statistics/more-run';
import { geoTap } from '@/components/geo/GeoTap';
import { Given } from './a3-kit';
import { angleBadge } from './AngleBadge';
import { TEXT, makeDeck } from './free-part';

const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <Given tag={TEXT.goal} title={it.goal} sub={it.intro} />,
  steps: [geoTap({ ...it.tap, fig: it.fig, h: it.h, figLabel: it.figLabel, draw: angleBadge }), { kind: 'choice', ...it.choice }],
});
export default function FreePart() { return <StepRun makeDeck={makeDeck} view={view} cls="tb3 tb3-free" />; }
