'use client';
/* qtype tri-3-11-d "משולשים סביב נקודה" (chapter 3, "שווה צלעות"): the student places equilateral triangles around a point (finger, mouse, buttons or keyboard);
   the angle at the point; how many isosceles triangles of another apex angle fit. Logic: ./six-around.js. Styles: src/styles/qt-tri-b6.css (tb6-) */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-tri-b6.css';
import StepRun from '../../statistics/more-run';
import { onceCheck } from '../../statistics/once-check';
import { FigStep } from '@/components/geo/steps';
import { svgPoint } from '@/components/geo/Handle';
import { BESIDE, PILE, PILE_AT, POINT, R, SIDE, STAGE, START, TEXT, THIN, checkAround, cornersOf, filled, ghost, hold, knobAt, knobOf, lineOf, makeDeck, poseOf, same, settle, toPoint, turned, undo } from './six-around';
import { numFig, pressCheck, pts, r1 } from './b6-kit';

const TRI = pts(cornersOf({ at: [0, 0], rot: 0 }));
const arc = (deg, k) => { const at = (d) => [POINT[0] + k * Math.cos(d * Math.PI / 180), POINT[1] - k * Math.sin(d * Math.PI / 180)], [a, b] = [at(deg + 5), at(deg + 55)]; return `M${r1(a[0])} ${r1(a[1])}A${k} ${k} 0 0 0 ${r1(b[0])} ${r1(b[1])}`; };
const css = ({ at, rot }) => ({ transform: `translate(${r1(at[0])}px, ${r1(at[1])}px) rotate(${r1(-rot)}deg)` });
const TURN = <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.5 8.5A6 6 0 1 0 14 14" /><path d="M16 3.5v5h-5" /></svg>;
const BACK = <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4L4 7.5L7.5 11" /><path d="M4 7.5h7.5a4.2 4.2 0 0 1 0 8.4H8" /></svg>;
const ARROW = { ArrowRight: [8, 0], ArrowLeft: [-8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] };
const way = (p, q) => Math.atan2(p[1] - q[1], q[0] - p[0]) * 180 / Math.PI;            // screen points → degrees, upwards positive

/** the fingers on the drawing. One on the triangle moves it, one on the knob turns it, a second one anywhere turns it while the first one holds it.
    Only these take the finger: beside them the page scrolls as usual, and while a triangle is held it does not */
function useHands(ref, live) {
  const [held, setHeld] = useState(null);                       // the triangle while it is in the hand: { at, rot, knob? }
  const now = useRef(null), on = live.current.on;
  useEffect(() => {
    const el = ref.current; if (!el || !on) return undefined;
    let h = null;                                               // { id, two, last: { id: [x, y] }, off, turn0, rot0 }
    const show = (x) => { now.current = x; setHeld(x); };
    const down = (e) => {
      const q = svgPoint(el, e.clientX, e.clientY); if (!q || (e.button !== undefined && e.button > 0)) return;
      if (h) {
        if (h.two !== undefined || h.knob || e.pointerId === h.id) return;
        e.preventDefault(); h.two = e.pointerId; h.last[h.two] = q; h.turn0 = way(h.last[h.id], q); h.rot0 = now.current.rot;
      } else {
        const part = e.target.closest && e.target.closest('[data-hand]'); if (!part) return;
        e.preventDefault(); const { at, rot } = live.current.v.cur, knob = part.getAttribute('data-hand') === 'knob';
        h = { id: e.pointerId, last: { [e.pointerId]: q }, knob, off: [at[0] - q[0], at[1] - q[1]], turn0: way(at, q), rot0: rot, moved: false };
        show({ at, rot, ...(knob ? { knob: Number(part.getAttribute('data-knob')) } : {}) });
      }
      try { el.setPointerCapture(e.pointerId); } catch (x) { /* old engines */ }
    };
    const move = (e) => {
      if (!h || !(e.pointerId in h.last)) return;
      const q = svgPoint(el, e.clientX, e.clientY); if (!q) return; e.preventDefault(); h.last[e.pointerId] = q; h.moved = true;
      const p = now.current;
      if (h.knob) show({ ...p, rot: h.rot0 + way(p.at, q) - h.turn0 });
      else show({ at: e.pointerId === h.id ? hold([q[0] + h.off[0], q[1] + h.off[1]]) : p.at, rot: h.two === undefined ? p.rot : h.rot0 + way(h.last[h.id], h.last[h.two]) - h.turn0 });
    };
    const up = (e) => {
      if (!h || !(e.pointerId in h.last)) return;
      if (e.pointerId === h.two) { delete h.last[h.two]; h.two = undefined; return; }
      const p = now.current, was = h; h = null; show(null);
      if (was.moved) live.current.drop(p, was.knob);
    };
    // old iOS ignores touch-action on SVG parts: the touch itself is cancelled, but only on the triangle, on its knob, or while one is held
    const touch = (e) => { if (e.cancelable && (h || (e.target.closest && e.target.closest('[data-hand]')))) e.preventDefault(); };
    const L = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['touchstart', touch, { passive: false }], ['touchmove', touch, { passive: false }]];
    L.forEach(([t, f, o]) => el.addEventListener(t, f, o));
    return () => { L.forEach(([t, f, o]) => el.removeEventListener(t, f, o)); now.current = null; setHeld(null); };
  }, [ref, on]); // eslint-disable-line react-hooks/exhaustive-deps
  return held;
}

