'use client';
/* Chapter 6 practice (fixes board #142, Sulaiman 2026-12-05: "instead of free drawing — it isn't good —
   add shapes: an upright / upside-down parabola that the student can widen or narrow and place in the right
   spot so it passes through the points on the graph").

   1. pick a shape: ∪ (opens up) or ∩ (opens down)
   2. drag its vertex (the blue knob) — it settles on whole units
   3. pull an arm (anywhere on the curve, or its white knob): the arm follows the finger, so the parabola gets
      wider or narrower; on release it settles on a neat width (FIT_STEPS)
   4. "בדיקה": wrong opening / wrong place / too narrow / too wide, each said plainly
   The page does not scroll while a finger is on the parabola (iOS needs the touch listeners below).
   Keyboard: the vertex knob takes the arrows, an arm knob ↑ ↓ changes the width.
   Used by chapter 6 (own data) and chapter 7 (board #143: `task` = the y-intercept task, `pointName`).
   Data and checking: ./practice.js (fitTask, fitCheck; node-tested). Styles: topic-fixes.css (.pp-fit*). */
import React, { useEffect, useId, useRef, useState } from 'react';
import { fitTask, fitCheck, snapW, FIT_RANGE, FIT_STEPS, m } from './practice';

const R = FIT_RANGE, U = 30, PAD = 14;
const W = 2 * R * U + 2 * PAD;
const X = (x) => PAD + (x + R) * U;
const Y = (y) => PAD + (R - y) * U;
const BLUE = '#2563eb', OK = '#16a34a', VTX = '#ea580c', PT = '#db2777', INK = '#1e293b', MUTED = '#64748b', LINE = '#e8ebf3', MAJOR = '#d5dbe8';
const L = ({ children }) => <bdi dir="ltr">{children}</bdi>;
const pt = (x, y) => `(${m(x)}, ${m(y)})`;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/* the curve y = s·w·(x − h)² + k inside the grid, smooth for narrow and wide shapes alike */
function curve(h, k, a) {
  const reach = 2 * R + 1, xo = Math.sqrt(reach / Math.abs(a));
  let d = '';
  for (let i = 0; i <= 160; i++) {
    const x = h - xo + (2 * xo * i) / 160, y = a * (x - h) * (x - h) + k;
    d += `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`;
  }
  return d;
}

const ShapeIcon = ({ up }) => (
  <svg viewBox="0 0 40 28" aria-hidden="true"><path d={up ? 'M6 4 Q20 44 34 4' : 'M6 24 Q20 -16 34 24'} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" /></svg>
);

function Tag({ x, y, text, color, below, side = 0 }) {
  const w = text.length * 7.4 + 14;
  const tx = clamp(X(x) + side * (w / 2 + 10), PAD + w / 2 + 2, W - PAD - w / 2 - 2);
  const ty = clamp(Y(y) + (below ? 24 : -16), PAD + 12, W - PAD - 10);
  return (
    <g className="pp-fit-tag" transform={`translate(${tx} ${ty})`}>
      <rect x={-w / 2} y="-12" width={w} height="20" rx="10" fill="#fff" stroke={color} strokeWidth="1.5" />
      <text y="2.5" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={INK} direction="ltr">{text}</text>
    </g>
  );
}

