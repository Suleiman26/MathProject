'use client';
/* qtype tri-3-11-d "שישה סביב נקודה" (chapter 3, "שווה צלעות"): put equilateral triangles around a point until no gap is left; the angle at the point; how many
   isosceles triangles of another apex angle fit. Logic: ./six-around.js. Styles: src/styles/qt-tri-b6.css (tb6-) */
import React from 'react';
import '@/styles/qt-tri-b6.css';
import StepRun from '../../statistics/more-run';
import { onceCheck } from '../../statistics/once-check';
import { FigStep } from '@/components/geo/steps';
import { BESIDE, PILE, PILE_AT, POINT, SIDE, STAGE, TEXT, THIN, checkCount, makeDeck } from './six-around';
import { numFig, pts, r1 } from './b6-kit';

const H60 = SIDE * Math.sqrt(3) / 2, TRI = pts([[0, 0], [SIDE, 0], [SIDE / 2, -H60]]);
const arc = (deg, k) => { const at = (d) => [POINT[0] + k * Math.cos(d * Math.PI / 180), POINT[1] - k * Math.sin(d * Math.PI / 180)], [a, b] = [at(deg + 5), at(deg + 55)]; return `M${r1(a[0])} ${r1(a[1])}A${k} ${k} 0 0 0 ${r1(b[0])} ${r1(b[1])}`; };

function Around({ it, s }) {
  const n = s.value, add = () => { if (!s.locked && n < PILE) s.set(n + 1); }, less = () => { if (!s.locked && n) s.set(n - 1); };
  // triangle i: on the pile it stands upright (its tip up); around the point it starts at from + 60i
  const pose = (i) => (i < n ? `translate(${POINT[0]}px, ${POINT[1]}px) rotate(${-(it.from + 60 * i)}deg)` : `translate(${PILE_AT[0] + (i - 4) * 1.6}px, ${r1(PILE_AT[1] - H60 / 2 + (i - 3.5) * 2.6)}px) rotate(-240deg)`);
  return (
    <div className="tb6-around">
      <div className="gk-stage" data-mp-keep="">
        <svg className="gk-fig" viewBox={`0 0 ${STAGE.W} ${STAGE.H}`} width={STAGE.W} height={STAGE.H} direction="ltr" role="group" aria-label={`${it.figLabel}. סביב הנקודה: ${n}`}>
          <circle className="tb6-ring" cx={POINT[0]} cy={POINT[1]} r={SIDE} />
          {/* the next one lies on top of the pile */}
          {[...Array(PILE).keys()].reverse().map((i) => <g key={i} className={`tb6-tri${i < n ? ' is-in' : ''}${s.ok || s.shown ? ' is-over' : ''}`} style={{ transform: pose(i) }}><polygon points={TRI} /></g>)}
          {(s.ok || s.shown) && [...Array(6).keys()].map((i) => <path key={i} className="tb6-arc" d={arc(it.from + 60 * i, 20)} />)}
          <circle className="tb6-dot" cx={POINT[0]} cy={POINT[1]} r="4.5" />
          {!s.locked && n < PILE && <rect className="tb6-pile" x="188" y="40" width="100" height="130" onClick={add} />}
        </svg>
      </div>
      {!s.locked && <div className="gk-pc-tools" onKeyDown={(e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }}>
        <button type="button" className="gk-pc-btn" disabled={n >= PILE} onClick={add}><b aria-hidden="true">+</b>{TEXT.more}</button>
        <button type="button" className="gk-pc-btn" disabled={!n} onClick={less}><b aria-hidden="true">−</b>{TEXT.less}</button>
      </div>}
    </div>
  );
}
/** step 3 is over: the other triangles come, and the circle is full */
const full = (it) => (L, how) => {
  const o = L.pts._o;
  if (!how) return it.apex < THIN ? <text className="gk-t gk-t--value" x={o[0] + BESIDE[0]} y={o[1] + BESIDE[1]} textAnchor="middle" dominantBaseline="central">{it.apex}°</text> : null;
  const turn = (p, d) => { const t = d * Math.PI / 180, x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * Math.cos(t) - y * Math.sin(t), o[1] + x * Math.sin(t) + y * Math.cos(t)]; };
  return <g className="tb6-rest">{Array.from({ length: it.n - 1 }, (_, i) => <polygon key={i} style={{ animationDelay: `${i * 60}ms` }} points={pts([o, turn(L.pts._p, (i + 1) * it.apex), turn(L.pts._q, (i + 1) * it.apex)])} />)}</g>;
};
const pile = (it) => ({
  kind: 'own', Comp: FigStep,
  props: { label: TEXT.label1, ask: TEXT.ask1, init: 0, answer: 6, check: checkCount, once: true, clearNote: 'all', slot: TEXT.hint, solved: TEXT.solved1, stage: (s) => <Around it={it} s={s} /> },
});
const sixty = (it) => numFig({ label: TEXT.label2, ask: TEXT.ask2, rows: it.rows2, check: (v) => onceCheck(it, 'angle', v, it.check2), solved: it.solved2 });
const fit = (it) => numFig({ still: !it.first, label: it.first ? TEXT.label3 : TEXT.later1, ask: it.ask3, fig: it.fig, h: 200, pad: 14, figLabel: it.figLabel3, over: full(it), rows: it.rows3, check: (v) => onceCheck(it, 'fit', v, it.check3), solved: it.solved3 });
const back = (it) => numFig({ label: TEXT.later2, ask: it.ask4, rows: it.rows4, check: (v) => onceCheck(it, 'back', v, it.check4), solved: it.solved4 });
const view = (it) => ({
  title: TEXT.title, lesson: it.first ? TEXT.lesson : TEXT.lesson2,
  head: it.first ? <p className="tb6-note">{TEXT.given}</p> : null,
  steps: it.first ? [pile(it), sixty(it), fit(it)] : [fit(it), back(it)],
});
export default function SixAround() { return <StepRun makeDeck={makeDeck} view={view} cls="tb6 tb6-six" />; }
