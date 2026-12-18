'use client';
/* Slider: one number the student sets (qtypes geometry plan v2 §3, K0b; prefix gk-sl-; the 9 SL ideas).
   A native <input type="range"> underneath (arrows / Home / End / PageUp / PageDown and screen readers for free),
   its own look on top, and − / + buttons of 44px. The row is LTR (small on the left), the label Hebrew above it.
   Props: label (Hebrew), value, min, max, step, onChange(v, info), fmt(v) → text (LTR, tabular), unit (said once),
   magnets [values] + snap (value units: a neutral snap, never green), onCheck() (Enter = בדיקה), locked,
   result ('ok' | 'bad': colour + ✓ / ✕), look (the dev sheet forces: idle · focus · dragging · snapped · locked · ok · bad),
   ends (show min / max under the track). A vertical swipe on the track scrolls the page (touch-action: pan-y). */
import React, { useId, useRef, useState } from 'react';
import '@/styles/qt-geo-kit.css';
import { quantize, nudge } from './interact-core';

export default function Slider({
  label, value, min = 0, max = 100, step = 1, onChange, fmt = String, unit, magnets = [], snap = 0, onCheck, locked,
  result, look, ends = true,
}) {
  const id = useId();
  const [drag, setDrag] = useState(false);
  const [snapped, setSnapped] = useState(false);
  const pressAt = useRef(0);
  const o = { min, max, step };
  const set = (raw, info = {}) => {
    let v = quantize(raw, o), hit = false;
    // magnets pull a DRAG only (strictly inside `snap`): keys and − / + always land on exact steps, so no value is ever out of reach
    if (info.drag) for (const m of magnets) if (Math.abs(m - v) < snap - 1e-9) { v = m; hit = true; break; }
    setSnapped(hit);
    if (v !== value && onChange) onChange(v, { ...info, snapped: hit });
  };
  const state = look || (locked ? 'locked' : result || (drag ? 'dragging' : snapped ? 'snapped' : 'idle'));
  const f = (v) => (v - min) / (max - min);
  const dis = !!locked || !!look;
  return (
    <div className={`gk-sl is-${state}`} data-look={state}>
      <div className="gk-sl-top">
        <label className="gk-sl-label" htmlFor={id}>{label}</label>
        <output className="gk-sl-out" htmlFor={id} dir="ltr">
          <span className="gk-sl-val">{fmt(value)}</span>{unit ? <span className="gk-sl-unit"> {unit}</span> : null}
          {(state === 'ok' || state === 'bad') && <span className={`gk-sl-badge is-${state}`} aria-hidden="true">{state === 'ok' ? '✓' : '✕'}</span>}
        </output>
      </div>
      <div className="gk-sl-row" dir="ltr">
        <button type="button" className="gk-sl-btn" aria-label={`${label}: פחות`} disabled={dis || value <= min} onClick={() => set(nudge(value, -1, o), { button: true })}>−</button>
        <div className="gk-sl-track" style={{ '--gk-sl-f': f(value) }}>
          <span className="gk-sl-rail" aria-hidden="true"><span className="gk-sl-fill" /></span>
          {magnets.map((m) => <span key={m} className="gk-sl-mag" style={{ '--gk-sl-f': f(m) }} aria-hidden="true" />)}
          <span className="gk-sl-thumb" aria-hidden="true" />
          <input
            id={id} className="gk-sl-in" type="range" min={min} max={max} step={step} value={value} disabled={dis}
            aria-valuetext={`${fmt(value)}${unit ? ` ${unit}` : ''}`}
            onChange={(e) => set(Number(e.target.value), { drag })}
            onPointerDown={() => { pressAt.current = Date.now(); setDrag(true); }}
            onPointerUp={() => setDrag(false)} onPointerCancel={() => setDrag(false)} onBlur={() => setDrag(false)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat && onCheck) onCheck(); } }}
          />
        </div>
        <button type="button" className="gk-sl-btn" aria-label={`${label}: יותר`} disabled={dis || value >= max} onClick={() => set(nudge(value, 1, o), { button: true })}>+</button>
      </div>
      {ends && <div className="gk-sl-ends" dir="ltr" aria-hidden="true"><span>{fmt(min)}</span><span>{fmt(max)}</span></div>}
    </div>
  );
}
