'use client';
/* qtype tri-3-1-a "איפה הזווית הישרה?" (chapter 3, right triangle): the three sides apart → the vertex; the way back with other letters.
   Logic: ./where-right.js */
import React, { useState } from 'react';
import '@/styles/qt-tri-a1.css';
import StepRun, { ChoiceStep } from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import GeoFig from '@/components/geo/GeoFig';
import { TEXT, makeDeck } from './where-right';

/* the three sides before they are put together: straight sticks at true length, one under the other, on the figure's own stage (288 × 200) */
function Sticks({ sticks }) {
  const unit = 172 / Math.max(...sticks.map((s) => s.len));
  return (
    <div className="gk-stage" data-h="200">
      <svg className="gk-fig" viewBox="0 0 288 200" width="288" height="200" role="img" aria-label={`שלוש צלעות: ${sticks.map((s) => `${s.name} שווה ${s.len}`).join(', ')}`} direction="ltr">
        {sticks.map((s, i) => {
          const y = 48 + i * 52, x0 = 94, x1 = x0 + s.len * unit;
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
/* step 2; once answered, its triangle is drawn under it */
function BackStep({ step, fig, hypId, label, before, onEnd }) {
  const [res, setRes] = useState(null);
  return (
    <>
      <ChoiceStep step={step} res={res} last allGood={before} onEnd={(x) => { setRes(x); onEnd(x); }} />
      {res && <GeoFig fig={fig} h={200} states={{ [hypId]: 'focus' }} label={label} className="tr-after" />}
    </>
  );
}
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: (
    <>
      <p className="srn-story tr-story"><Glued text={TEXT.text} /></p>
      {st[0] ? <GeoFig fig={it.fig} h={200} states={{ [it.hypId]: 'focus' }} label={it.figLabel} /> : <Sticks sticks={it.sticks} />}
    </>
  ),
  steps: [
    { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, ...it.one },
    { kind: 'own', Comp: BackStep, props: { step: { label: TEXT.label2, ...it.two }, fig: it.fig2, hypId: it.hyp2Id, label: it.fig2Label, before: !!(st[0] && st[0].ok) } },
  ],
});
export default function WhereRight() { return <StepRun makeDeck={makeDeck} view={view} cls="tr tr-three" />; }
