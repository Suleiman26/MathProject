'use client';
/* Shared screen parts of the quadratic-function "תרגול נוסף" types (qtypes pp-*, plan-parabola-practice-1.md §3).
   PPRun     the statistics StepRun frame (src/topics/statistics/more-run.jsx, imported, not copied) with the math
             styles of the "חדש" module (NW_CSS: .nw-m / .nw-fr; chapter 1 does not load them by itself).
   GraphHead a still graph: MiniGraph of ../lessons.jsx (read-only import), in a framed box.
   Claim     "הטענה: …" card; Say: a named speech bubble ("דני כתב:").
   ValTable  a table of values (batch 2: pp-2-1-c, pp-3-1-c): x ascending left → right, first column = the row's name,
             `lit` columns lit, `q` columns "?" (dashed). Chips: points as LTR chips that wrap (pp-3-1-a).
   Styles: src/styles/qt-pp-kit.css (classes ppk-*; also the page width of the "תרגול נוסף" row). Logic: ./pp-kit.js */
import React from 'react';
import '@/styles/qt-pp-kit.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { NW_CSS } from '../../new/engine-css.js';
import { MiniGraph } from '../lessons';
import { num } from '../../new/core.js';

export function PPRun(props) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: NW_CSS }} />
      <StepRun {...props} cls={`ppk ${props.cls || ''}`} />
    </>
  );
}

/** g = { a, b, c, x: [from, to], y: [from, to], points: [{ x, y }], alt } */
export function GraphHead({ g }) {
  return (
    <div className="ppk-graph">
      <MiniGraph a={g.a} b={g.b} c={g.c} x={g.x} y={g.y} points={g.points || []} alt={g.alt} />
    </div>
  );
}

export function Claim({ text }) {
  return <div className="ppk-claim"><span className="ppk-claim-t">הטענה:</span> <Glued text={text} /></div>;
}

export function Say({ who, text }) {
  return (
    <figure className="ppk-say">
      <span className="ppk-who" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="8.5" r="4" fill="currentColor" /><path d="M4.5 20.5c.8-4 3.8-6.2 7.5-6.2s6.7 2.2 7.5 6.2" fill="currentColor" /></svg></span>
      <blockquote className="ppk-bubble"><span className="ppk-name">{who}</span> <Glued text={text} /></blockquote>
    </figure>
  );
}

export { Glued };

/** { cap?, rows: [{ head, vals }], lit: [col], q: [col], label } (label: the table's name for screen readers) */
export function ValTable({ cap, rows, lit = [], q = [], label }) {
  return (
    <figure className="ppk-tblw">
      {cap && <figcaption className="ppk-tcap"><Glued text={cap} /></figcaption>}
      <table className="ppk-tbl" dir="ltr" aria-label={label}>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <th scope="row"><Glued text={`[[${r.head}]]`} /></th>
              {r.vals.map((v, j) => (
                <td key={j} className={`${lit.includes(j) ? 'is-lit' : ''}${q.includes(j) ? ' is-q' : ''}`}>
                  {q.includes(j) ? '?' : <Glued text={`[[${num(v)}]]`} />}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

/** texts: math strings without [[ ]] (e.g. "(-1, 3)") */
export function Chips({ items, label }) {
  return (
    <ul className="ppk-chips" dir="ltr" aria-label={label}>
      {items.map((t, i) => <li key={i} className="ppk-chip"><Glued text={`[[${t}]]`} /></li>)}
    </ul>
  );
}