export default function ShapeFit({ task: given, onWin, pointName = 'הנקודה' }) {
  const [task, setTask] = useState(() => given || fitTask());
  const w0 = (t) => (Math.abs(t.a) === 1 ? 2 : 1);
  const [sign, setSign] = useState(0);
  const [pos, setPos] = useState([0, 0]);
  const [w, setW] = useState(() => w0(task));
  const [drag, setDrag] = useState(null);       // { mode: 'move' | 'bend', side, fx }
  const [touched, setTouched] = useState(false);
  const [res, setRes] = useState(null);
  const [miss, setMiss] = useState(0);
  const [reveal, setReveal] = useState(false);
  const svgRef = useRef(null), st = useRef(null), anim = useRef(0);
  const live = useRef({ pos, w }); live.current = { pos, w };
  const clip = 'pp-fit-' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const won = !!res && res.code === 'ok';
  const a = sign * w;
  const [h, k] = pos;

  // iOS: a finger that starts on the parabola must not scroll the page (touch-action alone is not enough there)
  useEffect(() => {
    const svg = svgRef.current; if (!svg) return undefined;
    const stop = (e) => { if (e.target && e.target.closest && e.target.closest('.pp-fit-hit')) e.preventDefault(); };
    const hold = (e) => { if (st.current) e.preventDefault(); };
    svg.addEventListener('touchstart', stop, { passive: false });
    svg.addEventListener('touchmove', hold, { passive: false });
    return () => { svg.removeEventListener('touchstart', stop); svg.removeEventListener('touchmove', hold); cancelAnimationFrame(anim.current); };
  }, []);

  const world = (e) => {
    const r = svgRef.current.getBoundingClientRect(), s = W / r.width;
    return [((e.clientX - r.left) * s - PAD) / U - R, R - ((e.clientY - r.top) * s - PAD) / U];
  };
  const tick = () => { try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) { /* not allowed */ } };

  // after letting go: glide to whole units and to the nearest neat width
  function settle(toPos, toW) {
    cancelAnimationFrame(anim.current);
    const { pos: p0, w: ww0 } = live.current, t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / 170), e = 1 - (1 - t) ** 3;
      setPos([p0[0] + (toPos[0] - p0[0]) * e, p0[1] + (toPos[1] - p0[1]) * e]);
      setW(ww0 + (toW - ww0) * e);
      if (t < 1) anim.current = requestAnimationFrame(step);
    };
    anim.current = requestAnimationFrame(step);
  }

  function down(mode, side) {
    return (e) => {
      if (won || !sign) return;
      e.preventDefault(); e.stopPropagation();
      cancelAnimationFrame(anim.current);
      try { svgRef.current.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
      const [fx, fy] = world(e);
      const sd = side || (fx >= pos[0] ? 1 : -1);
      st.current = { id: e.pointerId, mode, side: sd, off: [fx - pos[0], fy - pos[1]], last: mode === 'move' ? pos.map(Math.round).join() : snapW(w) };
      setDrag({ mode, side: sd, fx: mode === 'bend' ? fx : null });
      setTouched(true); setRes(null);
    };
  }
  function move(e) {
    const s = st.current; if (!s || e.pointerId !== s.id) return;
    e.preventDefault();
    const [fx, fy] = world(e);
    if (s.mode === 'move') {
      const p = [clamp(fx - s.off[0], -R + 0.5, R - 0.5), clamp(fy - s.off[1], -R + 0.5, R - 0.5)];
      setPos(p);
      const key = p.map(Math.round).join(); if (key !== s.last) { s.last = key; tick(); }
    } else {
      const [ph, pk] = live.current.pos;
      let dx = fx - ph;
      if (Math.sign(dx) !== s.side || Math.abs(dx) < 0.6) dx = s.side * 0.6; // the arm stays on its side
      // the width clicks between the neat widths while the finger moves (what you see is what is checked),
      // gliding to each one so it still feels like a soft rubber arm
      const sw = snapW(clamp((sign * (fy - pk)) / (dx * dx), 0.18, 6));
      setDrag({ mode: 'bend', side: s.side, fx: ph + dx });
      if (sw !== s.last) { s.last = sw; tick(); glide(sw); }
    }
  }
  function glide(to) {
    cancelAnimationFrame(anim.current);
    const step = () => {
      const cur = live.current.w, nx = cur + (to - cur) * 0.38;
      if (Math.abs(to - nx) < 0.004) { setW(to); return; }
      live.current = { ...live.current, w: nx };
      setW(nx);
      anim.current = requestAnimationFrame(step);
    };
    anim.current = requestAnimationFrame(step);
  }
  function up(e) {
    const s = st.current; if (!s || (e && e.pointerId !== s.id)) return;
    st.current = null;
    setDrag(null);
    const { pos: p } = live.current;
    settle([clamp(Math.round(p[0]), -R + 1, R - 1), clamp(Math.round(p[1]), -R + 1, R - 1)], s.mode === 'bend' ? s.last : snapW(live.current.w));
  }
  function keyMove(e) {
    if (won || !sign) return;
    const d = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!d) return;
    e.preventDefault(); setTouched(true); setRes(null);
    setPos(([x, y]) => [clamp(Math.round(x) + d[0], -R + 1, R - 1), clamp(Math.round(y) + d[1], -R + 1, R - 1)]);
  }
  function keyBend(e) {
    if (won || !sign) return;
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault(); setTouched(true); setRes(null);
    const i = FIT_STEPS.indexOf(snapW(w));
    setW(FIT_STEPS[clamp(i + d, 0, FIT_STEPS.length - 1)]);
  }

  function choose(s) {
    if (won) return;
    setSign(s); setRes(null);
  }
  function check() {
    if (won) return;
    const r = fitCheck(task, { sign, h: Math.round(h), k: Math.round(k), w: snapW(w) });
    setRes(r);
    if (r.code === 'ok') { setReveal(false); if (onWin) onWin(); }
    else if (r.code !== 'shape') setMiss((n) => n + 1);
  }
  function restart() {
    cancelAnimationFrame(anim.current);
    setPos([0, 0]); setW(w0(task)); setRes(null);
  }
  function next() {
    cancelAnimationFrame(anim.current);
    const t = fitTask();
    setTask(t); setSign(0); setPos([0, 0]); setW(w0(t)); setRes(null); setMiss(0); setReveal(false); setTouched(false);
  }

  const up_ = task.py > task.k; // the point is above the vertex → ∪
  const msg = !res || won ? null : {
    shape: <>קודם בחרו צורה: פתוחה למעלה (∪) או פתוחה למטה (∩).</>,
    open: <>הצורה הפוכה. הנקודה <L>{pt(task.px, task.py)}</L> נמצאת {up_ ? 'מעל' : 'מתחת'} לקודקוד, ולכן הפרבולה פתוחה {up_ ? 'כלפי מעלה (∪)' : 'כלפי מטה (∩)'}. החליפו צורה.</>,
    vertex: <>הקודקוד של הפרבולה שלכם נמצא ב-<L>{pt(Math.round(h), Math.round(k))}</L>, אבל הקודקוד הנתון הוא <L>{pt(task.h, task.k)}</L>. גררו את הנקודה הכחולה אליו.</>,
    narrow: <>הקודקוד במקום! אבל הפרבולה צרה מדי: ב-<L>x = {m(task.px)}</L> היא עוברת {sign > 0 ? 'מעל' : 'מתחת'} לנקודה. משכו ענף החוצה כדי להרחיב אותה.</>,
    wide: <>הקודקוד במקום! אבל הפרבולה רחבה מדי: ב-<L>x = {m(task.px)}</L> היא עוברת {sign > 0 ? 'מתחת' : 'מעל'} לנקודה. משכו ענף פנימה, כדי שתהיה צרה יותר.</>,
  }[res.code];

  /* arm knobs: on each arm at a comfortable height, inside the grid */
  const room = (sign > 0 ? R - k : R + k) - 0.7;
  const armDx = clamp(Math.sqrt(Math.max(0.3, Math.min(2.6, room)) / Math.max(w, 0.05)), 0.7, 4);
  const knobs = sign ? [1, -1].map((sd) => {
    const x = drag && drag.mode === 'bend' && drag.side === sd ? drag.fx : h + sd * armDx;
    return { sd, x, y: a * (x - h) * (x - h) + k };
  }).filter((p) => Math.abs(p.x) <= R - 0.25 && Math.abs(p.y) <= R - 0.25) : [];

  const ticks = []; for (let v = -R; v <= R; v++) ticks.push(v);
  const color = won ? OK : BLUE;
  const tgtA = task.a;

  return (
    <div className="pp-fit">
      <div className="task-box">
        בחרו צורה, גררו אותה כך שהקודקוד שלה יהיה ב-<L>{pt(task.h, task.k)}</L>, ושנו את הרוחב שלה עד שהפרבולה עוברת גם דרך {pointName} <L>{pt(task.px, task.py)}</L>.
      </div>

      <div className="pp-fit-shapes" role="radiogroup" aria-label="צורת הפרבולה">
        {[[1, 'פתוחה למעלה'], [-1, 'פתוחה למטה']].map(([s, label]) => (
          <button key={s} type="button" role="radio" aria-checked={sign === s} disabled={won}
            className={'pp-fit-shape' + (sign === s ? ' on' : '') + (!sign ? ' hint' : '')} onClick={() => choose(s)}>
            <ShapeIcon up={s > 0} /><span>{label}</span>
          </button>
        ))}
      </div>

      <div className={'pp-fit-stage' + (drag ? ' is-drag' : '') + (won ? ' is-won' : '')}>
        <svg ref={svgRef} className="pp-fit-svg" viewBox={`0 0 ${W} ${W}`} role="group" direction="ltr"
          aria-label={`מערכת צירים. הקודקוד הנתון ${pt(task.h, task.k)} והנקודה ${pt(task.px, task.py)}`}
          onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}>
          <defs><clipPath id={clip}><rect x={X(-R)} y={Y(R)} width={2 * R * U} height={2 * R * U} /></clipPath></defs>
          <rect x={X(-R)} y={Y(R)} width={2 * R * U} height={2 * R * U} fill="#fff" />
          {ticks.map((v) => <line key={'gx' + v} x1={X(v)} x2={X(v)} y1={Y(-R)} y2={Y(R)} stroke={v % 5 ? LINE : MAJOR} strokeWidth="1" />)}
          {ticks.map((v) => <line key={'gy' + v} x1={X(-R)} x2={X(R)} y1={Y(v)} y2={Y(v)} stroke={v % 5 ? LINE : MAJOR} strokeWidth="1" />)}
          <line x1={X(-R)} x2={X(R)} y1={Y(0)} y2={Y(0)} stroke={INK} strokeWidth="1.5" />
          <line x1={X(0)} x2={X(0)} y1={Y(-R)} y2={Y(R)} stroke={INK} strokeWidth="1.5" />
          {ticks.filter((v) => v && Math.abs(v) < R).map((v) => <text key={'tx' + v} x={X(v)} y={Y(0) + 13} textAnchor="middle" fontSize="10.5" fill={MUTED}>{m(v)}</text>)}
          {ticks.filter((v) => v && Math.abs(v) < R).map((v) => <text key={'ty' + v} x={X(0) - 5} y={Y(v) + 3.5} textAnchor="end" fontSize="10.5" fill={MUTED}>{m(v)}</text>)}
          <text x={X(0) + 7} y={Y(R) + 12} fontSize="13" fontStyle="italic" fontWeight="700" fill={INK}>y</text>
          <text x={X(R) - 4} y={Y(0) - 7} textAnchor="end" fontSize="13" fontStyle="italic" fontWeight="700" fill={INK}>x</text>

          <g clipPath={`url(#${clip})`}>
            {/* after a right answer: the axis of symmetry and the mirror of the point */}
            {won && <line className="pp-fit-in" x1={X(task.h)} x2={X(task.h)} y1={Y(-R)} y2={Y(R)} stroke={OK} strokeWidth="1.6" strokeDasharray="6 5" />}
            {won && <line className="pp-fit-in" x1={X(task.px)} x2={X(task.mx)} y1={Y(task.py)} y2={Y(task.py)} stroke={PT} strokeWidth="1.6" strokeDasharray="4 4" />}
            {reveal && !won && <path d={curve(task.h, task.k, tgtA)} fill="none" stroke={OK} strokeWidth="3" strokeDasharray="8 6" strokeLinecap="round" opacity=".8" />}
            {!!sign && (
              <g key={sign} className="pp-fit-curve-in" style={{ transformOrigin: `${X(h)}px ${Y(k)}px` }}>
                <path d={curve(h, k, a)} fill="none" stroke={color} strokeOpacity=".14" strokeWidth={drag ? 12 : 0} strokeLinecap="round" />
                <path d={curve(h, k, a)} fill="none" stroke={color} strokeWidth={drag ? 4 : 3.2} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </g>

          {/* the given points (target rings) and their labels: drawn over the curve, never in the finger's way */}
          <g pointerEvents="none">
            <circle cx={X(task.h)} cy={Y(task.k)} r="10" fill={VTX} fillOpacity=".12" stroke={VTX} strokeWidth="2" />
            <circle cx={X(task.h)} cy={Y(task.k)} r="3.4" fill={VTX} />
            <circle cx={X(task.px)} cy={Y(task.py)} r="10" fill={PT} fillOpacity=".12" stroke={PT} strokeWidth="2" />
            <circle cx={X(task.px)} cy={Y(task.py)} r="3.4" fill={PT} />
            {won && <g className="pp-fit-in"><circle cx={X(task.mx)} cy={Y(task.py)} r="7" fill="#fff" stroke={PT} strokeWidth="2.4" /></g>}
            <Tag x={task.h} y={task.k} text={pt(task.h, task.k)} color={VTX} below={task.a > 0} />
            <Tag x={task.px} y={task.py} text={pt(task.px, task.py)} color={PT} below={task.a < 0} side={task.px > task.h ? 1 : -1} />
            {won && <Tag x={task.mx} y={task.py} text={pt(task.mx, task.py)} color={PT} below={task.a < 0} side={task.mx > task.h ? 1 : -1} />}
          </g>

          {/* the whole curve is a handle: grab an arm anywhere and pull */}
          {!!sign && !won && (
            <g clipPath={`url(#${clip})`}>
              <path d={curve(h, k, a)} className="pp-fit-hit pp-fit-arm" fill="none" stroke="#000" strokeOpacity="0" strokeWidth="30" strokeLinecap="round" onPointerDown={down('bend')} />
            </g>
          )}

          {/* arm knobs (width) and the vertex knob (place) */}
          {!won && knobs.map((p) => (
            <g key={p.sd} transform={`translate(${X(p.x)} ${Y(p.y)})`}>
              <circle r={drag && drag.mode === 'bend' && drag.side === p.sd ? 9 : 7} fill="#fff" stroke={BLUE} strokeWidth="2.6" />
              <circle r="22" className="pp-fit-hit pp-fit-knob" fill="#000" fillOpacity="0" onPointerDown={down('bend', p.sd)}
                tabIndex={0} role="slider" aria-label="רוחב הפרבולה. החצים משנים אותו" aria-valuetext={String(snapW(w))} onKeyDown={keyBend} />
            </g>
          ))}
          {!!sign && (
            <g transform={`translate(${X(h)} ${Y(k)})`}>
              {!touched && !won && <circle r="18" className="pp-fit-pulse" fill={BLUE} />}
              <circle r={drag && drag.mode === 'move' ? 10 : 8.5} fill={won ? OK : BLUE} stroke="#fff" strokeWidth="2.6" />
              {!won && <circle r="24" className="pp-fit-hit pp-fit-vtx" fill="#000" fillOpacity="0" onPointerDown={down('move')}
                tabIndex={0} role="slider" aria-label={`קודקוד הפרבולה ${pt(Math.round(h), Math.round(k))}. החצים מזיזים אותו`} aria-valuetext={pt(Math.round(h), Math.round(k))} onKeyDown={keyMove} />}
            </g>
          )}

        </svg>
        {!sign && <div className="pp-fit-empty" aria-hidden="true">בחרו צורה כדי להתחיל</div>}
      </div>

      {!!sign && !won && (
        <p className="pp-fit-help">
          <span><i className="pp-fit-dot" />גררו את הנקודה הכחולה כדי להזיז את הפרבולה</span>
          <span><i className="pp-fit-dot pp-fit-dot-w" />משכו ענף כדי לשנות את הרוחב</span>
        </p>
      )}
      {!won && (
        <div className="pp-fit-act">
          <button type="button" className="btn bp pp-fit-go" onClick={check}>בדיקה</button>
          {!!sign && <button type="button" className="btn pp-fit-reset" onClick={restart}>מההתחלה</button>}
        </div>
      )}
      {msg && <div className="msg-error">{msg}</div>}
      {miss >= 2 && !won && !reveal && <button type="button" className="pp-fit-show" onClick={() => setReveal(true)}>הראו לי את הפרבולה הנכונה</button>}
      {reveal && !won && <div className="msg-info">הפרבולה הנכונה מסומנת בקו ירוק מקווקו. הזיזו את שלכם עליה ובדקו שוב.</div>}
      {won && (
        <div className="msg-success">
          מצוין! הפרבולה עוברת דרך הקודקוד <L>{pt(task.h, task.k)}</L> ודרך הנקודה <L>{pt(task.px, task.py)}</L>.
          {' '}היא עוברת גם דרך <L>{pt(task.mx, task.py)}</L>: השיקוף של הנקודה מעבר לציר הסימטריה <L>x = {m(task.h)}</L>.
        </div>
      )}
      {!given && <button type="button" className="btn orange" style={{ marginTop: 12 }} onClick={next}>פרבולה חדשה</button>}
    </div>
  );
}
