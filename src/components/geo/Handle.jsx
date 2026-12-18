'use client';
/* Handle: drag a point of a geometry figure (qtypes geometry plan v2 §3, K0b; prefix gk-hd-).
   Mouse, finger and keyboard. Lives INSIDE a GeoFig as a child: <GeoFig fig={…} pad={30}>{(L) => <Handle L={L} …/>}</GeoFig>
   (a live figure carries fig.frame + a fixed pad, so the drawing never rescales while it moves).
   Props: L, at (maths point), c (constraint: free / line / lattice / circle / path, see interact-core), magnets
   [{ id, p }] (a neutral snap within 12px: never green), accept(p) → bool (refused spots are skipped), onMove(p, info),
   onDrop(p), onCheck() (Enter = בדיקה), label (Hebrew, aria), valueText (what a screen reader hears), locked,
   result ('ok' | 'bad': ring + ✓ / ✕, never colour alone), hint (the 2-arrow hint: first exercise only), look (the
   dev sheet forces a state: idle · focus · dragging · snapped · locked · ok · bad).
   Look (LOCKED tokens): visible r 9, white, 2.5 ring --a-600, soft shadow; hit r 22 (44px); pressed r 11 + halo r 18
   --a-500 18%. Only the 44px hit circle takes the finger (touch-action: none there), so a finger anywhere else on the
   figure scrolls the page; drags never grade on release.
   Also exported: useDrag (pointer capture + client → SVG point; shared by NumLine and Pieces), svgPoint, HandleDot. */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-geo-kit.css';
import { toScreen, toMath } from './geo-core';
import { dragTo, keyMove, HANDLE_KEYS, SNAP_PX, constrain } from './interact-core';

const r1 = (n) => Math.round(n * 10) / 10;

export function svgPoint(el, x, y) {
  const svg = el && (el.ownerSVGElement || el);
  const m = svg && svg.getScreenCTM && svg.getScreenCTM();
  if (!m) return null;
  const pt = svg.createSVGPoint();
  pt.x = x; pt.y = y;
  const q = pt.matrixTransform(m.inverse());
  return [q.x, q.y];
}

/** pointer drag on one element: captures the pointer, gives SVG points; the element itself never lets the page scroll
    (touch-action none + a non-passive touchstart for old iOS), everything around it scrolls as usual */
export function useDrag(ref, { onStart, onMove, onEnd, enabled = true }) {
  const cb = useRef({});
  cb.current = { onStart, onMove, onEnd };
  const [dragging, setDragging] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return undefined;
    let id = null;
    const stopTouch = (e) => { if (e.cancelable) e.preventDefault(); };
    const down = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      id = e.pointerId;
      try { el.setPointerCapture(id); } catch { /* old engines */ }
      e.preventDefault();
      setDragging(true);
      const q = svgPoint(el, e.clientX, e.clientY);
      if (cb.current.onStart) cb.current.onStart(q, e);
    };
    const move = (e) => {
      if (e.pointerId !== id) return;
      e.preventDefault();
      const q = svgPoint(el, e.clientX, e.clientY);
      if (q && cb.current.onMove) cb.current.onMove(q, e);
    };
    const up = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      setDragging(false);
      if (cb.current.onEnd) cb.current.onEnd(svgPoint(el, e.clientX, e.clientY), e);
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('touchstart', stopTouch, { passive: false });
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('touchstart', stopTouch);
    };
  }, [ref, enabled]);
  return dragging;
}

const BADGE = { ok: 'M-3.6 0.2l2.4 2.4 4.8-5', bad: 'M-3 -3l6 6M3 -3l-6 6' };
/** the handle's look alone (the sheet's state tiles, NumLine) */
export function HandleDot({ look = 'idle', focus, hint, hintDir = [1, 0], badgeAt = [13, -13] }) {
  const pressed = look === 'dragging';
  const res = look === 'ok' || look === 'bad' ? look : null;
  const d = hintDir, n = Math.hypot(d[0], d[1]) || 1, u = [d[0] / n, d[1] / n];
  const chev = (k) => {
    const tip = [u[0] * k * 21, u[1] * k * 21], back = [u[0] * k * 16, u[1] * k * 16], o = [-u[1] * 4, u[0] * 4];
    return `M${r1(back[0] + o[0])} ${r1(back[1] + o[1])}L${r1(tip[0])} ${r1(tip[1])}L${r1(back[0] - o[0])} ${r1(back[1] - o[1])}`;
  };
  return (
    <>
      {(pressed || look === 'focus' || focus) && <circle className={`gk-hd-halo${pressed ? '' : ' is-focus'}`} r={pressed ? 18 : 16} />}
      {look === 'snapped' && <circle className="gk-hd-snap" r="15" />}
      <circle className="gk-hd-shadow" r={pressed ? 11 : 9} cy="1.2" />
      <circle className={`gk-hd-dot is-${look}`} r={pressed ? 11 : 9} />
      {hint && look === 'idle' && <g className="gk-hd-hint" aria-hidden="true"><path d={chev(1)} /><path d={chev(-1)} /></g>}
      {res && (
        <g className={`gk-badge is-${res}`} transform={`translate(${badgeAt[0]} ${badgeAt[1]})`} aria-hidden="true">
          <circle r="7.5" /><path d={BADGE[res]} transform="scale(.85)" />
        </g>
      )}
    </>
  );
}

