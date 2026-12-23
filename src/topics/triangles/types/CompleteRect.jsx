'use client';
/* qtype tri-3-2-d "משלימים למלבן" (chapter 3, "ישר זווית" › "שטח המשולש"): turn and drag a copy of a right triangle until both make a rectangle, then count
   squares. Logic: ./complete-rect.js. Styles: src/styles/qt-tri-b6.css (tb6-). Not the kit's Pieces: its slots are drawn (they would show the place) and it does
   not hold a piece on the corners of the paper. */
import React, { useRef, useState } from 'react';
import '@/styles/qt-tri-b6.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { onceCheck } from '../../statistics/once-check';
import { FigStep } from '@/components/geo/steps';
import { useDrag } from '@/components/geo/Handle';
import { STAGE, TEXT, boxOf, checkPose, cornersOf, keyOf, makeDeck, settle } from './complete-rect';
import { pressCheck, pts, r1 } from './b6-kit';

const TURN = <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.5 8.5A6 6 0 1 0 14 14" /><path d="M16 3.5v5h-5" /></svg>;
const ARROW = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
/** the little square at the right angle P[0] */
const corner = (P, k = 9) => { const u = [1, 2].map((i) => { const d = [P[i][0] - P[0][0], P[i][1] - P[0][1]], n = Math.hypot(...d); return [d[0] / n * k, d[1] / n * k]; }), [a, b] = u, o = P[0]; return `M${r1(o[0] + a[0])} ${r1(o[1] + a[1])}L${r1(o[0] + a[0] + b[0])} ${r1(o[1] + a[1] + b[1])}L${r1(o[0] + b[0])} ${r1(o[1] + b[1])}`; };

function Paper({ it, s }) {
  const { a, b, cell, paper: [[x0, y0], [x1, y1]] } = it, { value: v } = s;
  const ox = (STAGE.W - (x1 - x0) * cell) / 2, oy = (STAGE.H - (y1 - y0) * cell) / 2;
  const to = ([x, y]) => [ox + (x - x0) * cell, oy + (y1 - y) * cell];
  const [drag, setDrag] = useState(null);                       // the middle of the piece while a finger holds it
  const ref = useRef(null), from = useRef(null), put = useRef(v.at), spun = useRef(v.turn);
  spun.current += ((v.turn - spun.current) % 4 + 6) % 4 - 2;      // always the short way round
  if (((v.turn - spun.current) % 4 + 4) % 4) spun.current = v.turn;
  const live = useRef(null); live.current = { drag, v };
  const hold = ([x, y]) => { const [w, h] = boxOf(it, v.turn); return [Math.min(x1 - w / 2, Math.max(x0 + w / 2, x)), Math.min(y1 - h / 2, Math.max(y0 + h / 2, y))]; };
  const drop = (at, turn = v.turn) => { put.current = at; s.set(settle(it, { at, turn })); };
  const on = useDrag(ref, {
    enabled: !s.locked,
    onStart: (q) => { from.current = q && { q, at: live.current.v.at }; },
    onMove: (q) => { const f = from.current; if (f) setDrag(hold([f.at[0] + (q[0] - f.q[0]) / cell, f.at[1] - (q[1] - f.q[1]) / cell])); },
    onEnd: () => { const d = live.current.drag; from.current = null; setDrag(null); if (d) drop(d); },
  });
  const key = (e) => {
    if (s.locked) return;
    if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) pressCheck(ref.current); return; }
    const d = ARROW[e.key]; if (!d) return;
    e.preventDefault(); drop(hold([v.at[0] + d[0], v.at[1] + d[1]]));
  };
  const T = cornersOf(a, b, it.corner).map(to), mine = cornersOf(a, b, it.corner).map(([x, y]) => [(x - a / 2) * cell, (b / 2 - y) * cell]), c = to(drag || v.at);
  const lines = [];
  for (let x = x0; x <= x1; x++) lines.push(`M${to([x, y0]).map(r1).join(' ')}V${r1(oy)}`);
  for (let y = y0; y <= y1; y++) lines.push(`M${to([x0, y]).map(r1).join(' ')}H${r1(ox + (x1 - x0) * cell)}`);
  const look = s.ok ? ' is-ok' : s.bad ? ' is-bad' : s.locked ? ' is-shown' : on ? ' is-held' : '';
  return (
    <div className="tb6-paper">
      <div className="gk-stage" data-mp-keep="">
        <svg className="gk-fig" viewBox={`0 0 ${STAGE.W} ${STAGE.H}`} width={STAGE.W} height={STAGE.H} direction="ltr" role="group" aria-label={it.figLabel}>
          <path className="tb6-grid" d={lines.join('')} />
          <polygon className="tb6-still" points={pts(T)} /><path className="tb6-sq" d={corner(T)} />
          <g
            ref={ref} className={`tb6-piece${look}`} style={{ transform: `translate(${r1(c[0])}px, ${r1(c[1])}px) rotate(${spun.current * 90}deg)` }}
            role="button" tabIndex={s.locked ? -1 : 0} aria-label={`${TEXT.piece}. עמודה ${Math.round(v.at[0] - boxOf(it, v.turn)[0] / 2 - x0) + 1}, שורה ${Math.round(v.at[1] - boxOf(it, v.turn)[1] / 2 - y0) + 1}. חצים מזיזים`} aria-disabled={s.locked || undefined} onKeyDown={key}
          >
            <polygon className="tb6-hit" points={pts(mine)} /><polygon className="tb6-shape" points={pts(mine)} /><path className="tb6-sq" d={corner(mine)} />
          </g>
        </svg>
      </div>
      {!s.locked && <div className="gk-pc-tools"><button type="button" className="gk-pc-btn" onClick={() => s.set(settle(it, { at: put.current, turn: v.turn + 1 }))}>{TURN}{TEXT.turn}</button></div>}
    </div>
  );
}
const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <p className="tb6-note">{TEXT.given}</p>,
  steps: [
    {
      kind: 'own', Comp: FigStep,
      props: {
        label: TEXT.label1, ask: TEXT.ask1, init: it.start, answer: it.answer, check: (v) => checkPose(it, v), keyOf, once: true, clearNote: 'all', slot: TEXT.hint, solved: TEXT.solved1,
        stage: (s) => <Paper it={it} s={s} />,
      },
    },
    { kind: 'num', label: TEXT.label2, rows: it.rows, check: (v) => onceCheck(it, 'area', v, it.check), solved: <p><Glued text={it.solved} /></p> },
  ],
});
export default function CompleteRect() { return <StepRun makeDeck={makeDeck} view={view} cls="tb6 tb6-rect" />; }
