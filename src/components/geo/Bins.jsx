'use client';
/* Bins: cards → bins (qtypes geometry plan v2 §3, K0b; prefix gk-bn-; the SB ideas; generalises st-2-5-f).
   The main way: tap a card (it lifts), then tap a bin. Drag is extra: a mouse / pen drags at once; a finger holds
   ~0.3s first (a quick swipe over the cards still scrolls the page). Keyboard: Tab to a card, Enter / Space lifts it,
   Tab to a bin, Enter / Space drops it there; Esc puts it down. A card in a bin is tapped to lift it again; the tray
   takes cards back. Match / pick = bins with cap (a full bin gives its card back to where the new one came from).
   Props: cards [{ id, label (aria, Hebrew), body (node) }], bins [{ id, title, cap? }], place { card: bin | null },
   onPlace(place), per ({ card: 'ok' | 'bad' } after a check: ✓ / ✕ on the card), locked, look ({ card: state } the dev
   sheet forces: idle · focus · lifted · dragging · placed · locked · ok · bad), trayTitle.
   Cards ≥ 64×56 (mini figures ≥ 56px, marks 2px); at most 2 bins in a row at 320.
   Added for the sorting step (src/components/sort, 2026-12-21; every default = exactly as before):
     layout  'cols' | 'rows' | 'grid' | 'list' | 'row': the compact look of src/styles/qt-sort.css: no tray title, a landing
             slot in every box, the card in the hand repeated in a slim line under the top bar while it is off screen,
             and the page scrolls by itself when a dragged card is held near its top / bottom edge.
     auto    the next tray card is always in the hand (one tap a card). One rule for a tap on a placed card (binsTap): a full
             hand puts its card in that box (the middle of a narrow box IS its cards; a full place, cap, swaps as for a tap
             on the place itself); an empty hand (the tray is empty, or Esc) takes the card. To correct before the tray is
             empty: "ביטול" in the tray, where the card left a gap: the last card is in the hand again (once more: the one
             before it); or drag. Taps within TWICE_MS of a move are the same tap (else a double tap would drop the next
             card too). The names for screen readers say what a tap does now.
     fixed   [ids] right cards that stay: ✓, never lifted (not together with cap).   notes  { id: a small line on the card }
     seam    i = ✕ between bins i and i + 1.   trayNote  the tray's line once it is empty.
     bins    also { name } (aria text when title is a node). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-geo-kit.css';
import { binsMove, binsTap, binsTrail, binsBack } from './interact-core';

const HOLD_MS = 280, SLOP = 8, TWICE_MS = 350;
const NONE = [];
const BACK = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></svg>;   // as in EqBox
/** scroll speed (px a frame) for a card held near the top (under the top bar) or the bottom edge */
const edge = (y) => (y < 96 ? -Math.min(16, 3 + (96 - y) / 4) : y > window.innerHeight - 72 ? Math.min(16, 3 + (y - window.innerHeight + 72) / 4) : 0);

function Card({ c, state, onTap, onDragStart, disabled, note, fixed, say, through }) {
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
      ref={ref} type="button" className={`gk-bn-card is-${state}${fixed ? ' is-fixed' : ''}${through ? ' is-through' : ''}`} data-card={c.id} aria-label={say || c.label} aria-pressed={through ? undefined : state === 'lifted'}
      disabled={disabled && !res} onClick={onTap}
    >
      <span className="gk-bn-body">{c.body}</span>
      {note && <span className="gk-bn-note">{note}</span>}
      {res && <span className={`gk-bn-badge is-${state}`} aria-hidden="true">{state === 'ok' ? '✓' : '✕'}</span>}
    </button>
  );
}

