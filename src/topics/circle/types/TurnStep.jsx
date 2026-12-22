'use client';
/* TurnStep: turn a radius until the painted angle is the wanted one (qtypes cir-2-1-d; circle topic only). A StepRun "own" step on
   FigFrame (./circ-fig.jsx).
     turnStep({ label, ask, base, start, target, check(a), again(a), solved(a) })   base = the direction of the fixed radius, in degrees
   Three ways, one number (./turn-core.js): drag the end of the radius · tap the circle · − / + (STEP degrees); keys on the end:
   arrows 1°, Page Up / Down 5°, Enter = בדיקה. No marks and no degrees in the picture before the check. Only the 44px circle on the end
   takes the finger, everything else scrolls the page. Right (near enough) = the radius settles on the exact angle.
   Colours: his own (CircleSVG): blue circle, red radii, light blue sector, orange angle arc. */
import React, { useEffect, useRef, useState } from 'react';
import { useDrag, svgPoint } from '@/components/geo/Handle';
import { FigFrame } from './circ-fig';
import { on, at, len } from './pick-core';
import { angleAt, turnTo, clampA, nudge, STEP } from './turn-core';

const C = [144, 119], R = 84, H = 238;
export const TURN_TEXT = { hint: 'גררו את הנקודה סביב המרכז', move: 'סובבו קודם את הרדיוס', less: `${STEP} מעלות פחות`, more: `${STEP} מעלות יותר` };
const wedge = (base, a, r) => `M${at(C)}L${at(on(C, r, base))}A${r} ${r} 0 ${a > 180 ? 1 : 0} 0 ${at(on(C, r, base + a))}Z`;
/** the small arc at the centre with an arrow at its end: which way the angle is measured */
function Arc({ base, a }) {
  const r = a < 40 ? 34 : 24, end = on(C, r, base + a), d = ((base + a) * Math.PI) / 180, u = [-Math.sin(d), -Math.cos(d)], v = [Math.cos(d), -Math.sin(d)];
  const tip = (k, w) => at([end[0] - k * u[0] + w * v[0], end[1] - k * u[1] + w * v[1]]);
  return <g className="qcl-arc"><path d={`M${at(on(C, r, base))}A${r} ${r} 0 ${a > 180 ? 1 : 0} 0 ${at(end)}`} />{a > 14 && <path d={`M${tip(6, 4.5)}L${at(end)}L${tip(6, -4.5)}`} />}</g>;
}
function Circle({ base, a, cls = '', say, children }) {
  return (
    <svg className="qcl-svg" viewBox={`0 0 288 ${H}`} direction="ltr" role="group" aria-label={say}>
      <path className={`qcl-wedge${cls}`} d={wedge(base, a, R)} />
      <circle className="qcl-rim" cx={C[0]} cy={C[1]} r={R} />
      <Arc base={base} a={a} />
      <path className="qcl-rad" d={`M${at(on(C, R, base))}L${at(C)}L${at(on(C, R, base + a))}`} />
      <circle className="qcl-o" cx={C[0]} cy={C[1]} r="3" />
      {children}
    </svg>
  );
}
/** the end of the step: from where the student left the radius to the exact angle */
function Settled({ base, from, to, shown }) {
  const [t, setT] = useState(from === to ? 1 : 0);
  useEffect(() => {
    if (from === to) return undefined;
    let id = 0, t0 = 0, calm = false;
    try { calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* old engines */ }
    if (calm) { setT(1); return undefined; }
    const go = (n) => { if (!t0) t0 = n; const k = Math.min(1, (n - t0) / 420); setT(1 - (1 - k) ** 3); if (k < 1) id = requestAnimationFrame(go); };
    id = requestAnimationFrame(go);
    return () => cancelAnimationFrame(id);
  }, [from, to]);
  const mid = ((base + to / 2) * Math.PI) / 180, q = on(C, R + 9 + 19 * Math.abs(Math.cos(mid)) + 7 * Math.abs(Math.sin(mid)), base + to / 2);   // a 38 × 14 label, 9 off the circle
  return (
    <Circle base={base} a={from + (to - from) * t} cls={shown ? ' is-told' : ' is-right'} say={`זווית מרכזית של ${to} מעלות`}>
      <text className="qcl-deg" stroke="none" x={q[0]} y={q[1] + 5.5}>{to}°</text>
    </Circle>
  );
}
function Turning({ base, s }) {
  const a = s.value.a, end = on(C, R, base + a), g = useRef(null), total = useRef(a), off = useRef(0);
  const set = (x) => { if (x !== a) s.set({ a: x, moved: true }); };
  const dragging = useDrag(g, {
    onStart: (q) => { total.current = a; off.current = q ? angleAt(q, C, base) - a : 0; },
    onMove: (q) => { if (len(q, C) < 12) return; total.current = turnTo(total.current, angleAt(q, C, base) - off.current); set(clampA(total.current)); },
  });
  const tap = (e) => { const q = svgPoint(e.currentTarget, e.clientX, e.clientY); if (q && Math.abs(len(q, C) - R) <= 22) set(clampA(angleAt(q, C, base))); };
  const keys = (e) => {
    const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[e.key];
    if (k) { e.preventDefault(); set(clampA(a + k)); }
    if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) s.check(); }
  };
  const x = on(C, R + 24, base + a);
  return (
    <Circle base={base} a={a} say="מעגל עם רדיוס קבוע ורדיוס שמסתובב">
      <rect className="qcl-catch" x="0" y="0" width="288" height={H} onClick={tap} />
      <circle className={`qcl-knob${dragging ? ' is-held' : ''}`} cx={end[0]} cy={end[1]} r={dragging ? 12 : 10} />
      {s.bad && <g className="qcl-x" transform={`translate(${at(x)})`}><circle r="8.5" /><path d="M-3 -3l6 6M3 -3l-6 6" /></g>}
      <circle ref={g} className="qcl-hit" cx={end[0]} cy={end[1]} r="22" role="slider" tabIndex={0} aria-label="הקצה של הרדיוס" aria-valuemin={0} aria-valuemax={360} aria-valuenow={a} aria-valuetext={`${a} מעלות`} onKeyDown={keys} />
    </Circle>
  );
}

