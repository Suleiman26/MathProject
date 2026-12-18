'use client';
/* Bins: cards → bins (qtypes geometry plan v2 §3, K0b; prefix gk-bn-; the SB ideas; generalises st-2-5-f).
   The main way: tap a card (it lifts), then tap a bin. Drag is extra: a mouse / pen drags at once; a finger holds
   ~0.3s first (a quick swipe over the cards still scrolls the page). Keyboard: Tab to a card, Enter / Space lifts it,
   Tab to a bin, Enter / Space drops it there; Esc puts it down. A card in a bin is tapped to lift it again; the tray
   takes cards back. Match / pick = bins with cap (a full bin gives its card back to where the new one came from).
   Props: cards [{ id, label (aria, Hebrew), body (node) }], bins [{ id, title, cap? }], place { card: bin | null },
   onPlace(place), per ({ card: 'ok' | 'bad' } after a check: ✓ / ✕ on the card), locked, look ({ card: state } the dev
   sheet forces: idle · focus · lifted · dragging · placed · locked · ok · bad), trayTitle.
   Cards ≥ 64×56 (mini figures ≥ 56px, marks 2px); at most 2 bins in a row at 320. */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-geo-kit.css';
import { binsMove } from './interact-core';

const HOLD_MS = 280, SLOP = 8;

function Card({ c, state, onTap, onDragStart, disabled }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || disabled) return undefined;
    let t = null, start = null, armed = false;
    const clear = () => { clearTimeout(t); t = null; };
    const down = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      start = [e.clientX, e.clientY];
      armed = false;
      if (e.pointerType === 'touch') t = setTimeout(() => { armed = true; onDragStart(c.id, e.pointerId, start, el, true); }, HOLD_MS);
    };
    const move = (e) => {
      if (!start) return;
      const d = Math.hypot(e.clientX - start[0], e.clientY - start[1]);
      if (e.pointerType === 'touch') { if (!armed && d > SLOP) { clear(); start = null; } return; }
      if (d > 4 && !armed) { armed = true; onDragStart(c.id, e.pointerId, start, el); }
    };
    const up = () => { clear(); start = null; };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    return () => { clear(); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, [c.id, disabled, onDragStart]);
  const res = state === 'ok' || state === 'bad';
  return (
    <button
      ref={ref} type="button" className={`gk-bn-card is-${state}`} data-card={c.id} aria-label={c.label} aria-pressed={state === 'lifted'}
      disabled={disabled && !res} onClick={onTap}
    >
      <span className="gk-bn-body">{c.body}</span>
      {res && <span className={`gk-bn-badge is-${state}`} aria-hidden="true">{state === 'ok' ? '✓' : '✕'}</span>}
    </button>
  );
}