function Around({ it, s }) {
  const v = s.value, open = !s.locked, over = s.ok || s.shown, n = v.on.length, base = v.base ?? it.from;
  const ref = useRef(null), live = useRef({}), keys = useRef(false);
  const put = (x) => { if (open) s.set(x); };
  live.current = { v, on: open, drop: (p, knob) => put(settle(v, knob && v.cur.home ? { ...v.cur, rot: p.rot } : { at: p.at, rot: p.rot })) };
  const held = useHands(ref, live), cur = held || v.cur, knob = held && held.knob !== undefined ? held.knob : knobOf(cur), kp = knobAt(cur, knob);
  const to = held && ghost(v, held);
  // the triangle moved by keys went into its place: the next one of the pile takes the focus
  useEffect(() => { if (keys.current && open && ref.current) { const el = ref.current.querySelector('[data-hand="tri"]'); if (el && document.activeElement !== el) el.focus({ preventScroll: true }); } }, [n, open]);
  const key = (e) => {
    if (!open) return;
    const d = ARROW[e.key], turn = e.code === 'KeyR' || e.key === ' ';
    if (!d && !turn && e.key !== 'Enter') return;
    e.preventDefault(); keys.current = true;
    if (d) put(settle(v, { at: hold([v.cur.at[0] + d[0], v.cur.at[1] + d[1]]), rot: v.cur.rot }));
    else if (e.repeat) return;
    else if (turn) put(turned(v));
    else if (n >= 6 && v.cur.home) pressCheck(ref.current); else put(toPoint(v));
  };
  const btn = (f) => () => { keys.current = false; put(f(v)); };
  const all = [...Array(PILE).keys()], poses = all.map((i) => (i < n ? poseOf(base, v.on[i]) : i === n && open ? cur : { at: [PILE_AT[0], PILE_AT[1] + (i - n) * 2.4], rot: 90 }));
  const cls = (i) => `tb6-tri${i < n ? ' is-in' : i === n && open ? ` is-cur${held ? ' is-held' : ''}${cur.home ? '' : ' is-loose'}` : ''}${over ? ' is-over' : ''}`;
  return (
    <div className="tb6-around">
      <div className="gk-stage" data-mp-keep="">
        <svg ref={ref} className="gk-fig" viewBox={`0 0 ${STAGE.W} ${STAGE.H}`} width={STAGE.W} height={STAGE.H} direction="ltr" role="group" aria-label={`${it.figLabel}. סביב הנקודה: ${n}`}>
          <circle className="tb6-ring" cx={POINT[0]} cy={POINT[1]} r={SIDE} />
          {/* the next one lies on top of the pile */}
          {all.slice().reverse().filter((i) => i !== n || !open).map((i) => <g key={i} className={cls(i)} style={css(poses[i])}><polygon points={TRI} /></g>)}
          {over && all.slice(0, 6).map((i) => <path key={i} className="tb6-arc" d={arc(base + 60 * i, 20)} />)}
          {to && <polygon className="tb6-to" points={pts(to)} />}
          {open && n < PILE && (
            <g key={n} className={cls(n)} style={css(cur)} data-hand="tri" role="button" tabIndex={0} aria-label={TEXT.piece} onKeyDown={key}>
              <polygon points={TRI} />
            </g>
          )}
          <circle className="tb6-dot" cx={POINT[0]} cy={POINT[1]} r="4.5" />
          {open && n < 6 && !(held && !('knob' in held)) && (
            <g className="tb6-knob" data-hand="knob" data-knob={knob} transform={`translate(${r1(kp[0])} ${r1(kp[1])})`} role="img" aria-label={TEXT.knob}>
              <circle className="tb6-knob-hit" r="22" /><circle className="tb6-knob-face" r="12" /><path d="M4.6 -3A5.6 5.6 0 1 0 5.2 2.4M5.2 -6.6v4h-4" />
            </g>
          )}
        </svg>
      </div>
      {open && (
        <div className="gk-pc-tools" onKeyDown={(e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }}>
          <button type="button" className="gk-pc-btn" onClick={btn(turned)}>{TURN}{TEXT.turn}</button>
          <button type="button" className="gk-pc-btn" onClick={btn(toPoint)}>{TEXT.go}</button>
          <button type="button" className="gk-pc-btn" disabled={!n && v.cur.home} onClick={btn(undo)}>{BACK}{TEXT.back}</button>
        </div>
      )}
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
  props: { label: TEXT.label1, ask: TEXT.ask1, init: START, answer: filled(it.from), check: checkAround, keyOf: same, once: true, clearNote: 'all', slot: (s) => lineOf(s.value), solved: TEXT.solved1, stage: (s) => <Around it={it} s={s} /> },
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
