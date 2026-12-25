'use client';
/* The sketch pad beside a question without a drawing (board #235, "מהשם אל הסימון"): the student draws the triangle with a finger or a mouse, crooked is fine:
   it becomes straight and gets the letters of the question; then the segment from the corner. Taps and keys do the same (three corners, then a place on a side).
   Closed at first. Never judged and never counted (data-mp-aid, src/lib/mp-runtime.js). The pads for two triangles: ./SketchPair.jsx, with the parts exported here. Logic: ./sketch.js. Styles: src/styles/qt-tri-a3.css (tk-)
   Props: l = [V, B, C, F] the letters; answered = the question is over: a pad that is open stays as it is, a closed one can
   no longer be opened (its place stays empty, so nothing jumps under the finger) */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-tri-a3.css';
import { Glued } from '../../statistics/more-ui';
import { svgPoint } from '@/components/geo/Handle';
import { EMPTY, PAD, TEXT, add, isEmpty, lettersAt, lineOf, toward } from './sketch';

export const r1 = (n) => Math.round(n * 10) / 10, D = (pts) => `M${pts.map((p) => `${r1(p[0])} ${r1(p[1])}`).join('L')}`;
export const ARROW = { ArrowRight: [8, 0], ArrowLeft: [-8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] };
/** a point stays on the pad */
export const holdIn = ({ W, H }) => ([x, y]) => [Math.min(W - 6, Math.max(6, x)), Math.min(H - 6, Math.max(6, y))];
const holdPad = holdIn(PAD);

/** one finger (or the mouse) on the pad draws; the pad itself never scrolls the page, everything beside it does. A second finger or a palm is ignored.
    taps = the drawing is done and only taps count: the page scrolls again, also from the pad */