export default function Bins({ cards, bins, place, onPlace, per = {}, locked, look, trayTitle = 'הכרטיסים' }) {
  const [lift, setLift] = useState(null);
  const [drag, setDrag] = useState(null);                 // { id, x, y, over }
  const dragRef = useRef(null);
  const live = useRef({});
  live.current = { place, onPlace, bins };

  const move = (card, bin) => { const { place: p, onPlace: op, bins: b } = live.current; setLift(null); if (op) op(binsMove(p, card, bin, b)); };
  const endAt = useRef(0);
  const onDragStart = useRef((id, pointerId, start, el, touch) => {
    const r = el.getBoundingClientRect();
    const d = { id, x: start[0], y: start[1], dx: start[0] - r.left, dy: start[1] - r.top, w: r.width, h: r.height, over: null, touch: !!touch };
    dragRef.current = d;
    setDrag(d);
    setLift(null);
    try { el.setPointerCapture(pointerId); } catch { /* old engines */ }
  }).current;

  // while a card is dragged: follow the pointer, never scroll the page, drop on the bin under the finger
  useEffect(() => {
    if (!drag) return undefined;
    const binAt = (x, y) => { const el = document.elementFromPoint(x, y); const b = el && el.closest && el.closest('[data-bin]'); return b ? b.getAttribute('data-bin') : null; };
    const at = (x, y) => { const d = dragRef.current; if (!d) return; d.x = x; d.y = y; d.over = binAt(x, y); setDrag({ ...d }); };
    const drop = (x, y) => {
      const d = dragRef.current;
      dragRef.current = null;
      setDrag(null);
      endAt.current = Date.now();
      if (!d) return;
      const b = x == null ? null : binAt(x, y);
      if (b) move(d.id, b === '_tray' ? null : b);
    };
    // a finger: touch events carry the drag (a browser may cancel the pointer once it thinks of scrolling)
    const mv = (e) => { const d = dragRef.current; if (d && !d.touch) at(e.clientX, e.clientY); };
    const up = (e) => { const d = dragRef.current; if (d && !d.touch) drop(e.clientX, e.clientY); };
    const cancel = () => { const d = dragRef.current; if (d && !d.touch) drop(null, null); };
    const tend = (e) => { const d = dragRef.current; if (!d || !d.touch) return; const t = e.changedTouches[0]; drop(t ? t.clientX : null, t ? t.clientY : null); };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('touchend', tend);
    window.addEventListener('touchcancel', tend);
    return () => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('touchend', tend); window.removeEventListener('touchcancel', tend);
    };
  }, [!!drag]); // eslint-disable-line react-hooks/exhaustive-deps

  // iOS Safari only lets a touchmove listener that existed when the touch began stop the scroll: so one permanent
  // non-passive listener on the root, which stops the page only while a finger drag is armed (else the page scrolls)
  const root = useRef(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    const tmove = (e) => {
      const d = dragRef.current;
      if (!d || !d.touch) return;
      if (e.cancelable) e.preventDefault();
      const t = e.touches[0];
      if (t) { d.x = t.clientX; d.y = t.clientY; const h = document.elementFromPoint(t.clientX, t.clientY); const b = h && h.closest && h.closest('[data-bin]'); d.over = b ? b.getAttribute('data-bin') : null; setDrag({ ...d }); }
    };
    el.addEventListener('touchmove', tmove, { passive: false });
    return () => el.removeEventListener('touchmove', tmove);
  }, []);

  const stateOf = (id) => {
    if (look && look[id]) return look[id];
    if (per[id]) return per[id];
    if (locked) return 'locked';
    if (drag && drag.id === id) return 'dragging';
    if (lift === id) return 'lifted';
    return place[id] ? 'placed' : 'idle';
  };
  const tapCard = (id) => { if (locked || look || Date.now() - endAt.current < 350) return; setLift((l) => (l === id ? null : id)); };
  const tapBin = (bin) => { if (locked || look || !lift) return; move(lift, bin); };
  const dis = !!locked || !!look;
  const inBin = (b) => cards.filter((c) => (place[c.id] ?? null) === b);
  const zone = (b, title, list, cls = '') => (
    <div
      key={b || '_tray'} className={`gk-bn-zone${cls}${drag && drag.over === (b || '_tray') ? ' is-over' : ''}${lift ? ' is-armed' : ''}`}
      data-bin={b || '_tray'} onClick={(e) => { if (!e.target.closest('.gk-bn-card')) tapBin(b); }}   // anywhere in the bin but a card (the head's click bubbles here: once)
    >
      <button type="button" className="gk-bn-head" disabled={dis || !lift} aria-label={lift ? `${title}: הניחו כאן` : title}>
        <span>{title}</span>{lift && (place[lift] ?? null) !== b && <span className="gk-bn-drop" aria-hidden="true">הניחו כאן</span>}
      </button>
      <div className="gk-bn-cards">
        {list.map((c) => <Card key={c.id} c={c} state={stateOf(c.id)} onTap={() => tapCard(c.id)} onDragStart={onDragStart} disabled={dis} />)}
      </div>
    </div>
  );
  const dc = drag && cards.find((c) => c.id === drag.id);
  return (
    <div ref={root} className={`gk-bn${drag ? ' is-dragging' : ''}`} onKeyDown={(e) => { if (e.key === 'Escape') setLift(null); }}>
      {zone(null, trayTitle, inBin(null), ' gk-bn-tray')}
      <div className="gk-bn-bins">{bins.map((b) => zone(b.id, b.title, inBin(b.id)))}</div>
      {dc && (
        <div className="gk-bn-ghost" aria-hidden="true" style={{ width: drag.w, height: drag.h, transform: `translate(${drag.x - drag.dx}px, ${drag.y - drag.dy}px)` }}>
          <span className="gk-bn-body">{dc.body}</span>
        </div>
      )}
    </div>
  );
}
