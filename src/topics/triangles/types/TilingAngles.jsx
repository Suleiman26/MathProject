'use client';
/* qtype tri-3-11-e "זוויות בתוך ריצוף" (chapter 3, "שווה צלעות"): two sides with the asked angle between them, twice; then the size of a
   marked angle. Logic: ./tiling-angles.js. Styles: src/styles/qt-tri-b3.css (tb3-) */
import React from 'react';
import '@/styles/qt-tri-b3.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { onceCheck } from '../../statistics/once-check';
import GeoFig from '@/components/geo/GeoFig';
import { geoTaps } from '@/components/geo/GeoTap';
import { H, H3, PAD, TEXT, makeDeck } from './tiling-angles';

const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <p className="tb3-note">{TEXT.given}</p>,
  steps: [
    geoTaps({ fig: it.fig, h: H, pad: PAD, figLabel: it.figLabel, targets: it.targets, hint: TEXT.hint, empty: TEXT.empty, rounds: it.rounds }),
    {
      kind: 'num', label: it.num.label, rows: it.num.rows, check: (v) => onceCheck(it, 'angle', v, it.num.check),
      intro: <div className="tb3-figure"><p className="tb3-ask">{TEXT.ask3}</p><GeoFig fig={it.marked.fig} h={H3} pad={PAD} states={it.marked.states} label={it.markLabel} /></div>,
      solved: <Glued text={it.num.solved} />,
    },
  ],
});
export default function TilingAngles() { return <StepRun makeDeck={makeDeck} view={view} cls="tb3 tb3-tiling" />; }
