'use client';
/* qtype tri-3-4-a "זיהוי מהזוויות" (chapter 3, "הגדרות ותכונות"): the third angle, then which sides are equal. Logic: ./from-angles.js */
import React from 'react';
import '@/styles/qt-tri-a2.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { onceCheck } from '../../statistics/once-check';
import GeoFig from '@/components/geo/GeoFig';
import { Lines, Parts, Pick } from './a2-kit.jsx';
import { TEXT, makeDeck } from './from-angles';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: (
    <>
      <p className="srn-story tt-story"><Glued text={it.text} /></p>
      <Parts corners={it.corners(st[0])} label={it.partsLabel} />
    </>
  ),
  steps: [
    { kind: 'num', label: TEXT.label1, rows: it.rows, check: (v) => onceCheck(it, 'third', v, it.check), solved: <Lines lines={[it.solved]} /> },
    { kind: 'own', Comp: Pick, props: { step: it.two, before: st[0] === 'done', after: <GeoFig fig={it.fig} h="snug" label={it.figLabel} className="tt-after" /> } },
  ],
});
export default function FromAngles() { return <StepRun makeDeck={makeDeck} view={view} cls="tt tt-deg tt-eqs" />; }
