'use client';
/* Drag the parabola to the right place (fixes board #139). The student grabs the blue parabola (anywhere
   along it, or its vertex) and drags it on the grid; it follows the finger smoothly and settles on whole
   units when let go. The page does not scroll while a finger is on the parabola. Keyboard: the vertex
   handle takes the arrow keys. Logic (checked by node): ./drag-work.js */
import React, { useEffect, useRef, useState } from 'react';
import { checkDrag, dragMsg, clampPos } from './drag-work';
import { Rich } from './rich';
import { INK, MUTED, LINE } from './figs-kit';

const BLUE = '#2563eb', OK = '#16a34a', VTX = '#ea580c', GHOST = '#a8a29e';
const n = (v) => (v < 0 ? '−' + Math.abs(v) : String(v));
const ptText = ([h, k]) => `(${n(h)}, ${n(k)})`;

export default function DragWork({ drag, locked, reveal, onWin, onMiss }) {
  const { a, from, to, axis } = drag;
  const [x0, x1] = drag.x, [y0, y1] = drag.y;
  const u = Math.min(30, 320 / (x1 - x0)), pad = 18;
  const W = (x1 - x0) * u + pad * 2, H = (y1 - y0) * u + pad * 2;
  const X = (x) => pad + (x - x0) * u, Y = (y) => pad + (y1 - y) * u;

  const [pos, setPos] = useState(from);          // where the vertex is (not rounded while a finger moves it)
  const [dragging, setDragging] = useState(false);
  const [touched, setTouched] = useState(false);
  const [msg, setMsg] = useState(null);
  const [won, setWon] = useState(false);
  const svgRef = useRef(null), st = useRef(null);
  const at = [Math.round(pos[0]), Math.round(pos[1])];
  const done = won || locked;

  // iOS: a finger that starts on the parabola must not scroll the page (touch-action alone is not enough there)
  useEffect(() => {
    const svg = svgRef.current; if (!svg) return undefined;
    const stop = (e) => { if (e.target && e.target.closest && e.target.closest('.nw-dg-hit')) e.preventDefault(); };
    const hold = (e) => { if (st.current) e.preventDefault(); };
    svg.addEventListener('touchstart', stop, { passive: false });
    svg.addEventListener('touchmove', hold, { passive: false });
    return () => { svg.removeEventListener('touchstart', stop); svg.removeEventListener('touchmove', hold); };
  }, []);

  function down(e) {
    if (done) return;
    e.preventDefault();
    const svg = svgRef.current;
    try { svg.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
    const r = svg.getBoundingClientRect();
    st.current = { id: e.pointerId, cx: e.clientX, cy: e.clientY, p0: at, scale: W / r.width, last: at };
    setDragging(true); setTouched(true); setMsg(null);
  }
  function move(e) {
    const s = st.current; if (!s || e.pointerId !== s.id) return;
    e.preventDefault();
    let dx = ((e.clientX - s.cx) * s.scale) / u, dy = (-(e.clientY - s.cy) * s.scale) / u;
    if (axis === 'y') dx = 0;
    if (axis === 'x') dy = 0;
    const p = clampPos(drag, [s.p0[0] + dx, s.p0[1] + dy]);
    setPos(p);
    const r = [Math.round(p[0]), Math.round(p[1])];
    if (r[0] !== s.last[0] || r[1] !== s.last[1]) {   // a small tick on each whole unit (Android)
      s.last = r;
      try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) { /* not allowed */ }
    }
  }
  function up(e) {
    const s = st.current; if (!s || (e && e.pointerId !== s.id)) return;
    st.current = null;
    setDragging(false);
    setPos((p) => [Math.round(p[0]), Math.round(p[1])]);
  }
  function key(e) {
    if (done) return;
    const step = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!step) return;
    e.preventDefault();
    const [sx, sy] = [axis === 'y' ? 0 : step[0], axis === 'x' ? 0 : step[1]];
    setTouched(true); setMsg(null);
    setPos(clampPos(drag, [at[0] + sx, at[1] + sy]));
  }
  function check() {
    if (done) return;
    const res = checkDrag(drag, at);
    if (res.code === 'ok') { setWon(true); setMsg(null); onWin(); return; }
    const m = dragMsg(drag, res);
    setMsg(m);
    if (m && m.err && onMiss) onMiss();
  }
  function reset() { if (done) return; setPos(from); setMsg(null); }

  /* the parabola's shape around its own vertex (moved with a transform, so dragging only moves it) */
  const reach = (y1 - y0) + 2;
  let d = '';
  const span = x1 - x0;
  for (let i = 0; i <= 400; i++) {
    const t = -span + (2 * span * i) / 400, yy = a * t * t;
    if (Math.abs(yy) > reach) continue;
    d += `${d ? 'L' : 'M'}${(t * u).toFixed(1)} ${(-yy * u).toFixed(1)}`;
  }
  const xs = [], ys = [];
  for (let v = x0; v <= x1; v++) xs.push(v);
  for (let v = y0; v <= y1; v++) ys.push(v);
  const every = span > 14 ? 2 : 1;
  const clip = `nw-dg-clip-${from.join('_')}-${to.join('_')}`;
  const color = won ? OK : BLUE;
  // the vertex label sits outside the curve (under a smile, over a frown), inside the grid
  const lblY = (k) => { const yy = Y(k) + (a > 0 ? 26 : -18); return Math.max(pad + 14, Math.min(H - pad - 6, yy)); };
  const moved = at[0] !== from[0] || at[1] !== from[1];
  const help = axis === 'y' ? 'גררו את הפרבולה למעלה או למטה' : axis === 'x' ? 'גררו את הפרבולה ימינה או שמאלה' : 'גררו את הפרבולה לכל כיוון';
  const icon = axis === 'y' ? '↕' : axis === 'x' ? '↔' : '✥';

  return (
    <div className="nw-dg">
      <div className={`nw-dg-stage${dragging ? ' is-drag' : ''}${done ? ' is-done' : ''}`}>
        <svg ref={svgRef} className="nw-fig nw-dg-svg" viewBox={`0 0 ${W} ${H}`} role="group"
          aria-label="מערכת צירים עם פרבולה כחולה שאפשר לגרור"
          onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}>
          <defs>
            <clipPath id={clip}><rect x={X(x0)} y={Y(y1)} width={X(x1) - X(x0)} height={Y(y0) - Y(y1)} /></clipPath>
            <marker id={`${clip}-ar`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill={VTX} />
            </marker>
          </defs>
          {xs.map((v) => <line key={'x' + v} x1={X(v)} x2={X(v)} y1={Y(y0)} y2={Y(y1)} stroke={LINE} strokeWidth="1" />)}
          {ys.map((v) => <line key={'y' + v} x1={X(x0)} x2={X(x1)} y1={Y(v)} y2={Y(v)} stroke={LINE} strokeWidth="1" />)}
          {/* the track the parabola may move on (one direction only in the first two sub-chapters); under the
              axes, so on an axis it never hides the numbers */}
          {axis === 'y' && from[0] !== 0 && <line x1={X(from[0])} x2={X(from[0])} y1={Y(y0)} y2={Y(y1)} className="nw-dg-rail" />}
          {axis === 'x' && from[1] !== 0 && <line x1={X(x0)} x2={X(x1)} y1={Y(from[1])} y2={Y(from[1])} className="nw-dg-rail" />}
          <line x1={X(x0)} x2={X(x1)} y1={Y(0)} y2={Y(0)} stroke={INK} strokeWidth="1.5" />
          <line x1={X(0)} x2={X(0)} y1={Y(y0)} y2={Y(y1)} stroke={INK} strokeWidth="1.5" />
          {xs.filter((v) => v !== 0 && v % every === 0).map((v) => <text key={'tx' + v} x={X(v)} y={Y(0) + 13} textAnchor="middle" fontSize="10" fill={MUTED}>{v}</text>)}
          {ys.filter((v) => v !== 0 && v % every === 0).map((v) => <text key={'ty' + v} x={X(0) - 4} y={Y(v) + 3} textAnchor="end" fontSize="10" fill={MUTED}>{v}</text>)}
          <text x={X(0) + 7} y={Y(y1) + 4} fontSize="12" fontStyle="italic" fill={INK}>y</text>
          <text x={X(x1) - 2} y={Y(0) - 7} textAnchor="end" fontSize="12" fontStyle="italic" fill={INK}>x</text>


          <g clipPath={`url(#${clip})`}>
            {/* where it started: a quiet dashed copy */}
            <path d={d} transform={`translate(${X(from[0])} ${Y(from[1])})`} fill="none" stroke={GHOST} strokeWidth="2" strokeDasharray="5 5" strokeLinecap="round" />
            {/* the solution (after "show the solution") */}
            {reveal && !won && <path d={d} transform={`translate(${X(to[0])} ${Y(to[1])})`} fill="none" stroke={OK} strokeWidth="3" strokeDasharray="7 5" strokeLinecap="round" />}
            <g className="nw-dg-move" style={{ transform: `translate(${X(pos[0])}px, ${Y(pos[1])}px)` }}>
              <path d={d} fill="none" stroke={color} strokeWidth={dragging ? 4 : 3} strokeLinecap="round" strokeLinejoin="round" className="nw-dg-curve" />
              {!done && <path d={d} className="nw-dg-hit" fill="none" stroke="#000" strokeOpacity="0" strokeWidth="34" strokeLinecap="round" onPointerDown={down} />}
            </g>
          </g>
          {/* how far it moved: an arrow from the old vertex to the new one */}
          {moved && !dragging && <line x1={X(from[0])} y1={Y(from[1])} x2={X(at[0])} y2={Y(at[1])} stroke={VTX} strokeWidth="2" strokeDasharray="4 4" markerEnd={`url(#${clip}-ar)`} opacity=".75" />}
          <circle cx={X(from[0])} cy={Y(from[1])} r="4.5" fill="#fff" stroke={GHOST} strokeWidth="2" />

          <g className="nw-dg-move" style={{ transform: `translate(${X(pos[0])}px, ${Y(pos[1])}px)` }}>
            {!touched && !done && <circle r="20" className="nw-dg-pulse" fill={BLUE} />}
            <circle r="7.5" fill={won ? OK : VTX} stroke="#fff" strokeWidth="2.5" />
            {!done && <circle r="24" className="nw-dg-hit nw-dg-handle" fill="#000" fillOpacity="0" onPointerDown={down}
              tabIndex={0} role="slider" aria-label={`הנקודה הכתומה על הפרבולה ${ptText(at)}. החצים מזיזים את הפרבולה`} aria-valuetext={ptText(at)} onKeyDown={key} />}
          </g>
          <g className="nw-dg-tag" style={{ transform: `translate(${X(Math.max(x0 + 1.4, Math.min(x1 - 1.4, pos[0])))}px, ${lblY(pos[1])}px)` }}>
            <rect x="-30" y="-14" width="60" height="21" rx="10.5" fill="#fff" stroke={won ? OK : VTX} strokeWidth="1.5" />
            <text y="1.5" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={INK} direction="ltr">{ptText(at)}</text>
          </g>
        </svg>
      </div>
      {!done && <p className="nw-dg-help"><span className="nw-dg-ico" aria-hidden="true">{icon}</span>{help}</p>}
      {!done && (
        <div className="nw-dg-act">
          <button type="button" className="btn bp nw-dg-go" onClick={check}>בדיקה</button>
          <button type="button" className="btn nw-dg-reset" onClick={reset} disabled={!moved}>מההתחלה</button>
        </div>
      )}
      {msg && !done && (msg.warn ? <div className="feedback-warn nw-warn"><Rich text={msg.warn} /></div> : <div className="fb err"><Rich text={msg.err} /></div>)}
    </div>
  );
}