export default function Bins({ cards, bins, place, onPlace, per = {}, locked, look, trayTitle = 'הכרטיסים', layout, auto, fixed = NONE, notes, seam, trayNote }) {
  const [byHand, setLift] = useState(null);               // the card the student lifted
  const [down, setDown] = useState(false);                // auto: Esc put the next card down
  const [pinned, setPinned] = useState(false);
  const [drag, setDrag] = useState(null);                 // { id, x, y, over }
  const dragRef = useRef(null);
  const live = useRef({});
  live.current = { place, onPlace, bins };
  const next = auto && !down && !locked && !drag ? cards.find((c) => (place[c.id] ?? null) === null) : null;
  const lift = byHand ?? (next ? next.id : null);         // the card in the hand
  const movedAt = useRef(-1e9);
  const tapAt = useRef({ id: null, t: 0 });
  const landed = useRef(null);
  const [trail, setTrail] = useState(NONE);               // auto: the moves "ביטול" can take back
  const back = auto && !locked && !look ? binsBack(trail, place) : null;
  const refocus = useRef(null);
  const twice = () => !!auto && Date.now() - movedAt.current < TWICE_MS;

  const move = (card, bin) => { movedAt.current = Date.now(); landed.current = bin; setDown(false); const { place: p, onPlace: op, bins: b } = live.current; setLift(null); const after = binsMove(p, card, bin, b); if (auto) setTrail((t) => binsTrail(t, p, after, card)); if (op) op(after); };
  const undo = (e) => {
    if (!back || twice()) return;
    movedAt.current = Date.now();
    if (document.activeElement === e.currentTarget) refocus.current = back.card;
    setDown(false);
    setLift((back.before[back.card] ?? null) === null ? back.card : null);
    setTrail((t) => t.slice(0, -1));
    if (onPlace) onPlace(back.before);
  };
  const endAt = useRef(0);
  const onDragStart = useRef((id, pointerId, start, el, touch) => {
    const r = el.getBoundingClientRect();
    const d = { id, x: start[0], y: start[1], y0: start[1], dx: start[0] - r.left, dy: start[1] - r.top, w: r.width, h: r.height, over: null, touch: !!touch };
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
    let raf = 0;
    const tick = () => {
      const d = dragRef.current, e = d ? edge(d.y) : 0;
      const v = e && Math.sign(d.y - d.y0) === Math.sign(e) && Math.abs(d.y - d.y0) > SLOP ? e : 0;   // only towards the edge: a card picked up near it stays put
      if (v) { const y = window.scrollY; window.scrollBy({ top: v, behavior: 'instant' }); if (window.scrollY !== y) at(d.x, d.y); }
      raf = requestAnimationFrame(tick);
    };
    if (layout) raf = requestAnimationFrame(tick);
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('touchend', tend);
    window.addEventListener('touchcancel', tend);
    return () => {
      cancelAnimationFrame(raf);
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

  // the card in the hand is off screen (a long tray on a small phone): repeat it in a line under the top bar
  useEffect(() => {
    const el = layout && lift && root.current && root.current.querySelector(`[data-card="${lift}"]`);
    if (!el || typeof IntersectionObserver === 'undefined') { setPinned(false); return undefined; }
    const io = new IntersectionObserver(([e]) => setPinned(e.intersectionRatio < 0.6 && e.boundingClientRect.top < 60), { rootMargin: '-60px 0px 0px 0px', threshold: [0, 0.6, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, [lift, layout, place]);
  // keyboard: a moved card takes the focus with it; put it on the box where it landed
  useEffect(() => {
    const b = landed.current, r = refocus.current;
    landed.current = refocus.current = null;
    if (r && root.current) { const el = root.current.querySelector(`[data-card="${r}"]`); if (el) el.focus({ preventScroll: true }); return; }   // taken back: the focus is on the card in the hand
    if (!auto || !b || !root.current || (document.activeElement && document.activeElement !== document.body)) return;
    const h = root.current.querySelector(`[data-bin="${b}"] > .gk-bn-head:not(:disabled)`);
    if (h) h.focus({ preventScroll: true });
  }, [place, auto]);

  const stateOf = (id) => {
    if (look && look[id]) return look[id];
    if (auto && !locked && (byHand === id || (drag && drag.id === id))) return drag ? 'dragging' : 'lifted';   // the ✕ card in the hand looks lifted
    if (per[id]) return per[id];
    if (fixed.includes(id)) return 'ok';
    if (locked) return 'locked';
    if (drag && drag.id === id) return 'dragging';
    if (lift === id) return 'lifted';
    return place[id] ? 'placed' : 'idle';
  };
  const tapCard = (id) => {
    if (locked || look || fixed.includes(id) || twice() || Date.now() - endAt.current < 350) return;
    if (auto) {
      const t = tapAt.current;
      tapAt.current = { id, t: Date.now() };
      if (t.id === id && Date.now() - t.t < TWICE_MS) return;
      const does = binsTap(place, id, lift, byHand !== null);
      if (does.put) { move(lift, does.put); return; }
      setDown(false);
      setLift(does.down ? null : id);
      return;
    }
    setLift((l) => (l === id ? null : id));
  };
  const tapBin = (bin) => { if (locked || look || !lift || twice()) return; move(lift, bin); };
  const dis = !!locked || !!look;
  /** auto: the spoken name of a card says what a tap on it does now */
  const sayOf = (c) => {
    if (!auto || dis || fixed.includes(c.id)) return {};
    const b = bins.find((x) => x.id === place[c.id]), name = b && (b.name ?? (typeof b.title === 'string' ? b.title : ''));
    const does = binsTap(place, c.id, lift, byHand !== null), at = name ? `${c.label}, ${name}` : c.label;
    if (does.put) return { through: true, say: name ? `${c.label}. ${name}: הניחו כאן` : `${c.label}. הניחו כאן` };
    return { say: lift === c.id ? at : `${at}. קחו את הכרטיס` };
  };
  const inBin = (b) => cards.filter((c) => (place[c.id] ?? null) === b);
  const slot = (b, list) => !!layout && !dis && b !== null && !(list.length && bins.find((x) => x.id === b).cap);
  const zone = (b, title, list, cls = '', name = title) => (
    <div
      key={b || '_tray'} className={`gk-bn-zone${cls}${drag && drag.over === (b || '_tray') ? ' is-over' : ''}${lift ? ' is-armed' : ''}`}
      data-bin={b || '_tray'} onClick={(e) => { if (!e.target.closest('.gk-bn-card, .gk-bn-back')) tapBin(b); }}   // anywhere in the bin but a card (the head's click bubbles here: once)
    >
      {!(layout && b === null) && <button type="button" className="gk-bn-head" disabled={dis || !lift} aria-label={lift ? `${name}: הניחו כאן` : name}>
        <span>{title}</span>{lift && (place[lift] ?? null) !== b && <span className="gk-bn-drop" aria-hidden="true">הניחו כאן</span>}
      </button>}
      <div className="gk-bn-cards">
        {list.map((c) => <Card key={c.id} c={c} state={stateOf(c.id)} onTap={() => tapCard(c.id)} onDragStart={onDragStart} disabled={dis || fixed.includes(c.id)} fixed={fixed.includes(c.id)} note={notes && notes[c.id]} {...sayOf(c)} />)}
        {slot(b, list) && <span className="gk-bn-slot" aria-hidden="true" />}
        {b === null && back && <button type="button" className="gk-bn-back" aria-label={`ביטול: ${(cards.find((c) => c.id === back.card) || {}).label}`} onClick={undo}>{BACK}<span>ביטול</span></button>}
        {b === null && !list.length && trayNote && !dis && <span className="gk-bn-traynote">{trayNote}</span>}
      </div>
    </div>
  );
  const dc = drag && cards.find((c) => c.id === drag.id);
  return (
    <div ref={root} className={`gk-bn${layout ? ` is-compact is-${layout}` : ''}${drag ? ' is-dragging' : ''}`} onKeyDown={(e) => { if (e.key === 'Escape') { setLift(null); setDown(true); } }}>
      {pinned && lift && !dis && <div className="gk-bn-pin" aria-hidden="true"><span className="gk-bn-pin-in"><span className="gk-bn-body">{(cards.find((c) => c.id === lift) || {}).body}</span></span></div>}
      {!(layout && dis) && zone(null, trayTitle, inBin(null), ' gk-bn-tray')}
      <div className="gk-bn-bins">{bins.map((b, i) => (
        <React.Fragment key={b.id}>
          {zone(b.id, b.title, inBin(b.id), '', b.name)}
          {seam === i && <span className="gk-bn-seam" aria-hidden="true">✕</span>}
        </React.Fragment>
      ))}</div>
      {dc && (
        <div className="gk-bn-ghost" aria-hidden="true" style={{ width: drag.w, height: drag.h, transform: `translate(${drag.x - drag.dx}px, ${drag.y - drag.dy}px)` }}>
          <span className="gk-bn-body">{dc.body}</span>
        </div>
      )}
    </div>
  );
}
