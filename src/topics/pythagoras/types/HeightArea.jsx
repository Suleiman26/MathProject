'use client';
/* qtype py-2-1-b "גובה ואז שטח" (chapter 2): isosceles triangle, the height with half the base, then the area. Logic: ./height-area.js */
import React from 'react';
import '@/styles/qt-py-story.css';
import '@/styles/qt-py-y1.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import PythSteps from '@/components/eqbox/PythSteps';
import GeoFig from '@/components/geo/GeoFig';
import { TEXT, makeDeck, check, eqSpec } from './height-area';
import { CM, CM2 } from './y1-kit';

const UNITS = [CM, CM2];
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: (
    <>
      <p className="srn-story pst-story"><Glued text={it.text} /></p>
      <div className="pst-fig">
        <GeoFig fig={it.fig} h={it.H} veil={{ [it.heightId]: st[0] ? (st[0] === 'done' ? 'found' : 'shown') : 'ask' }} states={st[0] === 'done' && !st[1] ? { [it.heightId]: 'ok' } : undefined} label={it.figLabel} className="pst-stage" />
      </div>
    </>
  ),
  steps: TEXT.labels.map((label, k) => ({
    kind: 'num', label, rows: [{ name: TEXT.rows[k], unit: UNITS[k] }], check: (v) => check(it, k, v),
    tool: k === 0 ? (box) => <PythSteps spec={eqSpec(it)} {...box} /> : undefined,
    solved: it.solved[k].map((s) => <p className="pst-eq" dir="ltr" key={s}><Glued text={`[[${s}]]`} /></p>),
  })),
});
export default function HeightArea() { return <StepRun makeDeck={makeDeck} view={view} cls="pst pst-park pyy" />; }