export default function Handle({
  L, at, c, magnets, accept, onMove, onDrop, onCheck, label, valueText, locked, result, hint, hintDir, look, badgeAt,
}) {
  const g = useRef(null);
  const live = useRef({});
  live.current = { L, at, c, magnets, accept, onMove, onDrop };
  const [snapped, setSnapped] = useState(null);
  const [moved, setMoved] = useState(false);
  const [focusV, setFocusV] = useState(false);
  const dragging = useDrag(g, {
    enabled: !locked && !look,
    onMove: (q) => {
      const { L: l, at: p, c: cc, magnets: mg, accept: ok, onMove: om } = live.current;
      if (!q) return;
      const r = dragTo(toMath(l, q), cc, { magnets: mg, snapR: SNAP_PX / l.fit.s, accept: ok, last: p });
      setSnapped(r.snapped);
      if (r.p[0] !== p[0] || r.p[1] !== p[1]) { setMoved(true); if (om) om(r.p, r); }
    },
    onEnd: () => { const { at: p, onDrop: od } = live.current; if (od) od(p); },
  });
  const onKey = (e) => {
    if (locked || look) return;
    if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat && onCheck) onCheck(); return; }
    if (!HANDLE_KEYS.includes(e.key)) return;
    e.preventDefault();                                       // arrows never scroll the page while a handle has focus
    const nx = keyMove(at, c, e.key, { accept });
    if (!nx) return;
    setMoved(true);
    setSnapped((magnets || []).find((m) => Math.abs(m.p[0] - nx[0]) < 1e-9 && Math.abs(m.p[1] - nx[1]) < 1e-9)?.id || null);
    if (onMove) onMove(nx, { p: nx, keyboard: true });
    if (onDrop) onDrop(nx);
  };
  const S = toScreen(L, at);
  // a point on a line / path / circle has a value screen readers can say (distance along it, or degrees)
  const kind = c && c.kind, along = (kind === 'line' || kind === 'path' || kind === 'circle') ? constrain(at, c) : null;
  const aria = along ? (kind === 'circle'
    ? { 'aria-valuenow': Math.round(along.t * 100) / 100, 'aria-valuemin': c.range ? c.range[0] : -180, 'aria-valuemax': c.range ? c.range[1] : 180 }
    : { 'aria-valuenow': Math.round(along.s * 1000) / 1000, 'aria-valuemin': 0, 'aria-valuemax': Math.round((along.t ? along.s / along.t : (kind === 'line' ? Math.hypot(c.b[0] - c.a[0], c.b[1] - c.a[1]) : 0)) * 1000) / 1000 }) : {};
  const state = look || (locked ? 'locked' : result || (dragging ? 'dragging' : snapped ? 'snapped' : 'idle'));
  return (
    <g
      ref={g} className={`gk-hd${locked ? ' is-locked' : ''}${dragging ? ' is-dragging' : ''}`} transform={`translate(${r1(S[0])} ${r1(S[1])})`}
      role="slider" tabIndex={locked || look ? -1 : 0} aria-label={label} aria-valuetext={valueText} {...aria} aria-disabled={locked || undefined}
      onKeyDown={onKey} data-look={state} data-focus={focusV || undefined}
      onFocus={(e) => { let v = true; try { v = e.currentTarget.matches(':focus-visible'); } catch { /* old engines */ } setFocusV(v); }}
      onBlur={() => setFocusV(false)}
    >
      <circle className="gk-hd-hit" r="22" />
      <g className="gk-hd-face">
        <HandleDot look={state} focus={focusV && state !== 'dragging'} hint={hint && !moved} hintDir={hintDir} badgeAt={badgeAt} />
      </g>
    </g>
  );
}
