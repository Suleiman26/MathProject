'use client';
/* qtype py-2-1-a "מרחק על רשת משבצות" (chapter 2): count the squares, the right triangle appears, then the distance. Logic: ./grid-distance.js */
import React from 'react';
import '@/styles/qt-py-story.css';
import '@/styles/qt-py-y1.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import PythSteps from '@/components/eqbox/PythSteps';
import GeoFig from '@/components/geo/GeoFig';
import { TEXT, H, PAD, makeDeck, check1, check2, light, eqSpec } from './grid-distance';
import { CM } from './y1-kit';

const view = (it, st) => {
  const k = st[1] ? 2 : st[0] ? 1 : 0;
  return {
    title: TEXT.title, lesson: TEXT.lesson(it.high),
    head: (
      <>
        <p className="srn-story pst-story"><Glued text={it.text} /></p>
        <div className="pst-fig">
          <GeoFig fig={it.fig} h={H} pad={PAD} under={k ? it.under : it.before} {...light(k, st)} label={it.figLabels[k ? 1 : 0]} className={`pst-stage pyy-grid${k ? '' : ' is-early'}`}>
            {(L) => ['A', 'B'].map((n) => (
              <g key={n}>
                <circle className="pyy-pt" cx={L.pts[n][0]} cy={L.pts[n][1]} r="4.5" />
                <text className="gk-t gk-t--letter" x={L.pts[`_${n.toLowerCase()}`][0]} y={L.pts[`_${n.toLowerCase()}`][1]} textAnchor="middle" dominantBaseline="central">{n}</text>
              </g>
            ))}
          </GeoFig>
        </div>
      </>
    ),
    steps: [
      { kind: 'num', label: TEXT.labels[0], rows: it.rows1.map((name) => ({ name })), check: (v) => check1(it, v), solved: <p><Glued text={it.solved1} /></p> },
      { kind: 'num', label: TEXT.labels[1], rows: [{ name: TEXT.row2, unit: CM }], check: (v) => check2(it, v), tool: (box) => <PythSteps spec={eqSpec(it)} {...box} />, solved: it.solved2.map((s) => <p className="pst-eq" dir="ltr" key={s}><Glued text={`[[${s}]]`} /></p>) },
    ],
  };
};
export default function GridDistance() { return <StepRun makeDeck={makeDeck} view={view} cls="pst pst-park pyy pyy-long pyy-side" />; }
