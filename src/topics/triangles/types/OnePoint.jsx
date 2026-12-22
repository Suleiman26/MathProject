'use client';
/* qtype tri-3-7-e "נקודה אחת, שלושה תפקידים" (chapter 3, "הגובה לבסיס"): geoDrags (two roles, one scalene triangle), then geoDrag (the third
   role in an isosceles triangle, where one place does all three). Logic: ./one-point.js. Styles: src/styles/qt-tri-b2.css (tb2-) */
import React from 'react';
import '@/styles/qt-tri-b2.css';
import StepRun from '../../statistics/more-run';
import { geoDrag, geoDrags } from '@/components/geo/GeoDrag';
import { ROLES, TEXT, makeDeck, overlay } from './one-point';

const xy = ([p, q]) => ({ x1: p[0], y1: p[1], x2: q[0], y2: q[1] });
function Over({ o, tone }) {
  return (
    <g className={`tb2-over${tone}`} aria-hidden="true">
      {o.old.map((s, i) => <line key={i} className="tb2-old" {...xy(s)} />)}
      <line className="tb2-ad" {...xy(o.ad)} />
      {o.square && <path className="tb2-mark" d={o.square} />}
      {o.ticks && o.ticks.map((t, i) => <line key={i} className="tb2-mark" {...xy(t)} />)}
      {o.arcs && o.arcs.map((a, i) => <React.Fragment key={i}><path className="tb2-mark" d={a.d} /><line className="tb2-mark" {...xy(a.tick)} /></React.Fragment>)}
    </g>
  );
}
/** the marks come only when the step is over: of the role asked now, or all three (the isosceles triangle) */
const drawer = (p, rolesAt) => (L, at, s) => {
  const d = p.l[3], over = s.locked;
  return <Over o={overlay(L, p, at[d][0], over ? rolesAt(s) : [], s.ends.map((e) => e.at[d][0]))} tone={s.ok ? ' is-ok' : ''} />;
};
const view = ({ one, two, order, rounds, third }) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  steps: [geoDrags({ ...rounds, draw: drawer(one, (s) => [order[s.ends.length]]) }), geoDrag({ ...third, bring: true, draw: drawer(two, () => ROLES) })],
});
export default function OnePoint() { return <StepRun makeDeck={makeDeck} view={view} cls="tb2 tb2-op" />; }
