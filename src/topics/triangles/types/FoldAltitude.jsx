'use client';
/* qtype tri-3-8-e "מקפלים לאורך הגובה" (chapter 3, "הגובה לבסיס" › "זוויות עם הגובה"): fold an isosceles triangle along the altitude to its base (a slider, only to
   look), tick the equalities the fold shows, and find one value. Logic: ./fold-altitude.js. Styles: src/styles/qt-tri-b6.css (tb6-) */
import React, { useState } from 'react';
import '@/styles/qt-tri-b6.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { onceCheck } from '../../statistics/once-check';
import { MultiStep } from '@/components/geo/steps';
import Slider from '@/components/geo/Slider';
import { TEXT, W, foldAt, makeDeck } from './fold-altitude';
import { numFig, pts, r1 } from './b6-kit';

/** a tick across the middle of p-q */
const tick = (p, q, k = 6) => { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], d = [q[0] - p[0], q[1] - p[1]], n = Math.hypot(...d), u = [-d[1] / n * k, d[0] / n * k]; return `M${r1(m[0] + u[0])} ${r1(m[1] + u[1])}L${r1(m[0] - u[0])} ${r1(m[1] - u[1])}`; };

function Fold({ it, onEnd }) {
  const [v, setV] = useState(0), [over, setOver] = useState(false), [note, setNote] = useState(0);
  const F = foldAt(it.base, v / 100), [a, b, c, m] = it.l, name = { A: a, B: b, C: c, M: m };
  const press = () => { if (over) return; if (v < 100) { setNote((n) => n + 1); return; } setNote(0); setOver(true); onEnd('done'); };
  return (
    <div className="tb6-fold">
      <p className="tb6-ask"><Glued text={it.ask1} /></p>
      <div className="gk-stage" data-mp-keep="">
        <svg className="gk-fig" viewBox={`0 0 ${W} ${F.H}`} width={W} height={F.H} role="img" aria-label={it.figLabel} direction="ltr">
          <polygon className="tb6-ghost" points={pts([F.A, F.B0, F.M])} />
          <polygon className="tb6-half" points={pts([F.A, F.M, F.C])} /><path className="tb6-mk" d={tick(F.A, F.C)} />
          <path className="tb6-mk" d={`M${F.M[0] + 9} ${r1(F.M[1])}v-9h-9`} />
          <polygon className={`tb6-flap${F.back ? ' is-back' : ''}`} points={pts([F.A, F.B, F.M])} /><path className="tb6-mk" d={tick(F.A, F.B)} />
          <line className="tb6-axis" x1={r1(F.A[0])} y1={r1(F.A[1])} x2={r1(F.M[0])} y2={r1(F.M[1])} />
          {Object.entries(F.letters).map(([k, p]) => <text key={k} className={`gk-t gk-t--letter${k === 'B' ? ' tb6-b' : ''}`} x={r1(p[0])} y={r1(p[1])} textAnchor="middle" dominantBaseline="central">{name[k]}</text>)}
        </svg>
      </div>
      <Slider label={TEXT.slider} value={v} min={0} max={100} step={2} magnets={[100]} snap={8} ends={false} hold fmt={(x) => `${x}%`} onChange={(x) => { setV(x); setNote(0); }} onCheck={press} />
      {!over && <button type="button" className="btn bp tb6-done" onClick={press}>{TEXT.done}</button>}
      {!over && note > 0 && <div key={note} className="feedback-warn gk-warn"><Glued text={it.early} /></div>}
    </div>
  );
}
const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <p className="srn-story tb6-story"><Glued text={it.given} /></p>,
  steps: [
    { kind: 'own', Comp: Fold, props: { it } },
    { kind: 'own', Comp: MultiStep, props: { label: TEXT.label2, ask: TEXT.ask2, opts: it.opts, right: it.right, why: TEXT.why, msg: it.msg } },
    numFig({ label: `2. ${it.q.row.name}`, ask: it.q.text, fig: it.fig, figLabel: it.figLabel, part: it.part, rows: [it.q.row], check: (v) => onceCheck(it, 'value', v, it.q.check), solved: it.q.solved }),
  ],
});
export default function FoldAltitude() { return <StepRun makeDeck={makeDeck} view={view} cls="tb6 tb6-folds" />; }
