'use client';
/* The balance drawing (first built for qtypes es-4-2-d, src/topics/equation-solver/BalanceTab.jsx; shared since
   ineq-1-1-f, src/topics/inequalities/TiltScale.jsx). Drawing only: what lies on the pans, taps and rules belong to the type.
     Bag / Weight   a closed bag (its letter or weight on it) and a 1 kg weight; mini = the small copy on the table
     Scale          post, foot, beam, pivot and two pans. deg = the beam's angle (positive: the left pan is up); pan(s) = what
                    lies on pan 'L' | 'R'; children = the table under the pans. The pans hang straight.
     Fell           what came off a pan: a small copy and its count
   Needs an ancestor with the class bal-card or bal-vars (the colours). Styles: src/styles/qt-balance-pic.css */
import React, { useLayoutEffect, useRef, useState } from 'react';
import '@/styles/qt-balance-pic.css';

/* a closed paper bag; `label` = "x", or its weight after the win */
export function Bag({ label = 'x', mini = false }) {
  return (
    <svg className={`bal-bag${mini ? ' bal-mini' : ''}`} viewBox="0 0 24 28" aria-hidden="true">
      <path className="bal-bag-top" d="M7.2 1.8c1.6 1.5 7.9 1.5 9.6 0l-.9 4.4H8.1z" />
      <path className="bal-bag-body" d="M8.2 6.2h7.6c4.6 3.2 6.7 9.2 5.6 15.4-.6 3.6-4.3 5.2-9.4 5.2S3.2 25.2 2.6 21.6C1.5 15.4 3.6 9.4 8.2 6.2z" />
      <path className="bal-bag-shine" d="M6.6 11.5c-1.6 2.6-2 6-1.4 8.6" />
      <rect className="bal-bag-tie" x="7.4" y="5.2" width="9.2" height="2.2" rx="1.1" />
      {!mini && <text className="bal-bag-t" x="12" y="20.4" textAnchor="middle">{label}</text>}
    </svg>
  );
}
/* a 1 kg iron weight */
export function Weight({ mini = false }) {
  return (
    <svg className={`bal-w${mini ? ' bal-mini' : ''}`} viewBox="0 0 22 18" aria-hidden="true">
      <path className="bal-w-ring" d="M7.6 6.2c0-4.2 6.8-4.2 6.8 0" />
      <path className="bal-w-body" d="M5.4 5.4h11.2c.6 0 1 .4 1.1.9l2 9.6c.1.7-.4 1.3-1.1 1.3H3.4c-.7 0-1.2-.6-1.1-1.3l2-9.6c.1-.5.5-.9 1.1-.9z" />
      <path className="bal-w-shine" d="M6.3 7.4 5 14" />
      {!mini && <text className="bal-w-t" x="11" y="14.6" textAnchor="middle">1</text>}
    </svg>
  );
}

export function Scale({ deg, pan, cls = '', label, children }) {
  const [half, setHalf] = useState(70);           // px from the middle to a pan's hook
  const scaleRef = useRef(null);
  useLayoutEffect(() => {
    const el = scaleRef.current;
    if (!el) return undefined;
    const fit = () => setHalf(el.offsetWidth * 0.28);
    fit();
    let ro = null;
    try { ro = new ResizeObserver(fit); ro.observe(el); } catch (e) { window.addEventListener('resize', fit); }
    return () => { if (ro) ro.disconnect(); else window.removeEventListener('resize', fit); };
  }, []);
  const dy = half * Math.sin((deg * Math.PI) / 180);
  return (
    <div className={`bal-scale${cls}`} ref={scaleRef} dir="ltr" role="group" aria-label={label}>
      <span className="bal-post" aria-hidden="true" />
      <span className="bal-foot" aria-hidden="true" />
      <span className="bal-beam" style={{ transform: `translateX(-50%) rotate(${deg}deg)` }} aria-hidden="true" />
      <span className="bal-pivot" aria-hidden="true" />
      {['L', 'R'].map((s) => (
        <div key={s} className={`bal-pan bal-pan-${s}`} data-pan={s} style={{ transform: `translateY(${s === 'L' ? -dy : dy}px)` }}>
          <svg className="bal-strings" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M50 0 L5 100 M50 0 L95 100" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="bal-hook" aria-hidden="true" />
          <div className="bal-load">{pan(s)}</div>
          <span className="bal-dish" aria-hidden="true" />
        </div>
      ))}
      {children}
    </div>
  );
}
/** counts = { L: { b, w }, R: { b, w } }: what came off each pan, lying on the table under it */
export function Fell({ counts }) {
  return ['L', 'R'].map((s) => (
    <span key={s} className={`bal-table bal-table-${s}`} aria-hidden="true">
      {['b', 'w'].map((k) => {
        const n = counts[s][k];
        return n > 0 && <span key={`${k}${n}`} className="bal-fell">{k === 'b' ? <Bag mini /> : <Weight mini />}<b>{`×${n}`}</b></span>;
      })}
    </span>
  ));
}
