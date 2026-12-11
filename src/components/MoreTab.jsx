'use client';
/* Tab "תרגול נוסף": one tab for all the extra question types of a chapter (qtypes).
   A segmented chip row picks the type; that type's exercise is drawn below it.
   types = [{ id, label, Comp }] (the chapter owns the list; a new type = one more entry).
   active / onPick: the chosen id lives in the chapter, so it is kept when the student leaves the tab.
   Link to one type: ?ch=<chapter>&sub=תרגול נוסף&type=<id> (TopicView opens the chapter and the tab,
   this reads type= once and then removes it from the address).
   On a narrow screen the chips wrap to a second line (never a hidden sideways scroll); with one type
   the chip row is hidden but stays in the page, so the stats name the type from day one. Switching type mounts the new exercise fresh, so no feedback of the
   other type stays on the page.
   The active chip has the class "mt-chip active"; mp-runtime adds its label to the answer stats
   ("1. ביטוי אלגברי › תרגול נוסף › גפרורים"). Styles: src/styles/moretab.css (classes mt-*, loaded on every topic page). */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

export default function MoreTab({ types, active, onPick }) {
  const current = types.find((t) => t.id === active) || types[0];
  const row = useRef(null);
  const [thumb, setThumb] = useState(null); // where the sliding white pill sits

  // ?type=<id>: open that chip once, then keep the address clean
  useEffect(() => {
    try {
      const u = new URL(window.location.href);
      const want = u.searchParams.get('type');
      if (!want) return;
      if (types.some((t) => t.id === want)) onPick(want);
      u.searchParams.delete('type');
      window.history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (e) {}
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // the pill slides under the chosen chip (measured, so any label length works)
  useLayoutEffect(() => {
    const el = row.current;
    if (!el) return undefined;
    const place = () => {
      const b = el.querySelector('.mt-chip.active');
      if (b) setThumb({ x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight });
    };
    place();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  }, [current.id]);

  function choose(id) {
    if (id === current.id) return;
    onPick(id);
  }
  function keys(e) {
    // arrows move between chips (right/left are reversed in a right-to-left row)
    const i = types.findIndex((t) => t.id === current.id);
    const step = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = types[(i + step + types.length) % types.length];
    onPick(next.id);
    setTimeout(() => { const b = row.current && row.current.querySelector('.mt-chip.active'); if (b) b.focus(); }, 0);
  }

  const Comp = current.Comp;
  const one = types.length < 2; // one type only: the row is hidden (kept for the stats label)
  return (
    <>
      <div className="mt-bar" hidden={one}>
        <div className={`mt-row${types.length > 2 ? ' is-many' : ''}`} role="tablist" aria-label="סוג התרגיל" ref={row} onKeyDown={keys}>
          {thumb && <span className="mt-thumb" aria-hidden="true" style={{ transform: `translate(${thumb.x}px, ${thumb.y}px)`, width: thumb.w, height: thumb.h }} />}
          {types.map((t) => (
            <button
              key={t.id} type="button" role="tab" id={`mt-${t.id}`}
              aria-selected={t.id === current.id} tabIndex={t.id === current.id ? 0 : -1}
              className={`mt-chip${t.id === current.id ? ' active' : ''}`}
              onClick={() => choose(t.id)}
            >{t.label}</button>
          ))}
        </div>
      </div>
      <div role="tabpanel" aria-labelledby={`mt-${current.id}`}>
        <Comp key={current.id} />
      </div>
    </>
  );
}
