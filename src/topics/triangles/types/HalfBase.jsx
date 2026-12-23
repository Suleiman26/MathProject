'use client';
/* qtype tri-3-10-g "היקף מחצי בסיס" (chapter 3, "הגובה לבסיס"): the base, then the perimeter or the leg. Logic: ./half-base.js */
import React from 'react';
import '@/styles/qt-tri-a3.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { onceCheck } from '../../statistics/once-check';
import GeoFig from '@/components/geo/GeoFig';
import { Lines } from './a3-kit';
import { TEXT, makeDeck } from './half-base';

const veilOf = (it, st) => {
  const w = (s) => (s === 'done' ? 'found' : 'shown'), v = { [it.partBase]: st[0] ? w(st[0]) : 'ask' };
  if (!st[0]) v[it.other] = 'hide';                             // the other half shows once the base is found
  if (it.kind === 'leg') v[it.partLeg] = st[1] ? w(st[1]) : st[0] ? 'ask' : 'wait';
  return v;
};
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: (
    <>
      <p className="srn-story tc-story"><Glued text={it.text} /></p>
      <GeoFig fig={it.fig} h="snug" veil={veilOf(it, st)} label={it.figLabel} />
    </>
  ),
  steps: [
    { kind: 'num', label: TEXT.label1, rows: it.rows1, check: (v) => onceCheck(it, 'base', v, it.check1), solved: <Lines lines={[it.solved1]} /> },
    { kind: 'num', label: it.label2, rows: it.rows2, check: (v) => onceCheck(it, 'two', v, it.check2), solved: <Lines lines={it.solved2} /> },
  ],
});
export default function HalfBase() { return <StepRun makeDeck={makeDeck} view={view} cls="tc tc-num" />; }
