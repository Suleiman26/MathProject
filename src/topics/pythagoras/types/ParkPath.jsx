'use client';
/* qtype py-2-1-c "קיצור דרך בפארק" (chapter 2): the way around, the path, the difference. Logic: ./park-path.js */
import React from 'react';
import '@/styles/qt-py-story.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import PythSteps from '@/components/eqbox/PythSteps';
import GeoFig from '@/components/geo/GeoFig';
import CtxLegend from '@/components/geo/CtxLegend';
import { TEXT, makeDeck, check, light, eqSpec } from './park-path';

const view = (it, st) => {
  const k = [0, 1, 2].findIndex((i) => !st[i]), now = k < 0 ? 3 : k;
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: (
      <>
        <p className="srn-story pst-story"><Glued text={it.text} /></p>
        <div className="pst-fig"><GeoFig fig={it.fig} h={it.stage} under={it.under} {...light(now, st)} label={it.figLabel} className="pst-stage" /></div>
        <CtxLegend chips={it.under.chips} />
      </>
    ),
    steps: TEXT.labels.map((label, i) => ({
      kind: 'num', label, rows: [{ name: TEXT.rows[i], unit: 'מטר' }], check: (v) => check(it, i, v),
      tool: i === 1 ? (box) => <PythSteps spec={eqSpec(it)} {...box} /> : undefined,
      solved: it.solved[i].map((s) => <p className="pst-eq" dir="ltr" key={s}><Glued text={`[[${s}]]`} /></p>),
    })),
  };
};
export default function ParkPath() { return <StepRun makeDeck={makeDeck} view={view} cls="pst pst-park" />; }
