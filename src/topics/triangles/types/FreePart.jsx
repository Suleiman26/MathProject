'use client';
/* qtype tri-4-1-f "הנתון שמקבלים בחינם" (chapter 4): tap the equality nobody wrote, then the congruence theorem. Logic: ./free-part.js.
   Styles: src/styles/qt-tri-b3.css (tb3-) */
import React from 'react';
import '@/styles/qt-tri-b3.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { geoTap } from '@/components/geo/GeoTap';
import { angleBadge } from './AngleBadge';
import { TEXT, makeDeck } from './free-part';

const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <div className="tb3-given"><p><Glued text={it.goal} /></p><p><Glued text={it.intro} /></p></div>,
  steps: [geoTap({ ...it.tap, fig: it.fig, h: it.h, figLabel: it.figLabel, draw: angleBadge }), { kind: 'choice', ...it.choice }],
});
export default function FreePart() { return <StepRun makeDeck={makeDeck} view={view} cls="tb3 tb3-free" />; }
