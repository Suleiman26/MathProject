'use client';
/* Pieces: rigid shapes moved into slots, with turn and flip (qtypes geometry plan v2 §3, K0b; prefix gk-pc-; the PC
   ideas qd-4-2-d, qd-4-1-f, tri-3-2-d, qd-3-2-d, tri-3-11-d, qd-1-1-e; region transforms of geo-core).
   Drag a piece (mouse / finger: only the piece takes the finger, the page scrolls everywhere else); it snaps into a
   slot when its corners ARE the slot's corners after a move of at most 12px (same turn and flip; a symmetric piece
   fits several ways); the snap is neutral and slides 240ms (instant with reduced motion). The chosen piece gets
   "סיבוב" (turn by turnStep) and "היפוך" (flip) under the stage, 44px. Keyboard: Tab to a piece, arrows move it one
   unit, Enter / Space chooses it (then its buttons), the same snap rule after every move.
   Props: frame [[x0, y0], [x1, y1]] (maths, fixed), h (200 | 240 | 288), grid (dot paper), fixed [{ pts, id }] (the
   rest of the figure, main lines), slots [{ id, pts }], pieces [{ id, pts, name }], poses { id: { d, turn, flip } },
   onPose(id, pose, { slot }), turnStep (90), flip (allow), unit (arrow step, 1), locked, results ({ id: 'ok' | 'bad' }),
   look ({ id: state } dev sheet: idle · focus · selected · dragging · snapped · locked · ok · bad), label. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import '@/styles/qt-geo-kit.css';
import { STAGE_W } from './geo-core';
import { svgPoint } from './Handle';
import { poseApply, dropPiece, centroid, SNAP_PX, fitSlot, clampPose } from './interact-core';

const r1 = (n) => Math.round(n * 10) / 10;

export function pieceFit(frame, W, H, pad = 22, grid) {
  const bw = frame[1][0] - frame[0][0], bh = frame[1][1] - frame[0][1];
  let s = Math.min((W - 2 * pad) / bw, (H - 2 * pad) / bh);
  if (grid) s = Math.floor(s);
  const ox = (W - bw * s) / 2, oy = (H - bh * s) / 2;
  return { s, to: (p) => [ox + (p[0] - frame[0][0]) * s, oy + (frame[1][1] - p[1]) * s] };
}

function Piece({ pc, pose, fit, state, onDown, onKey, onFocus, onBlur, tab, snapAnim }) {
  // the turned / flipped shape around its own centre; the move d is a transform (so a snap can slide)
  const shape = poseApply(pc.pts, { ...pose, d: [0, 0] }).map(fit.to);
  const d = pose.d || [0, 0], tx = d[0] * fit.s, ty = -d[1] * fit.s;
  const c = fit.to(centroid(pc.pts));
  const top = shape.reduce((m, p) => (p[1] < m[1] ? p : m), shape[0]);
  const res = state === 'ok' || state === 'bad';
  return (
    <g
      className={`gk-pc is-${state}${snapAnim ? ' is-sliding' : ''}`} style={{ transform: `translate(${r1(tx)}px, ${r1(ty)}px)` }}
      role="button" tabIndex={tab} aria-label={pc.name} data-piece={pc.id}
      onPointerDown={onDown} onKeyDown={onKey} onFocus={onFocus} onBlur={onBlur}
    >
      <polygon className="gk-pc-hit" points={shape.map((q) => q.map(r1).join(',')).join(' ')} />
      <polygon className="gk-pc-shape" points={shape.map((q) => q.map(r1).join(',')).join(' ')} />
      {res && (
        <g className={`gk-badge is-${state}`} transform={`translate(${r1(Math.min(STAGE_W - 12, Math.max(12, c[0])))} ${r1(Math.max(12, top[1] - 13))})`} aria-hidden="true">
          <circle r="8.5" /><path d={state === 'ok' ? 'M-3.6 0.2l2.4 2.4 4.8-5' : 'M-3 -3l6 6M3 -3l-6 6'} />
        </g>
      )}
    </g>
  );
}

export default function Pieces({
  frame, h = 240, grid, fixed = [], slots = [], pieces, poses, onPose, turnStep = 90, flip = true, unit = 1, locked, results = {},
  look, label, pad = 22,
}) {
  const fit = useMemo(() => pieceFit(frame, STAGE_W, h, pad, grid), [frame, h, pad, grid]);
  const [sel, setSel] = useState(null);
  const [focus, setFocus] = useState(null);
  const [drag, setDrag] = useState(null);                 // { id, q0, d0 }
  const [slide, setSlide] = useState(null);
  const live = useRef({});
  live.current = { poses, onPose, pieces, slots, fit };
  // a finger on a piece moves the piece, never the page (old iOS / SVG shapes ignore touch-action: cancel the touch);
  // a finger anywhere else on the stage scrolls as usual
  const svgRef = useRef(null);
  useEffect(() => {
    const el = svgRef.current;
    if (!el || locked || look) return undefined;
    const stop = (e) => { if (e.cancelable && e.target.closest && e.target.closest('.gk-pc')) e.preventDefault(); };
    el.addEventListener('touchstart', stop, { passive: false });
    return () => el.removeEventListener('touchstart', stop);
  }, [locked, look]);
  const poseOf = (id) => poses[id] || { d: [0, 0], turn: 0, flip: false };
  const tol = SNAP_PX / fit.s;

  const settle = (id, pose) => {
    const pc = pieces.find((p) => p.id === id);
    const r = dropPiece(pc, clampPose(pc.pts, pose, frame), slots, tol);
    const moved = r.pose.d[0] !== (pose.d || [0, 0])[0] || r.pose.d[1] !== (pose.d || [0, 0])[1];
    if (moved) { setSlide(id); setTimeout(() => setSlide((s) => (s === id ? null : s)), 260); }
    if (onPose) onPose(id, r.pose, { slot: r.slot });
  };
  const down = (id) => (e) => {
    if (locked || look || (e.button !== undefined && e.button !== 0)) return;
    const q = svgPoint(e.currentTarget, e.clientX, e.clientY);
    if (!q) return;
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* old engines */ }
    setSel(id);
    setSlide(null);
    const d0 = poseOf(id).d || [0, 0];
    const st = { id, q0: q, d0, moved: false };
    setDrag(st);
    const el = e.currentTarget;
    const mv = (ev) => {
      const p = svgPoint(el, ev.clientX, ev.clientY);
      if (!p) return;
      st.moved = true;
      const { fit: f, poses: ps, onPose: op } = live.current;
      const pose = ps[id] || { turn: 0, flip: false };
      const pc = live.current.pieces.find((x) => x.id === id);
      if (op) op(id, clampPose(pc.pts, { ...pose, d: [d0[0] + (p[0] - q[0]) / f.s, d0[1] - (p[1] - q[1]) / f.s] }, frame), { dragging: true });
    };
    const up = () => {
      el.removeEventListener('pointermove', mv);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      setDrag(null);
      const ps = live.current.poses;
      settle(id, ps[id] || { d: d0, turn: 0, flip: false });
    };
    el.addEventListener('pointermove', mv);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  };
  const key = (id) => (e) => {
    if (locked || look) return;
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); setSel((s) => (s === id ? null : id)); return; }
    const a = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!a) return;
    e.preventDefault();
    const p = poseOf(id), d = p.d || [0, 0];
    setSel(id);
    settle(id, { ...p, d: [d[0] + a[0] * unit, d[1] + a[1] * unit] });
  };
  const turn = (k) => { if (!sel) return; const p = poseOf(sel); settle(sel, { ...p, turn: ((p.turn || 0) + k * turnStep + 360) % 360 }); };
  const flipIt = () => { if (!sel) return; const p = poseOf(sel); settle(sel, { ...p, flip: !p.flip }); };

  const stateOf = (id) => {
    if (look && look[id]) return look[id];
    if (results[id]) return results[id];
    if (locked) return 'locked';
    if (drag && drag.id === id) return 'dragging';
    if (sel === id) return 'selected';
    if (focus === id) return 'focus';
    const pc = pieces.find((p) => p.id === id);
    if (fitSlot(poseApply(pc.pts, poseOf(id)), slots, 1e-6)) return 'snapped';   // from the pose alone: never stale
    return 'idle';
  };
  const dots = [];
  if (grid) for (let x = Math.ceil(frame[0][0]); x <= frame[1][0]; x++) for (let y = Math.ceil(frame[0][1]); y <= frame[1][1]; y++) dots.push(fit.to([x, y]));
  const order = drag ? [...pieces.filter((p) => p.id !== drag.id), pieces.find((p) => p.id === drag.id)] : pieces;
  const selPc = sel && pieces.find((p) => p.id === sel);
  return (
    <div className={`gk-pcs${locked ? ' is-locked' : ''}`}>
      <div className={`gk-stage${grid ? ' gk-stage--dots' : ''}`} data-h={h} data-mp-keep="">
        <svg ref={svgRef} className="gk-fig" viewBox={`0 0 ${STAGE_W} ${h}`} width={STAGE_W} height={h} direction="ltr" role="group" aria-label={label}>
          {dots.map((p, i) => <circle key={`g${i}`} className="gk-grid" cx={r1(p[0])} cy={r1(p[1])} r="1.3" />)}
          {slots.map((s) => <polygon key={s.id} className="gk-pc-slot" points={s.pts.map(fit.to).map((q) => q.map(r1).join(',')).join(' ')} />)}
          {fixed.map((f, i) => <polygon key={f.id || i} className="gk-ln gk-ln--main gk-pc-fixed" points={f.pts.map(fit.to).map((q) => q.map(r1).join(',')).join(' ')} />)}
          {order.map((pc) => (
            <Piece
              key={pc.id} pc={pc} pose={poseOf(pc.id)} fit={fit} state={stateOf(pc.id)} snapAnim={slide === pc.id}
              tab={locked || look ? -1 : 0} onDown={down(pc.id)} onKey={key(pc.id)}
              onFocus={(e) => { let v = true; try { v = e.currentTarget.matches(':focus-visible'); } catch { /* old */ } if (v) setFocus(pc.id); }}
              onBlur={() => setFocus((f) => (f === pc.id ? null : f))}
            />
          ))}
        </svg>
      </div>
      <div className="gk-pc-tools" role="group" aria-label={selPc ? `${selPc.name}: סיבוב והיפוך` : 'בחרו חלק כדי לסובב או להפוך'}>
        <button type="button" className="gk-pc-btn" disabled={!selPc || !!locked || !!look} onClick={() => turn(1)}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.5 8.5A6 6 0 1 0 14 14" /><path d="M16 3.5v5h-5" /></svg>סיבוב
        </button>
        {flip && (
          <button type="button" className="gk-pc-btn" disabled={!selPc || !!locked || !!look} onClick={flipIt}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5v15" strokeDasharray="2 2.4" /><path d="M7.5 5.5L2.5 15h5z" /><path d="M12.5 5.5l5 9.5h-5z" /></svg>היפוך
          </button>
        )}
      </div>
    </div>
  );
}
