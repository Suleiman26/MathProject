'use client';
/* qtype tri-3-7-g "מהשם אל הסימון" (chapter 3, "הגובה לבסיס"): name → equality, equality → name. Logic: ./name-to-mark.js */
import React from 'react';
import '@/styles/qt-tri-a3.css';
import StepRun from '../../statistics/more-run';
import GeoFig from '@/components/geo/GeoFig';
import { ChoiceFig, Given } from './a3-kit';
import SketchPad from './SketchPad';
import { TEXT, makeDeck } from './name-to-mark';

const part = (p, label, more) => ({ kind: 'own', Comp: ChoiceFig, props: { step: { label, ...p },
  head: (res) => <><Given tag={TEXT.given} title={p.title} sub={p.sub} /><SketchPad l={p.l} answered={!!res} /></>, after: <GeoFig fig={p.fig} h="snug" label={p.figLabel} className="tc-after" />, ...more } });
const view = ({ one, two }, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  steps: [part(one, TEXT.label1), part(two, TEXT.label2, { last: true, before: !!(st[0] && st[0].ok), second: true })],
});
export default function NameToMark() { return <StepRun makeDeck={makeDeck} view={view} cls="tc tc-two" />; }
