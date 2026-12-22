'use client';
/* qtype py-2-1-e "שני משולשים בשרשרת" (chapter 2): tap the triangle that can be solved now, then its hypotenuse, then the asked side.
   The tapped drawing (geoTap) and the drawing of steps 2 and 3 stand in the same place. Logic: ./two-triangles.js */
import React from 'react';
import '@/styles/qt-py-story.css';
import '@/styles/qt-py-y1.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import GeoFig from '@/components/geo/GeoFig';
import { geoTap } from '@/components/geo/GeoTap';
import { TEXT, makeDeck, check, light, askSpots } from './two-triangles';
import { CM } from './y1-kit';

const Asks = ({ it }) => askSpots(it).map((t) => <text key={t.id} className="gk-t gk-t--wait" x={t.x} y={t.y} textAnchor="middle" dominantBaseline="central">?</text>);
const eqs = (list) => list.map((s) => <p className="pst-eq" dir="ltr" key={s}><Glued text={`[[${s}]]`} /></p>);
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: (
    <>
      <p className="srn-story pst-story"><Glued text={it.text} /></p>
      {st[0] && <div className="gk-figstep-stage"><GeoFig fig={it.fig} h={it.h} {...light(it, st)} label={it.figLabel} className="pst-stage" /></div>}
    </>
  ),
  steps: [
    geoTap({
      label: TEXT.labels[0], ask: TEXT.ask, fig: it.open, h: it.h, figLabel: it.figLabel, targets: it.targets, right: 'one', msg: it.tapMsg, solved: it.tapOk,
      hint: TEXT.hint, empty: TEXT.empty, live: !st[0], draw: () => <Asks it={it} />,
    }),
    ...[0, 1].map((k) => ({ kind: 'num', label: TEXT.labels[k + 1], rows: [{ name: TEXT.row, unit: CM }], check: (v) => check(it, k, v), solved: eqs(it.solved[k]) })),
  ],
});
export default function TwoTriangles() { return <StepRun makeDeck={makeDeck} view={view} cls="pst pst-park pyy" />; }
