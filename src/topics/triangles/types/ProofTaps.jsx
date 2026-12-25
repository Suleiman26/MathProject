'use client';
/* qtype tri-1-1-e "ההוכחה בשלוש לחיצות" (chapter 1): the proof of 180° with a parallel line, two taps and one reason. Logic: ./proof-taps.js.
   Styles: src/styles/qt-tri-b3.css (tb3-) */
import React from 'react';
import '@/styles/qt-tri-b3.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { geoTaps } from '@/components/geo/GeoTap';
import { angleBadge } from './AngleBadge';
import { AT, TEXT, makeDeck } from './proof-taps';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <><p className="tb3-note"><Glued text={TEXT.note} /></p><p className="srn-story tb3-story"><Glued text={TEXT.given} /></p></>,
  steps: [
    // once step 3 is answered, the triangle's own angle at A joins the two that were found: the three stand on the line
    geoTaps({ fig: it.fig, h: it.h, figLabel: it.figLabel, targets: it.targets, rounds: it.rounds, draw: angleBadge, hint: TEXT.hint, empty: TEXT.empty, over: st[1] ? { [AT.A]: 'tone-c' } : undefined }),
    { kind: 'choice', ...it.choice },
  ],
});
export default function ProofTaps() { return <StepRun makeDeck={makeDeck} view={view} cls="tb3 tb3-proof" />; }
