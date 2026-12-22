'use client';
/* qtype tri-3-7-d "לחצו על הקטע הנכון" (chapter 3, "הגובה לבסיס"): geoTaps (two names on one marked drawing), then geoTap
   (the third name in a turned triangle, from numbers). Logic: ./three-segments.js. Styles: src/styles/qt-tri-b1.css (tb1-) */
import React from 'react';
import '@/styles/qt-tri-b1.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { geoTap, geoTaps } from '@/components/geo/GeoTap';
import { TEXT, PAD, makeDeck, marksOn } from './three-segments';

const xy = ([p, q]) => ({ x1: p[0], y1: p[1], x2: q[0], y2: q[1] });
const Marks = ({ m }) => (
  <g className="tb1-marks" aria-hidden="true">
    {m.halves.map((c, i) => <line key={`h${i}`} {...xy(c)} />)}
    {m.arcs.map((a, i) => <React.Fragment key={`a${i}`}><path d={a.d} /><line {...xy(a.tick)} /></React.Fragment>)}
  </g>
);
const view = ({ one, two, rounds, third }) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  steps: [
    geoTaps({
      fig: one.fig, h: one.h, pad: PAD, figLabel: one.figLabel, targets: one.targets, hint: TEXT.hint, empty: TEXT.empty, rounds,
      draw: (L) => <Marks m={marksOn(L, one)} />,
    }),
    geoTap({
      ...third, bring: true, fig: two.fig, h: two.h, pad: PAD, figLabel: two.figLabel, targets: two.targets, hint: TEXT.hint, empty: TEXT.empty,
      body: <ul className="tb1-givens">{third.givens.map((g) => <li key={g[0]}>{g.map((x) => <Glued key={x} text={`[[${x}]]`} />)}</li>)}</ul>,
    }),
  ],
});
export default function ThreeSegments() { return <StepRun makeDeck={makeDeck} view={view} cls="tb1" />; }