function TurnStep({ label, ask, base, start, target, check, again, solved, onEnd }) {
  const last = useRef(null);                      // the angle of the check that ended the step
  return (
    <FigFrame
      label={label} ask={ask} init={{ a: start, moved: false }} answer={{ a: target, moved: true }} onEnd={onEnd}
      check={(v) => { if (!v.moved) return { empty: true, note: TURN_TEXT.move }; const r = check(v.a); if (r.ok) last.current = v.a; return r; }}
      sameNote={(v) => again(v.a)} solved={solved(last.current === null ? target : last.current)}
      stage={(s) => (
        <div className={`qcl-box${s.locked ? ' is-locked' : ''}`} data-mp-keep="">
          {s.locked ? <Settled base={base} from={s.value.a} to={target} shown={s.shown} /> : <Turning base={base} s={s} />}
          {!s.locked && <p className="qcl-hint">{TURN_TEXT.hint}</p>}
        </div>
      )}
      render={(s) => (s.locked ? null : (
        <div className="qcl-turn" dir="ltr">
          {[-1, 1].map((k) => (
            <button key={k} type="button" className="qcl-b" aria-label={k < 0 ? TURN_TEXT.less : TURN_TEXT.more} onClick={() => { const n = nudge(s.value.a, k); if (n !== s.value.a) s.set({ a: n, moved: true }); }}>{k < 0 ? '−' : '+'}{STEP}°</button>
          ))}
        </div>
      ))}
    />
  );
}
export const turnStep = (props) => ({ kind: 'own', Comp: TurnStep, props });
export default TurnStep;
