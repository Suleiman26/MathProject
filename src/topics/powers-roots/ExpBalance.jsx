'use client';
/* The exponent balance (qtypes pr-3-4-e "מאזניים של שני צדדים", pr-3-6-d "משקולות ובלונים"): a drawn lab balance.
   A post on a foot, a beam on a pivot with a needle over a small dial, two pans on strings. The beam tilts by the
   difference `diff` (left − right, in exponent units; ./exp-balance-core.js tiltDeg) and the pans follow it
   (their shift is a share of the half-beam, in container units). `diff === null` = the beam is held level
   (a small padlock sits on the pivot: the student has not released it yet). `tone`: '' | 'good' (balanced and checked) | 'tip'.
   `left` / `right` = what lies on each pan; `leftFoot` / `rightFoot` = the line under each pan.
   Display only: no buttons inside (the type puts its controls under it), so it is one labelled image.
   Left-to-right like the math. Styles: src/styles/qt-pr-balance.css (prefix peb-). */
import React from 'react';
import '@/styles/qt-pr-balance.css';
import { panShift, tiltDeg } from './exp-balance-core.js';

export default function ExpBalance({ diff, tone = '', left, right, leftFoot, rightFoot, label }) {
  const locked = diff === null || diff === undefined;
  const deg = locked ? 0 : tiltDeg(diff);
  const sh = panShift(deg);
  const pan = (s, load) => (
    <div className={`peb-pan peb-pan-${s}`} style={{ '--peb-dy': s === 'L' ? sh.L : sh.R }}>
      <svg className="peb-strings" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M50 0 L4 100 M50 0 L96 100" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="peb-hook" aria-hidden="true" />
      <div className="peb-load">{load}</div>
      <span className="peb-dish" aria-hidden="true" />
    </div>
  );
  return (
    <div className={`peb${tone ? ` peb-${tone}` : ''}${locked ? ' peb-locked' : ''}`}>
      <div className="peb-scale" dir="ltr" role="img" aria-label={label} style={{ '--peb-deg': `${deg}deg` }}>
        {/* centred on the pivot (40 units above the arc): ticks at 0°, ±6°, ±12° */}
        <svg className="peb-dial" viewBox="0 0 40 16" aria-hidden="true">
          <rect className="peb-plate" x="5" y="2.5" width="30" height="12" rx="4" />
          <path className="peb-arc" d="M9 8.45 A 40 40 0 0 0 31 8.45" />
          <path className="peb-ticks" d="M23.87 6.8 L24.28 10.77 M27.69 6.19 L28.52 10.1 M16.13 6.8 L15.72 10.77 M12.31 6.19 L11.48 10.1" />
          <path className="peb-zero" d="M20 5.6 V11.4" />
        </svg>
        <span className="peb-post" aria-hidden="true" />
        <span className="peb-foot" aria-hidden="true" />
        <span className="peb-needle" aria-hidden="true" />
        <span className="peb-beam" aria-hidden="true" />
        {locked ? (
          <svg className="peb-lock" viewBox="0 0 24 26" aria-hidden="true">
            <path className="peb-lock-u" d="M7 12 V8 a5 5 0 0 1 10 0 V12" />
            <rect className="peb-lock-b" x="3" y="11" width="18" height="13" rx="3.5" />
            <path className="peb-lock-k" d="M12 16 V19.5" />
          </svg>
        ) : <span className="peb-pivot" aria-hidden="true" />}
        {pan('L', left)}
        {pan('R', right)}
      </div>
      {(leftFoot || rightFoot) && (
        <div className="peb-feet" dir="ltr">
          <div className="peb-ft">{leftFoot}</div>
          <div className="peb-ft">{rightFoot}</div>
        </div>
      )}
    </div>
  );
}

/** an iron weight with the power on it; kind: '' | 'out' (divided: lifted off, ghost) ; q: the missing one */
export function Weight({ children, out = false, q = false, picked = false }) {
  return (
    <span className={`peb-wt${out ? ' is-out' : ''}${q ? ' is-q' : ''}${picked ? ' is-pick' : ''}`}>
      {out && <span className="peb-op">÷</span>}
      <span className="peb-wl">{children}</span>
    </span>
  );
}

/** one unit weight (= x) */
export function Unit({ fresh = false }) {
  return <span className={`peb-u${fresh ? ' is-new' : ''}`} aria-hidden="true" />;
}

/** one balloon (= x⁻¹) on its string */
export function Balloon({ fresh = false }) {
  return (
    <svg className={`peb-bl${fresh ? ' is-new' : ''}`} viewBox="0 0 20 34" aria-hidden="true">
      <path className="peb-bl-str" d="M10 23 q-2.4 4 0 6.4 t0 4.6" />
      <path className="peb-bl-knot" d="M8.4 23.6 h3.2 l-1.6 -2.2 z" />
      <ellipse className="peb-bl-body" cx="10" cy="11.4" rx="8.4" ry="10.2" />
      <path className="peb-bl-shine" d="M5.6 7.6 q1.4 -3 4.2 -3.6" />
    </svg>
  );
}
