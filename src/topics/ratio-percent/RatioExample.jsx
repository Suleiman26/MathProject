'use client';
/* "דוגמה: איך כותבים יחס?" (fixes board #194, Sulaiman): a sentence and, right under it, the ratio, with an
   arrow from the first thing named to its number and one from the second to its number, so the student SEES
   that the order of the words is the order of the numbers. The sentence is read right to left and the ratio
   left to right, so the arrows cross: each pair has its own colour, and the second arrow passes over the
   first with a white edge.
   The arrows are measured from the real word and number (ResizeObserver, fonts), as in
   src/components/DistributeArrows.jsx, so they end at them at any width or font size.
   Story and numbers are not of the practice (RATIO_CTXS / RATIO_BASE in ./Topic.jsx), so nothing is given away.
   Open on a first visit; it folds to its title when the student goes on to a new exercise (at > 0) or closes
   it, and stays folded on this device. Styles: src/styles/ratio-example.css (prefix rxe-). */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import '@/styles/ratio-example.css';

const KEY = 'mp-ratio-example';
const load = () => { try { return localStorage.getItem(KEY) !== 'closed'; } catch (e) { return true; } };
const save = (open) => { try { localStorage.setItem(KEY, open ? 'open' : 'closed'); } catch (e) {} };

function Draw() {
  const box = useRef(null);
  const w1 = useRef(null), w2 = useRef(null), n1 = useRef(null), n2 = useRef(null);
  const [geo, setGeo] = useState(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const measure = () => {
      const o = el.getBoundingClientRect();
      if (!o.width) return;
      const arrow = (from, to) => {
        const a = from.current.getBoundingClientRect(), b = to.current.getBoundingClientRect();
        const x1 = a.left + a.width / 2 - o.left, y1 = a.bottom - o.top + 3;
        const x2 = b.left + b.width / 2 - o.left, y2 = b.top - o.top - 4;
        const h = y2 - y1, r = (n) => n.toFixed(1);
        return {
          d: `M${r(x1)} ${r(y1)}C${r(x1)} ${r(y1 + h * 0.55)} ${r(x2)} ${r(y2 - h * 0.6)} ${r(x2)} ${r(y2)}`,
          head: `M${r(x2 - 6)} ${r(y2 - 7)}L${r(x2)} ${r(y2)}L${r(x2 + 6)} ${r(y2 - 7)}`,
        };
      };
      setGeo({ w: o.width, h: o.height, arcs: [arrow(w1, n1), arrow(w2, n2)] });
    };
    measure();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    if (ro) [box, w1, w2, n1, n2].forEach((r) => ro.observe(r.current));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (box.current) measure(); }).catch(() => {});
    return () => { if (ro) ro.disconnect(); };
  }, []);
  return (
    <div className="rxe-draw" ref={box}>
      <span className="rxe-say">היחס בין</span>
      <div className="rxe-pair">
        <div className="rxe-words"><b className="rxe-1" ref={w1}>תרכיז</b> <b className="rxe-2" ref={w2}>למים</b></div>
        <div className="rxe-ratio" dir="ltr"><b className="rxe-1" ref={n1}>3</b><span>:</span><b className="rxe-2" ref={n2}>8</b></div>
      </div>
      {geo && (
        <svg className="rxe-svg" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`} aria-hidden="true" focusable="false">
          {geo.arcs.map((a, i) => (
            <g key={i} className={`rxe-a rxe-a${i + 1}`}>
              {i > 0 && <path className="rxe-halo" d={a.d} />}
              <path className="rxe-arc" d={a.d} pathLength="1" />
              <path className="rxe-head" d={a.head} />
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}

export default function RatioExample({ at }) {
  const [open, setOpen] = useState(load);
  const first = useRef(at);
  const set = (o) => { setOpen(o); save(o); };
  useEffect(() => { if (at !== first.current) { first.current = at; set(false); } }, [at]);
  return (
    <div className={`rxe${open ? ' is-open' : ''}`}>
      <button type="button" className="rxe-t" aria-expanded={open} onClick={() => set(!open)}>
        דוגמה: איך כותבים יחס?
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 6l4.5 4.5L12.5 6" /></svg>
      </button>
      {open && (
        <div className="rxe-body">
          <p>בקנקן לימונדה יש <b className="rxe-1">3 כוסות תרכיז</b> ו-<b className="rxe-2">8 כוסות מים</b>.</p>
          <Draw />
          <p className="rxe-rule">סדר המילים הוא סדר המספרים: מה שהוזכר ראשון נכתב ראשון, בצד שמאל.</p>
          <p className="rxe-rev">והיחס בין <b className="rxe-2">מים</b> <b className="rxe-1">לתרכיז</b> הוא <span className="rxe-mini" dir="ltr"><b className="rxe-2">8</b> : <b className="rxe-1">3</b></span></p>
        </div>
      )}
    </div>
  );
}
