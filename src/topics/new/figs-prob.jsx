'use client';
/* The three words of the probability chapter, each with its meaning and the same small example, a die (fixes board #217,
   Sulaiman 2026-12-25). Lesson item: { fig: { type: 'terms', rows: [{ term, def, of?, on?, calc? }] } }
     of, on   a row of tiles 1…of; the numbers in `on` are lit (a lit tile also has a thick frame, not only a colour)
     calc     { top, bottom, res }: the fraction in words, and its value under it
   Styles: .nw-term* in ./engine-css.js. */
import React from 'react';
import { M, Rich } from './rich';

export function Terms({ fig }) {
  return (
    <dl className="nw-terms">
      {fig.rows.map((r) => (
        <div className="nw-term" key={r.term}>
          <dt>{r.term}</dt>
          <dd>
            <p><Rich text={r.def} /></p>
            {r.of && (
              <div className="nw-term-tiles" dir="ltr" role="img" aria-label={r.on.join(', ')}>
                {Array.from({ length: r.of }, (_, i) => i + 1).map((n) => <span key={n} className={r.on.includes(n) ? 'on' : ''}>{n}</span>)}
              </div>
            )}
            {r.calc && (
              <div className="nw-term-calc">
                <span className="nw-term-frac"><span>{r.calc.top}</span><span>{r.calc.bottom}</span></span>
                <span className="nw-term-res">בדוגמה: <M s={r.calc.res} /></span>
              </div>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
