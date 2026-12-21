'use client';
/* Slider: one number the student sets (qtypes geometry plan v2 §3, K0b; prefix gk-sl-; the 9 SL ideas).
   A native <input type="range"> underneath (arrows / Home / End / PageUp / PageDown and screen readers for free),
   its own look on top, and − / + buttons of 44px. The row is LTR (small on the left), the label Hebrew above it.
   Props: label (Hebrew), value, min, max, step, onChange(v, info), fmt(v) → text (LTR, tabular), unit (said once),
   magnets [values] + snap (value units: a neutral snap, never green), onCheck() (Enter = בדיקה), locked,
   result ('ok' | 'bad': colour + ✓ / ✕), look (the dev sheet forces: idle · focus · dragging · snapped · locked · ok · bad),
   ends (show min / max under the track). A vertical swipe on the track scrolls the page (touch-action: pan-y).
   Added for the shared slider step (src/components/slide; without them nothing changes): ticks [{ v, text }] = marks on the
   track with their value under them (instead of ends) · zero = the fill starts at this value, not at the left edge ·
   hold = − / + repeat while they are held. */
import React, { useEffect, useId, useRef, useState } from 'react';
import '@/styles/qt-geo-kit.css';
import { quantize, nudge } from './interact-core';

const HOLD_MS = 420, HOLD_EVERY = 90;

export default function Slider({
  label, value, min = 0, max = 100, step = 1, onChange, fmt = String, unit, magnets = [], snap = 0, onCheck, locked,
  result, look, ends = true, ticks, zero, hold,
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
  // hold: a press longer than HOLD_MS steps again and again; the click that ends such a press is not one more step
  const press = useRef({ timer: null, ran: false });
  const live = useRef(null);
  live.current = (dir) => { const v = nudge(value, dir, o); if (v !== value) set(v, { button: true }); return v !== value; };
  const release = () => { clearTimeout(press.current.timer); press.current.timer = null; };
  useEffect(() => release, []);
  const holdOn = (dir) => (hold ? {
    onPointerDown: (e) => {
      if (e.button) return;
      release(); press.current.ran = false;
      const again = () => { press.current.ran = true; if (live.current(dir)) press.current.timer = setTimeout(again, HOLD_EVERY); };
      press.current.timer = setTimeout(again, HOLD_MS);
    },
    onPointerUp: release, onPointerCancel: release, onPointerLeave: release, onContextMenu: (e) => e.preventDefault(),
  } : null);
  const tap = (dir) => { if (hold && press.current.ran) { press.current.ran = false; return; } set(nudge(value, dir, o), { button: true }); };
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
        <button type="button" className="gk-sl-btn" aria-label={`${label}: פחות`} disabled={dis || value <= min} onClick={() => tap(-1)} {...holdOn(-1)}>−</button>
        <div className="gk-sl-track" style={{ '--gk-sl-f': f(value) }}>
          <span className="gk-sl-rail" aria-hidden="true"><span className="gk-sl-fill" style={zero == null ? undefined : { left: `${f(Math.min(zero, value)) * 100}%`, width: `${Math.abs(f(value) - f(zero)) * 100}%` }} /></span>
          {ticks && ticks.map((t) => <span key={t.v} className="gk-sl-tick" style={{ '--gk-sl-f': f(t.v) }} aria-hidden="true" />)}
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
        <button type="button" className="gk-sl-btn" aria-label={`${label}: יותר`} disabled={dis || value >= max} onClick={() => tap(1)} {...holdOn(1)}>+</button>
      </div>
      {ticks && (
        <div className="gk-sl-ticks" dir="ltr" aria-hidden="true">
          {ticks.map((t) => <span key={t.v} className={t.v === value ? 'is-here' : undefined} style={{ '--gk-sl-f': f(t.v) }}>{t.text}</span>)}
        </div>
      )}
      {ends && !ticks && <div className="gk-sl-ends" dir="ltr" aria-hidden="true"><span>{fmt(min)}</span><span>{fmt(max)}</span></div>}
    </div>
  );
}