export function usePen(ref, on, onLine, hold = holdPad, taps = false) {
  const [line, setLine] = useState(null), cb = useRef(onLine); cb.current = onLine;
  useEffect(() => {
    const el = ref.current; if (!el || !on) return undefined;
    let id = null, pts = [];
    const at = (e) => { const q = svgPoint(el, e.clientX, e.clientY); return q && hold(q); };
    const down = (e) => {
      if (id !== null || (e.button !== undefined && e.button > 0)) return; const q = at(e); if (!q) return;
      if (!taps) e.preventDefault(); id = e.pointerId; pts = [q]; setLine(pts); try { el.setPointerCapture(id); } catch (x) { /* old engines */ }
    };
    const move = (e) => {
      if (e.pointerId !== id) return; e.preventDefault();
      const all = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const x of all.length ? all : [e]) { const q = at(x), b = pts[pts.length - 1]; if (q && Math.hypot(q[0] - b[0], q[1] - b[1]) > 1.2) pts = [...pts, q]; }
      setLine(pts);
    };
    const up = (e) => { if (e.pointerId !== id) return; id = null; setLine(null); if (e.type === 'pointerup') cb.current(pts); };
    const touch = (e) => { if (!taps && e.cancelable) e.preventDefault(); };
    const L = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['touchstart', touch, { passive: false }], ['touchmove', touch, { passive: false }]];
    L.forEach(([t, f, o]) => el.addEventListener(t, f, o));
    return () => { L.forEach(([t, f, o]) => el.removeEventListener(t, f, o)); setLine(null); };
  }, [ref, on, taps]);   // eslint-disable-line react-hooks/exhaustive-deps
  return line;
}
/** 0 → 1 after every new straightening: the ink goes to the straight lines */
export function useStraight(raw) {
  const [k, setK] = useState(1);
  useEffect(() => {
    if (!raw) { setK(1); return undefined; }
    let calm = true; try { calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* old engines */ }
    if (calm) { setK(1); return undefined; }
    let id = 0, t0 = 0; const tick = (t) => { if (!t0) t0 = t; const x = Math.min(1, (t - t0) / 420); setK(1 - (1 - x) ** 3); if (x < 1) id = requestAnimationFrame(tick); };
    setK(0); id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, [raw]);
  return k;
}

export const OpenBtn = ({ open, text, onClick }) => (
  <button type="button" className="tk-open" aria-expanded={open} onClick={onClick}>
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={open ? 'M6 6l12 12M18 6 6 18' : 'M4 20l1.2-4.6L16.4 4.2a1.7 1.7 0 0 1 2.4 0l1 1a1.7 1.7 0 0 1 0 2.4L8.6 18.8zM14.4 6.2l3.4 3.4'} /></svg>
    <span>{text}</span>
  </button>
);
export const Undo = ({ off, onClick }) => <button type="button" className="gk-pc-btn" disabled={off} onClick={onClick}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4L4 7.5L7.5 11" /><path d="M4 7.5h7.5a4.2 4.2 0 0 1 0 8.4H8" /></svg>{TEXT.undo}</button>;
export const Clear = ({ off, onClick }) => <button type="button" className="gk-pc-btn" disabled={off} onClick={onClick}>{TEXT.clear}</button>;

export default function SketchPad({ l, answered = false }) {
  const [open, setOpen] = useState(false), [past, setPast] = useState([EMPTY]), [cur, setCur] = useState(null);
  const s = past[past.length - 1], ref = useRef(null), panel = useRef(null);
  const put = (n) => setPast((p) => [...p.slice(-30), n]);
  const line = usePen(ref, open, (pts) => { setCur(null); put(add(s, pts)); });
  const k = useStraight(s.raw), going = !!s.raw && k < 1;
  useEffect(() => {
    // the whole pad in sight when it opens: afterwards the page does not move under the finger
    if (!open || !panel.current) return; const r = panel.current.getBoundingClientRect(), over = Math.min(r.bottom - window.innerHeight + 10, r.top - 72);
    if (over > 0) window.scrollBy({ top: over, behavior: 'smooth' });
  }, [open]);
  const key = (e) => {
    const d = ARROW[e.key]; if (!d && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault();
    const c = cur || [PAD.W / 2, PAD.H / 2]; if (d) setCur(holdPad([c[0] + d[0], c[1] + d[1]])); else if (!e.repeat) { setCur(c); if (cur) put(add(s, [c])); }
  };
  const [v, b, c] = s.tri || [], at = s.tri && lettersAt(s), names = s.f ? l : l.slice(0, 3);
  return (
    <div className={`tk${open ? ' is-open' : answered ? ' is-over' : ''}`} data-mp-aid="" data-mp-keep="">
      <OpenBtn open={open} text={open ? TEXT.close : TEXT.open} onClick={() => setOpen(!open)} />
      {open && (
        <div className="tk-panel" ref={panel}>
          <p className={`tk-line${s.note ? ' is-note' : ''}`} aria-live="polite"><span><Glued text={s.note ? TEXT[s.note] : lineOf(s, l)} /></span></p>
          <svg ref={ref} className="tk-pad" viewBox={`0 0 ${PAD.W} ${PAD.H}`} direction="ltr" role="application" tabIndex={0}
            aria-label={TEXT.pad} onKeyDown={key} onBlur={() => setCur(null)}>
            {s.tri && (!going || s.f) && <polygon className="gk-ln gk-ln--main tk-tri" points={s.tri.map((p) => p.map(r1).join(',')).join(' ')} />}
            {s.f && !going && <line className="tk-seg" x1={r1(v[0])} y1={r1(v[1])} x2={r1(s.f[0])} y2={r1(s.f[1])} />}
            {going && toward(s, k).map((p, i) => <path key={i} className={s.f ? 'tk-seg' : 'tk-ink'} d={D(p)} />)}
            {!s.tri && s.ink.map((x, i) => <path key={i} className={`tk-ink${s.over ? ' is-old' : ''}`} d={D(x.line || x.pts)} />)}
            {s.dots.map((p, i) => <circle key={i} className="tk-dot" cx={r1(p[0])} cy={r1(p[1])} r="4" />)}
            {line && line.length > 1 && <path className="tk-ink is-now" d={D(line)} />}
            {at && !going && names.map((n, i) => <text key={n} className="gk-t gk-t--letter" x={r1(at[i][0])} y={r1(at[i][1])} textAnchor="middle" dominantBaseline="central">{n}</text>)}
            {cur && <path className="tk-cur" d={`M${cur[0] - 9} ${cur[1]}h18M${cur[0]} ${cur[1] - 9}v18`} />}
          </svg>
          <div className="tk-tools">
            <Undo off={past.length < 2} onClick={() => setPast((p) => (p.length > 1 ? p.slice(0, -1).map((x) => ({ ...x, raw: null })) : p))} />
            <Clear off={isEmpty(s)} onClick={() => put(EMPTY)} />
          </div>
        </div>
      )}
    </div>
  );
}
