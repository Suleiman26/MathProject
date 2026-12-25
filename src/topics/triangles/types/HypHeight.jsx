'use client';
/* qtype tri-3-2-a "הגובה ליתר" (chapter 3, right triangle): the area one way, a missing length the other way. Logic: ./hyp-height.js */
import React from 'react';
import '@/styles/qt-tri-a1.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { onceCheck } from '../../statistics/once-check';
import OwnEq from '@/components/eqbox/OwnEq';
import GeoFig from '@/components/geo/GeoFig';
import { TEXT, makeDeck } from './hyp-height';

const Lines = ({ lines }) => lines.map((t, i) => <p key={i}><Glued text={t} /></p>);
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: (
    <>
      <p className="tr-note">{TEXT.note}</p>
      <p className="srn-story tr-story"><Glued text={it.text} /></p>
      <GeoFig fig={it.fig} h="snug" veil={{ [it.partId]: st[1] ? (st[1] === 'done' ? 'found' : 'shown') : { show: it.letter } }} label={it.figLabel} className={it.kind === 'h' && !st[1] ? 'tr-h-open' : ''} />
    </>
  ),
  steps: [
    { kind: 'num', label: TEXT.label1, rows: it.rows1, check: (v) => onceCheck(it, 'area', v, it.check1), solved: <Lines lines={[it.solved1]} /> },
    { kind: 'num', label: it.label2, rows: it.rows2, check: (v) => onceCheck(it, 'len', v, it.check2), tool: (box) => <OwnEq eq={it.eq} {...box} />, solved: <Lines lines={it.solved2} /> },
  ],
});
export default function HypHeight() { return <StepRun makeDeck={makeDeck} view={view} cls="tr" />; }
