'use client';
/* Readout: the chip row UNDER a geometry stage (HTML, never inside the moving figure): live numbers of the parts.
   Fixed-width chips (a number changing never moves its neighbours), a colour dot = its part (the same colour as the
   part in the figure), the math LTR with tabular numbers, an optional = / ≠ badge driven by an EXACT compare (lattice
   lengths are compared as squared whole numbers; the decimals only show). items: [{ id, name:'AB', value:'5.83',
   tone:'a' | 'ink' | 'ok' | 'bad', badge:'=' | '≠' }]. Styles: src/styles/qt-geo-kit.css (gk-ro-*). */
import React from 'react';
import '@/styles/qt-geo-kit.css';

export default function Readout({ items, label = 'מדידות' }) {
  return (
    <div className="gk-ro" role="group" aria-label={label}>
      {items.map((it) => (
        <span key={it.id} className={`gk-ro-chip is-${it.tone || 'a'}`} dir="ltr" aria-live="polite">
          <i className="gk-ro-dot" aria-hidden="true" />
          <span className="gk-ro-name">{it.name}</span>
          <span className="gk-ro-eq" aria-hidden="true">=</span>
          <span className="gk-ro-val" style={it.ch ? { minWidth: `${it.ch}ch` } : undefined}>{it.value}</span>
          {it.badge && <span className={`gk-ro-badge${it.badge === '=' ? ' is-same' : ' is-diff'}`}>{it.badge}</span>}
        </span>
      ))}
    </div>
  );
}
