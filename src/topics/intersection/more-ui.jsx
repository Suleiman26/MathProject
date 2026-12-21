'use client';
/* Shared screen parts of the intersection "תרגול נוסף" types (qtypes ix-*; list ./more.jsx).
   IxRun  the StepRun frame (../statistics/more-run.jsx) with this topic's class.
   P      one line of text with [[math]]; Ltr: the line above a number step whose rows ("x =", "Δ =") read left to right.
   EndGraph  the still graph that comes only at the end (MiniGraph of ./lessons.jsx) + a line under it.
   Styles: src/styles/qt-ix-host.css (ixm-*). */
import React from 'react';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { MiniGraph } from './lessons';

export const IxRun = (props) => <StepRun {...props} cls={`ixm ${props.cls || ''}`} />;
export const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;
export const Ltr = ({ t }) => <P cls="srn-q ixm-ltr" t={t} />;
export const Solved = ({ t }) => <P cls="srn-solved-ln" t={t} />;

export function EndGraph({ graph, caption }) {
  return (
    <div className="ixm-graph">
      <MiniGraph edge {...graph} />
      <p className="ixm-cap"><Glued text={caption} /></p>
    </div>
  );
}
