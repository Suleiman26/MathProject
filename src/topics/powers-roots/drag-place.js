'use client';
/* Shared helper of the "place the cards" types (qtypes pr-3-7-d match, pr-4-2-d sort). Additive: no older type
   uses it. Cards are buttons (tap and keyboard work through their onClick); this adds the drag:
   - props(item) goes on a card: mouse drags with the left button, touch / pen drag from the card itself (the card
     CSS sets touch-action:none, so keep cards small and the page still scrolls around them);
   - a drop target is any element inside `wrap` with data-drop="<value>" (the value comes back as a string);
   - a drag that moved less than 6px is a tap (the card's own click runs); after a real drag the click that may
     follow is swallowed: call tapped() first in the card's onClick.
   ghost = { item, x, y, over } while dragging (render it position:fixed, pointer-events:none).
   Near the top (under the top bar) or the bottom edge the page scrolls by itself while a card is held, so a far
   target can be reached (a touch drag cannot scroll the page with the finger). */
import { useRef, useState } from 'react';

export function useDragPlace({ wrap, can, onDrop }) {
  const drag = useRef(null);
  const just = useRef(false);
  const [ghost, setGhost] = useState(null);
  const auto = useRef(0);

  const targetAt = (x, y) => {
    const el = typeof document !== 'undefined' ? document.elementFromPoint(x, y) : null;
    const t = el && el.closest ? el.closest('[data-drop]') : null;
    return t && wrap.current && wrap.current.contains(t) ? t.dataset.drop : null;
  };
  /** the scroll speed near an edge (px per frame), 0 in the middle */
  const edge = (y) => {
    const h = window.innerHeight;
    if (y < 96) return -Math.min(16, 3 + (96 - y) / 4);
    if (y > h - 72) return Math.min(16, 3 + (y - (h - 72)) / 4);
    return 0;
  };
  function tick() {
    const d = drag.current;
    if (!d || !d.moved) { auto.current = 0; return; }
    const v = edge(d.y);
    if (v) {
      const before = window.scrollY;
      window.scrollBy(0, v);
      if (window.scrollY !== before) setGhost({ item: d.item, x: d.x, y: d.y, over: targetAt(d.x, d.y) });
    }
    auto.current = requestAnimationFrame(tick);
  }
  const stopAuto = () => { if (auto.current) cancelAnimationFrame(auto.current); auto.current = 0; };
  function down(e, item) {
    if (!can(item)) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag.current = { item, id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) {}
  }
  function move(e) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 6) return;
    d.moved = true;
    d.x = e.clientX; d.y = e.clientY;
    if (!auto.current) auto.current = requestAnimationFrame(tick);
    setGhost({ item: d.item, x: e.clientX, y: e.clientY, over: targetAt(e.clientX, e.clientY) });
  }
  function up(e) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    stopAuto();
    setGhost(null);
    if (!d.moved) return;
    just.current = true;
    setTimeout(() => { just.current = false; }, 0);
    const t = targetAt(e.clientX, e.clientY);
    if (t !== null) onDrop(d.item, t);
  }
  const cancel = () => { drag.current = null; stopAuto(); setGhost(null); };
  const props = (item) => ({ onPointerDown: (e) => down(e, item), onPointerMove: move, onPointerUp: up, onPointerCancel: cancel });
  const tapped = () => { if (just.current) { just.current = false; return false; } return true; };
  return { ghost, props, tapped };
}

/** the 1 : 1 move both types use: item i to place p (null = back to the pile); whoever sat in p swaps to i's old
    place. at[i] = place of item i or null. Returns the new array. */
export function moveTo(at, i, p) {
  const out = at.slice();
  const from = out[i];
  if (p !== null) { const o = out.indexOf(p); if (o >= 0 && o !== i) out[o] = from; }
  out[i] = p;
  return out;
}
