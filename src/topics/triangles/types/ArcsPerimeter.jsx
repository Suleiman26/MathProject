'use client';
/* qtype tri-3-5-g "היקף מזוויות שוות" (chapter 3, "הגדרות ותכונות"): marked angles → the equal side → the perimeter. Logic: ./arcs-perimeter.js */
import React from 'react';
import '@/styles/qt-tri-a2.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { onceCheck } from '../../statistics/once-check';
import GeoFig from '@/components/geo/GeoFig';
import { Lines } from './a2-kit.jsx';
import { TEXT, makeDeck } from './arcs-perimeter';

// phones: step 2 comes with its own copy of the drawing right above the box (tri-3-6-c does the same); wider screens see the head's one
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: (
    <>
      <p className="srn-story tt-story"><Glued text={it.text} /></p>
      <GeoFig fig={it.fig} h="snug" veil={st[0] ? {} : it.hide} label={it.figLabel} />
    </>
  ),
  steps: [
    { kind: 'choice', ...it.one },
    { kind: 'num', label: TEXT.label2, rows: it.rows, check: (v) => onceCheck(it, 'per', v, it.check), solved: <Lines lines={it.solved} />,
      intro: <><p className="srn-story tt-story tt-next"><Glued text={it.given} /></p><div className="tt-again"><GeoFig fig={it.fig} h="snug" label={it.fig2Label} /></div></> },
  ],
});
export default function ArcsPerimeter() { return <StepRun makeDeck={makeDeck} view={view} cls="tt tt-three" />; }
