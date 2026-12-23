'use client';
/* qtype tri-1-1-e "ההוכחה בשלוש לחיצות" (chapter 1): the proof of 180° with a parallel line, two taps and one reason. Logic: ./proof-taps.js.
   Styles: src/styles/qt-tri-b3.css (tb3-) */
import React from 'react';
import '@/styles/qt-tri-b3.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { geoTap } from '@/components/geo/GeoTap';
import { angleBadge } from './AngleBadge';
import { TEXT, makeDeck } from './proof-taps';

const tap = ({ label, ask, fig, h, figLabel, targets, states, right, msg, solved }, bring) => geoTap({ label, ask, fig, h, figLabel, targets, states, right, msg, solved, bring, draw: angleBadge, hint: TEXT.hint, empty: TEXT.empty });
const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <><p className="tb3-note"><Glued text={TEXT.note} /></p><p className="srn-story tb3-story"><Glued text={TEXT.given} /></p></>,
  steps: [tap(it.one, false), tap(it.two, true), { kind: 'choice', ...it.choice }],
});
export default function ProofTaps() { return <StepRun makeDeck={makeDeck} view={view} cls="tb3" />; }
