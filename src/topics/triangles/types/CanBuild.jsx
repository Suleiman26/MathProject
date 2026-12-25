'use client';
/* qtype tri-1-1-d "אפשר או אי אפשר?" (chapter 1): geoDrags (two goals, one drawing), then "why" for every goal that cannot be built.
   Logic: ./can-build.js. Styles: src/styles/qt-tri-b5.css (tb5-) */
import React from 'react';
import '@/styles/qt-tri-b5.css';
import StepRun from '../../statistics/more-run';
import { geoDrags } from '@/components/geo/GeoDrag';
import { arriveChoice } from './b5-kit.jsx';
import { TEXT, makeDeck, paint } from './can-build';

const drawer = (l) => function Live(L, at, s) {
  const p = paint(L, l, at[l[0]]), pts = p.tri.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ');
  return (
    <g aria-hidden="true">
      <polygon className={`gk-fill is-body${s.ok ? ' is-ok' : ''}`} points={pts} />
      <polygon className={`gk-ln gk-ln--main tb5-tri${s.held && !s.locked ? ' is-held' : ''}`} points={pts} />
      {p.marks.map((m, i) => <path key={i} className="gk-mark gk-arc" d={m.d} />)}
      {p.texts.map((t) => <text key={t.t} className="gk-t gk-t--letter" x={t.x} y={t.y} textAnchor="middle" dominantBaseline="central">{t.t}</text>)}
    </g>
  );
};
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  steps: [geoDrags({ ...it.drag, draw: drawer(it.l) }), ...it.whys.map((w, i) => arriveChoice(w, st, i + 1, it.whys.length + 1))],
});
export default function CanBuild() { return <StepRun makeDeck={makeDeck} view={view} cls="tb5 tb5-build" />; }
