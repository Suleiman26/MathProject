'use client';
/* qtype tri-3-1-a "איפה הזווית הישרה?" (chapter 3, right triangle): the three sides apart → the vertex; then who stands opposite whom in the same triangle.
   Logic: ./where-right.js */
import React from 'react';
import '@/styles/qt-tri-a1.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import GeoFig from '@/components/geo/GeoFig';
import { snugH } from '@/components/geo/geo-core';
import { LastChoice } from './a1-kit';
import { ANG, TEXT, makeDeck } from './where-right';

/* the three sides before they are put together: straight sticks at true length, one under the other, on the figure's own stage (288 × 200) */
function Sticks({ sticks, h }) {
  const unit = 172 / Math.max(...sticks.map((s) => s.len));
  return (
    <div className="gk-stage" data-h={h} data-mp-keep="">
      <svg className="gk-fig" viewBox={`0 0 288 ${h}`} width="288" height={h} role="img" aria-label={`שלוש צלעות: ${sticks.map((s) => `${s.name} שווה ${s.len}`).join(', ')}`} direction="ltr">
        {sticks.map((s, i) => {
          const y = h / 2 + (i - 1) * Math.min(52, h * 0.29), x0 = 94, x1 = x0 + s.len * unit;
          return (
            <g key={s.name}>
              <text className="gk-t gk-t--letter" x="22" y={y} dominantBaseline="central">{s.name} = {s.len}</text>
              <line className="gk-ln gk-ln--main" x1={x0} y1={y} x2={x1} y2={y} />
              {[x0, x1].map((x) => <circle key={x} className="gk-dot" cx={x} cy={y} r="3.4" />)}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
/** once the triangle is put together: the asked part is lit, and after the answer also the part in front of it */
const lit = (it, over) => ({ ...(it.bySide || over ? { [ANG]: 'focus' } : {}), ...(!it.bySide || over ? { [it.legId]: 'focus' } : {}) });
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: (
    <>
      <p className="srn-story tr-story"><Glued text={it.text} /></p>
      {st[0] ? <GeoFig fig={it.bySide || st[1] ? it.fig : it.base} h="snug" states={lit(it, !!st[1])} label={it.figLabel} /> : <Sticks sticks={it.sticks} h={snugH(it.fig)} />}
    </>
  ),
  steps: [
    { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, ...it.one },
    { kind: 'own', Comp: LastChoice, props: { step: { label: TEXT.label2, ...it.two }, before: !!(st[0] && st[0].ok) } },
  ],
});
export default function WhereRight() { return <StepRun makeDeck={makeDeck} view={view} cls="tr tr-three" />; }
