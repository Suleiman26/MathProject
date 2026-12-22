'use client';
/* Columns of a value over the places of a slider (src/components/slide; qtypes ea-2-2-f, ea-4-3-e): above the line = positive, under
   it = negative, no column = 0. Each column stands exactly over its place on the slider's track (same width, same inset as
   .gk-sl-track), so the handle under it says which x it is. A place that was not reached yet is empty; the places passed stay, pale.
     stops, here, seen [places]   value(x) → number | null (no value there)   frame [lowest, highest]: a longer column is cut
     at the frame with an arrow head, its number stays exact
     zeros [x]  places where the value is 0: a ring on the line (only places already seen)
     line { at (a place between two stops: 3.5 = between the 4th and the 5th), text }: a dashed upright line, its text above it;
     the numbers of the two columns beside it move a little away from it
   Plain HTML, heights in %. Styles: src/styles/qt-slide-pics.css (prefix qsb-). */
import React from 'react';
import '@/styles/qt-slide-pics.css';
import { show } from './slide-core';

export default function ValueBars({ stops, here, seen, value, frame, line, alt }) {
  const [lo, hi] = frame, n = stops.length, y0 = (hi / (hi - lo)) * 100, few = n <= 9;
  const at = (i) => ({ '--f': i / (n - 1) });
  return (
    <div className={`qsb${line ? ' has-line' : ''}`} role="img" aria-label={alt} style={{ '--n': n - 1 }} dir="ltr">
      {line && <span className="qsb-name" style={at(line.at)}>{line.text}</span>}
      <div className="qsb-plot">
        {line && <span className="qsb-dash" style={at(line.at)} />}
        <span className="qsb-zero" style={{ top: `${y0}%` }} />
        {stops.map((x, i) => {
          const v = value(x), on = x === here;
          if (v === null || !seen.includes(x)) return null;
          if (v === 0) return <span key={x} className={`qsb-ring${on ? ' is-here' : ''}`} style={{ ...at(i), top: `${y0}%` }}><b>0</b></span>;
          const cut = v > hi || v < lo, c = Math.max(lo, Math.min(hi, v)), size = (Math.abs(c) / (hi - lo)) * 100;
          return (
            <span
              key={x} className={`qsb-col ${v > 0 ? 'is-up' : 'is-down'}${on ? ' is-here' : ''}${cut ? ' is-cut' : ''}${line && Math.abs(line.at - i) < 1 && line.at !== i ? (i < line.at ? ' is-left' : ' is-right') : ''}`}
              style={{ ...at(i), top: `${v > 0 ? y0 - size : y0}%`, height: `${size}%` }}
            >
              {(few || on) && <b>{show(v)}</b>}
            </span>
          );
        })}
      </div>
    </div>
  );
}
