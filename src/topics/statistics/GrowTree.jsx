'use client';
/* The tree that grows with the steps of "כמה הטלות צריך?" (qtypes st-4-1-f, fixes board #220). Drawn from the top down
   like the tree of the chapter's explanation: every throw is one row; its ✓ branch (it came up) goes down to the left and ends
   there, its ✕ branch (it did not) goes straight down and the next throw starts from it, again and again.
   rows: 1 or 2 throws; with `last` = n (> 2) a dashed piece stands for the throws in between, then throw n.
   gaps: the two branches of throw 1 are still "?"; path: 'none' = the ✕ way is thick, 'some' = the ✓ branches are.
   A label sits beside its line, never on it. Styles: src/styles/qt-st-4-1-f.css (sgt-*). */
import React from 'react';

const X = { no: 62, yes: 24 };            // % of the width
const ROW = 76, TOP = 12, DASH = 58;      // px

function Fr({ v, gap }) {
  if (gap) return <span className="sgt-gap">?</span>;
  return <span className="sgt-fr"><span>{v[0]}</span><span>{v[1]}</span></span>;
}

export default function GrowTree({ p, q, rows = 1, last = 0, gaps = false, path = '', yes, no }) {
  const levels = [];
  let y = TOP;
  for (let k = 1; k <= rows; k++) { levels.push({ k, y0: y, y1: y + ROW }); y += ROW; }
  let dash = null;
  if (last > rows) { dash = { y0: y, y1: y + DASH }; y += DASH; levels.push({ k: last, y0: y, y1: y + ROW }); y += ROW; }
  const H = y + 18;
  const cls = (kind) => (path === 'none' ? (kind === 'no' ? 'is-path' : 'is-off') : path === 'some' ? (kind === 'yes' ? 'is-good' : '') : '');
  return (
    <figure className="sgt" aria-label={`עץ: ${last || rows} הטלות`}>
      <div className="sgt-box" dir="ltr" style={{ height: H }}>
        <svg className="sgt-svg" viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden="true">
          {levels.map((l) => (
            <g key={l.k}>
              <line x1={X.no} y1={l.y0} x2={X.yes} y2={l.y1} className={cls('yes')} />
              <line x1={X.no} y1={l.y0} x2={X.no} y2={l.y1} className={cls('no')} />
            </g>
          ))}
          {dash && <line x1={X.no} y1={dash.y0} x2={X.no} y2={dash.y1} className={`is-dash ${cls('no')}`} />}
        </svg>
        <span className="sgt-dot" style={{ left: `${X.no}%`, top: TOP }} />
        {dash && <span className="sgt-dot" style={{ left: `${X.no}%`, top: dash.y1 }} />}
        {dash && <span className="sgt-more" dir="rtl" style={{ left: `${X.no}%`, top: (dash.y0 + dash.y1) / 2 }}>וכן הלאה</span>}
        {levels.map((l) => (
          <React.Fragment key={l.k}>
            <span className={`sgt-lab is-yes ${cls('yes')}`} style={{ left: `${(X.no + X.yes) / 2}%`, top: l.y0 + 14 }}><Fr v={p} gap={gaps} /></span>
            <span className={`sgt-lab is-no ${cls('no')}`} style={{ left: `${X.no}%`, top: (l.y0 + l.y1) / 2 }}><Fr v={q} gap={gaps} /></span>
            <span className={`sgt-node is-yes ${cls('yes')}`} style={{ left: `${X.yes}%`, top: l.y1 }}>✓</span>
            <span className={`sgt-node is-no ${cls('no')}`} style={{ left: `${X.no}%`, top: l.y1 }}>✕</span>
            <span className="sgt-throw" dir="rtl" style={{ top: l.y1 }}>הטלה {l.k}</span>
          </React.Fragment>
        ))}
      </div>
      <figcaption className="sgt-key">
        <span><i className="sgt-node is-yes" aria-hidden="true">✓</i>{yes}</span>
        <span><i className="sgt-node is-no" aria-hidden="true">✕</i>{no}</span>
      </figcaption>
    </figure>
  );
}
