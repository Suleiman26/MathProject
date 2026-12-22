'use client';
/* qtype py-1-1-b "האם המשולש ישר-זווית?" (chapter 1): two squares, then yes or no; the three sides lie apart until the answer, then
   the triangle is drawn to scale on the same stage. Logic: ./is-right.js */
import React from 'react';
import '@/styles/qt-py-story.css';
import '@/styles/qt-py-y1.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import GeoFig from '@/components/geo/GeoFig';
import { TEXT, makeDeck, check } from './is-right';

/* the three sides before they are put together: straight sticks at true length, one under the other (as in tri-3-1-a) */
function Sticks({ order, h, label }) {
  const unit = 208 / Math.max(...order);
  return (
    <div className="gk-stage pst-stage" data-h={h} data-mp-keep="">
      <svg className="gk-fig" viewBox={`0 0 288 ${h}`} width="288" height={h} role="img" aria-label={label} direction="ltr">
        {order.map((n, i) => {
          const y = h / 2 + (i - 1) * Math.min(50, h * 0.27), x0 = 56, x1 = x0 + n * unit;
          return (
            <g key={n}>
              <text className="gk-t gk-t--value" x="30" y={y} textAnchor="middle" dominantBaseline="central">{n}</text>
              <line className="gk-ln gk-ln--main" x1={x0} y1={y} x2={x1} y2={y} />
              {[x0, x1].map((x) => <circle key={x} className="gk-dot" cx={x} cy={y} r="3.4" />)}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson[it.right],
  head: (
    <>
      <p className="srn-story pst-story"><Glued text={it.text} /></p>
      <div className="pst-fig">{st[1] ? <GeoFig fig={it.fig} h={it.h} label={it.figLabel} className="pst-stage pyy-in" /> : <Sticks order={it.order} h={it.h} label={it.sticksLabel} />}</div>
    </>
  ),
  steps: [
    { kind: 'num', label: TEXT.labels[0], rows: TEXT.rows.map((name) => ({ name })), check: (v) => check(it, v), solved: it.solved.map((s) => <p className="pst-eq" dir="ltr" key={s}><Glued text={`[[${s}]]`} /></p>) },
    { kind: 'choice', label: TEXT.labels[1], ask: TEXT.ask, opts: [{ key: 'yes', text: 'כן' }, { key: 'no', text: 'לא' }], right: it.right, why: it.why, wrong: it.why },
  ],
});
export default function IsRight() { return <StepRun makeDeck={makeDeck} view={view} cls="pst pst-park pyy pyy-long pyy-two pyy-right" />; }
