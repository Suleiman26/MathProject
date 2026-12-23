'use client';
/* qtype qd-5-1-d "המשולש שמעל הטרפז" (chapter "טרפז", angles). Logic: ./roof.js
   Step 2 is a look, not a question: a slider that makes the legs longer, no "בדיקה" and no row in the statistics; it is over when they meet. */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-live-pic.css';
import '@/styles/qt-slide.css';
import Slider from '@/components/geo/Slider';
import GeoFig from '@/components/geo/GeoFig';
import { QdRun, Head, Done, Glued, box } from './qd-ui';
import { Tip } from './measures-ui';
import { TEXT, STEPS, makeDeck } from './roof';

const TICKS = [{ v: 0, text: '0%' }, { v: STEPS, text: '100%' }];
function Longer({ v, set, met, onEnd }) {
  const over = useRef(false);
  useEffect(() => { if (v === STEPS && !over.current) { over.current = true; onEnd('done'); } }, [v, onEnd]);
  return (
    <div className="step-card gk-step qlp-look">
      <div className="step-label gk-step-label">{TEXT.label2}</div>
      <p className="gk-ask"><Glued text={v === STEPS ? met : TEXT.ask2} /></p>
      <div className="qsl"><Slider label={TEXT.slider} value={v} min={0} max={STEPS} step={1} fmt={(x) => `${x * 10}%`} ticks={TICKS} hold onChange={set} /></div>
    </div>
  );
}
/* the legs, as long as the slider says */
const grown = (L, g) => (
  <g className="qlp-grown">
    {['A', 'D'].map((n) => { const p = L.pts[n], e = L.pts.E; return <line key={n} className="qlp-grow" x1={p[0]} y1={p[1]} x2={p[0] + (e[0] - p[0]) * g} y2={p[1] + (e[1] - p[1]) * g} />; })}
    {g === 1 && <text className="gk-t gk-t--letter" x={L.pts.E[0]} y={L.pts.E[1] - 14} textAnchor="middle" dominantBaseline="central">E</text>}
  </g>
);

export default function Roof() {
  const [walk, setWalk] = useState({ key: null, v: 0 });
  const view = (it, st) => {
    const v = walk.key === it.key ? walk.v : 0, met = v === STEPS;
    return {
      title: TEXT.title, lesson: TEXT.lesson,
      head: <Head text={it.text} fig={it.fig} h={it.h} states={it.later} veil={it.veil(met)} label={it.figLabel}>{(L) => (v > 0 ? grown(L, v / STEPS) : null)}</Head>,
      steps: [
        { kind: 'num', label: TEXT.label1, rows: [box('∢E', '°')], check: it.check1, solved: <Done text={it.done1} /> },
        { kind: 'own', Comp: Longer, props: { v, met: it.met, set: (x) => setWalk({ key: it.key, v: x }) } },
        {
          kind: 'num', label: TEXT.label3, rows: [box('∢B = ∢C', '°')], check: it.check3, solved: <Done text={it.done3} />,
          intro: <><Tip text={it.ask3} /><GeoFig fig={it.fig2} h={it.h2} veil={it.veil3(!!st[2])} label={it.figLabel3} className="qlp-second" /></>,
        },
      ],
    };
  };
  return <QdRun makeDeck={makeDeck} view={view} cls="qdk-long" />;
}
