'use client';
/* The picture of a slider step, once, in the card's head (qtypes geometry batch L1). Scenes: ./live-pic.js. Styles: qt-live-pic.css (qlp-).
     The run of the type gets the class qlp-run (qt-live-pic.css).
     useLive()            → { step, of }: step(it, i, props) = onceStep(props) for step i, whose picture stands in the head and not in the
                            step; of(it, i, start) = what that step's slider shows now: { v, tested, over }.
                            So two slider steps share one picture, and nothing moves when one step ends and the next one comes.
     <LivePic v draw label>children</LivePic>   draw(at) → a scene; the shape glides to its next place in a tenth of a second (at = where
                            it is now); children = a line under the picture */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import '@/styles/qt-geo-kit.css';
import '@/styles/qt-geo-ctx.css';
import '@/styles/qt-live-pic.css';
import { onceStep } from './OnceSlide';
import { W } from './live-pic';

const GLIDE = 110;
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } };
function useGlide(v) {
  const [at, setAt] = useState(v), from = useRef(v);
  useEffect(() => {
    const a = from.current;
    if (a === v || still()) { from.current = v; setAt(v); return undefined; }
    let id, t0 = 0;
    const tick = (t) => {
      if (!t0) t0 = t;
      const p = Math.min(1, (t - t0) / GLIDE), x = p === 1 ? v : a + (v - a) * (1 - (1 - p) ** 2);
      from.current = x; setAt(x);
      if (p < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [v]);
  return at;
}

const pts = (list) => list.map((p) => p.map((n) => Math.round(n * 10) / 10).join(',')).join(' ');
const KIND = { main: 'gk-ln gk-ln--main', helper: 'gk-ln gk-ln--helper', ext: 'gk-ln gk-ln--ext', ask: 'gk-ln gk-ln--main is-ask', was: 'qlp-was', rail: 'qlp-rail' };
export function Scene({ s, label }) {
  return (
    <div className="gk-stage qlp-stage" data-mp-keep="">
      <svg className="gk-fig" viewBox={`0 0 ${W} ${s.h}`} width={W} height={s.h} role="img" aria-label={label} direction="ltr">
        {s.under && <g className="gk-under" aria-hidden="true">{s.under.map((u, i) => <path key={i} className={u.cls} d={u.d} />)}</g>}
        {(s.fills || []).map((f, i) => <polygon key={`f${i}`} className={`gk-fill is-body${f.ok ? ' is-ok' : ''}`} points={pts(f.pts)} />)}
        {(s.marks || []).map((m, i) => m.k === 'thin' && <path key={`q${i}`} className="qlp-thin" d={m.d} />)}
        {[...s.lines].sort((a, b) => (b.k === 'rail') - (a.k === 'rail')).map((l, i) => <line key={`l${i}`} className={`${KIND[l.k]}${l.ok ? ' is-ok' : ''}`} x1={l.a[0].toFixed(1)} y1={l.a[1].toFixed(1)} x2={l.b[0].toFixed(1)} y2={l.b[1].toFixed(1)} />)}
        {(s.marks || []).map((m, i) => m.k !== 'thin' && <path key={`m${i}`} className="gk-mark gk-arc" d={m.d} />)}
        {s.texts.map((t, i) => <text key={`t${i}`} className={`gk-t gk-t--${t.k}${t.ok ? ' is-found' : ''}`} x={t.x.toFixed(1)} y={t.y.toFixed(1)} textAnchor="middle" dominantBaseline="central">{t.t}</text>)}
      </svg>
    </div>
  );
}
export default function LivePic({ v, draw, label, children }) {
  const at = useGlide(v);
  return <><Scene s={draw(at)} label={label} />{children}</>;
}

function Tell({ view, onView }) {
  useLayoutEffect(() => { onView(view); }, [view.v, view.tested, view.over]);   // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
export function useLive() {
  const [now, setNow] = useState({ key: null, list: {} });
  const put = (key, i, view) => setNow((n) => ({ key, list: { ...(n.key === key ? n.list : {}), [i]: view } }));
  return {
    of: (it, i, start) => (now.key === it.key && now.list[i]) || { v: start, tested: null, over: false },
    step: (it, i, props) => onceStep({ ...props, stage: (view) => <Tell view={view} onView={(x) => put(it.key, i, x)} /> }),
  };
}
