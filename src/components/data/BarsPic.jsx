'use client';
/* The column chart of the shared data step (./DataStep.jsx), 288 wide = 1:1 on a 320 phone, left to right as in his charts
   (new/figs.jsx Bars): the axis with a line on every second number, the columns, their names under them. It draws ONLY the list it
   gets (never the answer) + marks = the ✕ of a wrong check. A free column stands on a tinted track; the chosen one has a grip on
   its top (44px high, the only place that keeps the finger from scrolling the page).
   Without onPick it is a plain picture. */
import React, { useRef } from 'react';
import { useDrag, svgPoint } from '../geo/Handle';

const W = 288, L = 26, R = 4, TOP = 24, PH = 168, BASE = TOP + PH, H = BASE + 27;

export default function BarsPic({ cols, list, sel = -1, marks = [], locked = true, tone, max, xName, yName, stairs, onPick, onSet, onTap, onCheck, label = 'דיאגרמת עמודות' }) {
  const n = cols.length, slot = (W - L - R - (xName ? 14 : 0)) / n, bw = Math.min(42, slot * 0.62), u = PH / max;
  const cx = (i) => L + slot * (i + 0.5), y = (v) => BASE - v * u, live = !locked && !!onPick;
  const g = useRef(null), grab = useRef(null);
  const dragging = useDrag(g, {
    enabled: live && sel >= 0,
    onStart: (q) => { grab.current = q && { y: q[1], off: q[1] - y(list[sel]), far: 0 }; },
    onMove: (q) => { const h = grab.current; if (!h) return; h.far = Math.max(h.far, Math.abs(q[1] - h.y)); onSet(sel, (BASE - (q[1] - h.off)) / u); },
    // the grip's 44px cover a few heights: a tap beside its face is a tap on the column, not a held grip
    onEnd: () => { const h = grab.current; grab.current = null; if (h && h.far < 4 && Math.abs(h.off) > 6.5 && h.y < BASE + 3) onTap(sel, (BASE - h.y) / u); },
  });
  const keys = (e, i) => {
    const v = list[i], go = { ArrowUp: v + 1, ArrowRight: v + 1, ArrowDown: v - 1, ArrowLeft: v - 1, PageUp: v + 5, PageDown: v - 5, Home: 0, End: max }[e.key];
    if (go !== undefined) { e.preventDefault(); onSet(i, go); return; }
    if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat && onCheck) onCheck(); }
  };
  const ticks = []; for (let v = 0; v <= max; v += 2) ticks.push(v);
  return (
    <div className={`qd-box${live ? '' : ' is-locked'}${tone ? ` is-${tone}` : ''}`}>
      <svg className="qd-svg" viewBox={`0 0 ${W} ${H}`} direction="ltr" role="group" aria-label={label}>
        {cols.map((c, i) => c.free && live && <rect key={i} className={`qd-track${i === sel ? ' is-sel' : ''}`} x={cx(i) - slot / 2 + 2} y={TOP - 4} width={slot - 4} height={PH + 4} rx="8" />)}
        <g className="qd-axis">
          {ticks.map((v) => <line key={v} className="qd-grid" x1={L} x2={W - R} y1={y(v)} y2={y(v)} />)}
          {ticks.map((v) => <text key={`t${v}`} x={L - 5} y={y(v) + 3.6}>{v}</text>)}
          <line x1={L} x2={W - R} y1={BASE} y2={BASE} /><line x1={L} x2={L} y1={TOP - 6} y2={BASE} />
          {yName && <text className={`qd-ax${yName.length === 1 ? ' is-math' : ''}`} x={yName.length === 1 ? L : 2} y="12" style={{ textAnchor: yName.length === 1 ? 'middle' : 'start' }}>{yName}</text>}
          {xName && <text className="qd-ax is-math" x={W - R - 4} y={BASE + 20}>{xName}</text>}
        </g>
        {cols.map((c, i) => {
          const v = list[i], mine = c.free, on = live && i === sel;
          return (
            <g key={i} className={`qd-col${mine ? ' is-mine' : ''}`}>
              {v > 0 && <path className="qd-bar" d={`M${cx(i) - bw / 2} ${BASE}V${y(v) + 4}q0 -4 4 -4h${bw - 8}q4 0 4 4V${BASE}z`} />}
              {(v > 0 || on) && <text className="qd-h" x={cx(i)} y={y(v) - (on ? 11 : 5)}>{v}</text>}
              <text className={`qd-name${c.tex ? ' is-num' : ''}${on ? ' is-sel' : ''}`} x={cx(i)} y={BASE + 20}>{c.short ?? c.name}</text>
              {/* the ✕ lies on the column; a column too short for it has it over the number */}
              {marks.includes(i) && <g className="qd-mark" transform={`translate(${cx(i)} ${y(v) + 26 <= BASE ? y(v) + 17 : y(v) - (on ? 33 : 27)})`}><circle r="8.5" /><path d="M-3 -3l6 6M3 -3l-6 6" /></g>}
            </g>
          );
        })}
        {stairs && list.slice(1).map((v, i) => {
          // the arrow stands inside the taller column of the two, so it never crosses a number
          const from = y(list[i]), to = y(v), up = to < from, at = cx(up ? i + 1 : i), side = up ? cx(i) + bw / 2 : cx(i + 1) - bw / 2, s = up ? 1 : -1, t = Math.min(7, Math.abs(to - from) - 0.5);
          return from === to ? null : <g key={i} className="qd-stair"><path d={up ? `M${side} ${from}H${at}V${to + t}` : `M${side} ${to}H${at}M${at} ${from}V${to - t}`} /><path className="is-tip" d={`M${at - 4} ${to + s * t}h8l-4 ${-s * t}z`} /></g>;
        })}
        {live && cols.map((c, i) => c.free && (
          <rect
            key={i} className="qd-hit" x={cx(i) - slot / 2} y="0" width={slot} height={H} rx="8" role="slider" tabIndex={0}
            aria-label={`העמודה ${c.name}`} aria-orientation="vertical" aria-valuemin={c.lo || 0} aria-valuemax={max} aria-valuenow={list[i]} aria-valuetext={String(list[i])}
            onFocus={(e) => { let k = true; try { k = e.currentTarget.matches(':focus-visible'); } catch { /* old engines */ } if (k) onPick(i); }}
            onKeyDown={(e) => keys(e, i)}
            onClick={(e) => { const q = svgPoint(e.currentTarget, e.clientX, e.clientY); if (q) onTap(i, q[1] > BASE + 3 ? null : (BASE - q[1]) / u); }}
          />
        ))}
        <g ref={g} className={`qd-grip${dragging ? ' is-held' : ''}`} transform={live && sel >= 0 ? `translate(${cx(sel)} ${y(list[sel])})` : undefined}>
          {live && sel >= 0 && (
            <>
              <rect className="qd-grip-hit" x={-slot / 2} y="-24" width={slot} height="44" />
              <rect className="qd-grip-face" x={-bw / 2 - 4} y="-6" width={bw + 8} height="12" rx="6" />
              <path d="M-6 -1.6h12M-6 1.8h12" />
            </>
          )}
        </g>
      </svg>
    </div>
  );
}
