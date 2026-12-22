'use client';
/* The words of a story layer (./ctx.js): a quiet row under the stage, a 22px sample of the line and its word, at most two.
   Words never stand inside the drawing. chips = under.chips: [{ sample, word }]. No chips → nothing.
   CtxCuts: the gap of a door, cut out of the figure's own line: <GeoFig under={u}>{(L) => <CtxCuts L={L} under={u} />}</GeoFig>.
   Styles: src/styles/qt-geo-ctx.css (gcx-*). */
import React from 'react';
import '@/styles/qt-geo-ctx.css';

const S = {
  line: <path className="gcx-s-main" d="M2 14L22 4" />,
  helper: <path className="gcx-firm" d="M2 14L22 4" />,
  wall: <><path className="gcx-solid" d="M6 1h13v16H6z" /><path className="gcx-brick" d="M6 6.3h13M6 11.7h13M14 1v5.3M10 6.3v5.4M14 11.7V17" /><path className="gcx-firm" d="M6 1h13v16H6z" /></>,
  ground: <><path className="gcx-thin" d="M6 7l-4 5M12 7l-4 5M18 7l-4 5" /><path className="gcx-firm" d="M1 7h22" /></>,
  ladder: <><path className="gcx-firm" d="M4 5v8M9 5v8M14 5v8M19 5v8M1 5h22" /><path className="gcx-s-main" d="M1 13h22" /></>,
  pole: <><path className="gcx-s-main" d="M10 5v12" /><path className="gcx-firm" d="M14 17V5h-4" /><circle className="gcx-dot" cx="12" cy="3" r="2" /></>,
  block: <path className="gcx-firm" d="M2 15V6h12v9" />,
  tuft: <path className="gcx-line" d="M10 15q-.5-5-5-7M11.2 15q-.7-6-1.8-11M12.8 15q.4-5 2-9.5M14 15q.5-4 5-6" />,
  tile: <path className="gcx-tile" d="M6 3h12v12H6z" />,
  door: <><path className="gcx-firm" d="M5 15V3" /><path className="gcx-thin" d="M5 3a12 12 0 0 1 12 12" /></>,
  frame: <><path className="gcx-s-main" d="M3 2h18v14H3z" /><path className="gcx-line" d="M7 6h10v6H7z" /></>,
  tail: <path className="gcx-line" d="M2 9q5-8 10 0t10 0" />,
  tree: <path className="gcx-line" d="M6 6a6 6 0 1 0 12 0a6 6 0 1 0-12 0M12 6v11" />,
  path: <><path className="gcx-path" d="M1 9.5L19 1.5L23 8.5L5 16.5z" /><path className="gcx-firm" d="M3 13L21 5" /></>,
  road: <><path className="gcx-firm" d="M1 3h22M1 15h22" /><path className="gcx-dash" d="M1 9h22" /></>,
  screen: <path className="gcx-firm" d="M4 2h16v10H4zM12 12v4M8 16h8" />,
};

export default function CtxLegend({ chips }) {
  if (!chips || !chips.length) return null;
  return (
    <div className="gcx-legend">
      {chips.map((c) => (
        <span className="gcx-chip" key={c.word}>
          <svg className="gcx-sample" viewBox="0 0 24 18" width="24" height="18" aria-hidden="true">{S[c.sample] || S.line}</svg>{c.word}
        </span>
      ))}
    </div>
  );
}

export function CtxCuts({ L, under }) {
  return under.cuts(L).map(([a, b], i) => <line key={i} className="gcx-cut" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />);
}
