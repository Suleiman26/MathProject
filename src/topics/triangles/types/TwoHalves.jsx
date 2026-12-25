'use client';
/* qtype tri-3-10-h "שטח משני חצאים" (chapter 3, "הגובה לבסיס"): the area of a half, of the whole, and back to a length. Logic: ./two-halves.js */
import React from 'react';
import '@/styles/qt-tri-a3.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { onceCheck } from '../../statistics/once-check';
import OwnEq from '@/components/eqbox/OwnEq';
import GeoFig from '@/components/geo/GeoFig';
import { Lines } from './a3-kit';
import { TEXT, makeDeck, areaVeil } from './two-halves';

const view = (it, st) => {
  const i = st[0] ? 1 : 0, tint = st[1] ? ['rx', 'ry'] : it.steps[i].tint, veil = areaVeil(it, st);
  if (it.partLen) veil[it.partLen] = st[1] ? (st[1] === 'done' ? 'found' : 'shown') : st[0] ? 'ask' : 'wait';
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: (
      <>
        <p className="srn-story tc-story"><Glued text={it.text} /></p>
        <GeoFig fig={it.fig} h="snug" veil={veil} states={Object.fromEntries(tint.map((id) => [id, 'selected']))} label={it.figLabel} className="tc-area" />
      </>
    ),
    steps: it.steps.map((s, k) => ({ kind: 'num', label: s.label, rows: s.rows, check: (v) => onceCheck(it, `s${k}`, v, s.check), tool: s.eq ? (box) => <OwnEq eq={s.eq} {...box} /> : undefined, solved: <Lines lines={s.solved} /> })),
  };
};
export default function TwoHalves() { return <StepRun makeDeck={makeDeck} view={view} cls="tc tc-num tc-sq" />; }
