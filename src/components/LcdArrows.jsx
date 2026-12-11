'use client';
/* "Multiply the whole equation by the common denominator" (fixes board #164, Sulaiman 2026-12-11):
   the whole equation sits inside one pair of brackets, the multiplier "·3" is raised at the top right
   of the closing bracket (like a power), and a curved arrow runs from it down to every term of the
   equation. To the right: an arrow and the equation after the multiplication, each new term in the
   colour of the arrow that made it.

   <LcdArrows by="3"
     sides={[[<Frac num="x" den="3" />, '+', '2'], ['5']]}     // terms and the signs between them
     result={[['x', '+', '6'], ['15']]} />                      // same shape: one result term per term

   The arrows are measured from the real term positions (ResizeObserver), so they follow any font size
   and screen width, and draw in once when first seen (not with prefers-reduced-motion).
   Styles: src/styles/lcd-arrows.css (prefix la-). */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import '@/styles/lcd-arrows.css';

const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const isOp = (t) => t === '+' || t === '-' || t === '−';
const opText = (t) => (t === '+' ? ' + ' : ' − ');

export default function LcdArrows({ by, sides, result }) {
  const boxRef = useRef(null);
  const byRef = useRef(null);
  const termRefs = useRef([]);
  const rootRef = useRef(null);
  const [geo, setGeo] = useState(null);
  const [seen, setSeen] = useState(false);
  const count = sides.flat().filter((t) => !isOp(t)).length;

  useIso(() => {
    const box = boxRef.current;
    if (!box || !byRef.current) return undefined;
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const br = box.getBoundingClientRect();
        if (!br.width || !byRef.current) return;
        const fs = parseFloat(getComputedStyle(box).fontSize) || 16;
        const b = byRef.current.getBoundingClientRect();
        const pts = termRefs.current.slice(0, count).map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left + r.width / 2 - br.left, t: r.top - br.top };
        });
        if (pts.length !== count) return;
        const sy = b.top - br.top + 0.02 * fs;                 // leave from the top edge of the raised "·3" (drawn above the arcs)
        const top = Math.min(sy, ...pts.map((p) => p.t));
        const off = 0.16 * fs;
        // the term nearest to the multiplier gets the lowest arc; farther terms arch higher (never crossing)
        const order = pts.map((p, i) => i).sort((i, j) => pts[j].x - pts[i].x);
        const arcs = pts.map((p, i) => {
          const rank = order.indexOf(i);                        // 0 = nearest
          const sx = b.left - br.left + b.width * 0.45 + (rank - (count - 1) / 2) * off;
          const cy = top - (0.55 + 0.5 * rank) * fs;
          const ey = p.t - 0.08 * fs;
          const w = 0.15 * fs, L = 0.24 * fs;
          return {
            k: i,
            d: `M${sx.toFixed(1)} ${sy.toFixed(1)}C${sx.toFixed(1)} ${cy.toFixed(1)} ${p.x.toFixed(1)} ${cy.toFixed(1)} ${p.x.toFixed(1)} ${(ey - L * 0.35).toFixed(1)}`,
            head: `M${(p.x - w).toFixed(1)} ${(ey - L).toFixed(1)}L${p.x.toFixed(1)} ${ey.toFixed(1)}L${(p.x + w).toFixed(1)} ${(ey - L).toFixed(1)}`,
          };
        });
        setGeo({ w: br.width, h: br.height, sw: Math.max(1.6, 0.085 * fs), arcs });
      });
    };
    measure();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(box);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure).catch(() => {});
    return () => { cancelAnimationFrame(raf); if (ro) ro.disconnect(); };
  }, [count]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || seen) return undefined;
    if (typeof IntersectionObserver !== 'function') { setSeen(true); return undefined; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);

  // one side of an equation: terms (optionally each wrapped) and the signs between them
  function side(list, wrap) {
    return list.map((t, i) => (isOp(t)
      ? <span className="la-op" key={i}>{opText(t)}</span>
      : <React.Fragment key={i}>{wrap(t)}</React.Fragment>));
  }
  let n = 0;
  const lhs = sides.map((s) => side(s, (t) => { const k = n++; return <span className="la-t" ref={(el) => { termRefs.current[k] = el; }}>{t}</span>; }));
  let m = 0;
  const rhs = result && result.map((s) => side(s, (t) => { const k = m++; return <span className={`la-p la-c${(k % 4) + 1}`} style={{ '--la-i': k }}>{t}</span>; }));

  return (
    <span ref={rootRef} className={'la' + (seen ? ' la--go' : '')} dir="ltr">
      <span className="la-box" ref={boxRef}>
        <span className="la-eq">
          <span className="la-br la-br--l" aria-hidden="true" />
          {lhs[0]}<span className="la-op">{' = '}</span>{lhs[1]}
          <span className="la-br la-br--r" aria-hidden="true" />
          <span className="la-by" ref={byRef}>·{by}</span>
        </span>
        {geo && (
          <svg className="la-svg" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`} aria-hidden="true" focusable="false">
            {geo.arcs.map((a) => (
              <g key={a.k} className={`la-a la-c${(a.k % 4) + 1}`} style={{ '--la-i': a.k }} strokeWidth={geo.sw}>
                <path className="la-arc" d={a.d} pathLength="1" />
                <path className="la-head" d={a.head} />
              </g>
            ))}
          </svg>
        )}
      </span>
      {rhs && (
        <span className="la-res">
          <span className="la-go" aria-hidden="true">⟶</span>
          <span className="la-eq">{rhs[0]}<span className="la-op">{' = '}</span>{rhs[1]}</span>
        </span>
      )}
    </span>
  );
}
