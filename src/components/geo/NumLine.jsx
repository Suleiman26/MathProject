'use client';
/* NumLine: one point on a number line (qtypes geometry plan v2 §3, K0b; prefix gk-nl-; the NL ideas tri-3-3-d,
   tri-3-10-e). SVG 288 wide (the stage's width; drawn ≥ 1:1), the axis LTR (small on the left).
   Drag the handle (mouse / finger: only the 44px handle takes the finger, so the page scrolls everywhere else),
   tap the axis to put the point there, or keys: arrows ± one step, PageUp / PageDown ± one labelled unit,
   Home / End = the ends, Enter = בדיקה. Snaps to `step` (whole steps only: what is shown is what is checked).
   Props: min, max, step, label (every how much a number is written; the numbers never touch: every kth), value,
   onChange(v), name ('M': the moving point's letter), fixed [{ v, name }], fmt, onCheck, locked, result ('ok' | 'bad'),
   look (dev sheet: idle · focus · dragging · snapped · locked · ok · bad), hint, aria (Hebrew), magnets [values]. */
import React, { useRef, useState } from 'react';
import '@/styles/qt-geo-kit.css';
import { useDrag, HandleDot } from './Handle';
import { numLine, nlRows, nlValue } from './interact-core';
import { textBox, STAGE_W } from './geo-core';

const H = 96, AX = 54, ROW = [32, 13], LAB = 82;
const r1 = (n) => Math.round(n * 10) / 10;

export default function NumLine({
  min = 0, max = 10, step = 1, label = 1, value, onChange, name = 'M', fixed = [], fmt = String, onCheck, locked, result,
  look, hint, aria = 'ציר המספרים', magnets = [],
}) {
  const nl = numLine({ min, max, step, label, fmt });
  const g = useRef(null);
  const live = useRef({});
  live.current = { value, onChange };
  const [snapped, setSnapped] = useState(false);
  const [moved, setMoved] = useState(false);
  const [focusV, setFocusV] = useState(false);
  const setV = (raw, drag) => {
    const { v, snapped: hit } = nlValue(raw, nl, { min, max, step, magnets, drag });   // magnets < half a step: every step reachable
    setSnapped(hit);
    if (v !== live.current.value) { setMoved(true); if (live.current.onChange) live.current.onChange(v); }
  };
  const dragging = useDrag(g, { enabled: !locked && !look, onMove: (q) => q && setV(nl.fromX(q[0]), true) });
  const onKey = (e) => {
    if (locked || look) return;
    if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat && onCheck) onCheck(); return; }
    const k = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: label, PageDown: -label }[e.key];
    if (k !== undefined) { e.preventDefault(); setV(value + k); return; }
    if (e.key === 'Home') { e.preventDefault(); setV(min); }
    if (e.key === 'End') { e.preventDefault(); setV(max); }
  };
  const state = look || (locked ? 'locked' : result || (dragging ? 'dragging' : snapped ? 'snapped' : 'idle'));
  const x = nl.toX(value);
  // while dragged or focused the moving letter also says its value ("M = 6.5"): the finger covers the numbers under the axis
  const meText = (dragging || focusV) && !look ? `${name} = ${fmt(value)}` : name;
  const meW = textBox(meText, 15).w;
  const meX = Math.min(STAGE_W - meW / 2 - 2, Math.max(meW / 2 + 2, x));
  const items = [...fixed.map((f) => ({ x: nl.toX(f.v), w: textBox(f.name, 15).w, name: f.name, v: f.v })), { x: meX, w: meW, name: meText, me: true }];
  const rows = nlRows(items);
  return (
    <div className={`gk-nl is-${state}`} data-look={state}>
      <svg className="gk-nl-svg" viewBox={`0 0 ${STAGE_W} ${H}`} width={STAGE_W} height={H} direction="ltr" role="group" aria-label={aria}>
        <rect
          className="gk-nl-catch" x="0" y={AX - 22} width={STAGE_W} height="44"
          onClick={(e) => { if (locked || look) return; const svg = e.currentTarget.ownerSVGElement, m = svg.getScreenCTM(); if (!m) return; const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; setV(nl.fromX(pt.matrixTransform(m.inverse()).x)); }}
        />
        <line className="gk-nl-axis" x1={nl.x0 - 12} y1={AX} x2={nl.x1 + 12} y2={AX} />
        <path className="gk-nl-arrow" d={`M${nl.x1 + 6} ${AX - 5}L${nl.x1 + 13} ${AX}L${nl.x1 + 6} ${AX + 5}`} />
        {nl.ticks.map((t) => <line key={t.v} className={`gk-nl-tick${t.major ? ' is-major' : ''}`} x1={r1(t.x)} y1={AX - (t.major ? 6 : 4)} x2={r1(t.x)} y2={AX + (t.major ? 6 : 4)} />)}
        {nl.ticks.filter((t) => t.text).map((t) => <text key={`l${t.v}`} className="gk-t gk-t--value gk-nl-num" x={r1(t.x)} y={LAB} textAnchor="middle" dominantBaseline="central">{t.text}</text>)}
        {magnets.map((m) => <circle key={`m${m}`} className="gk-nl-mag" cx={r1(nl.toX(m))} cy={AX} r="3" />)}
        {items.map((it, i) => (it.me ? null : (
          <g key={`f${it.name}`}>
            <circle className="gk-nl-pt" cx={r1(it.x)} cy={AX} r="4.5" />
            <text className="gk-t gk-t--letter" x={r1(it.x)} y={ROW[rows[i]]} textAnchor="middle" dominantBaseline="central">{it.name}</text>
          </g>
        )))}
        <text className="gk-t gk-t--letter gk-nl-me" x={r1(meX)} y={ROW[rows[rows.length - 1]]} textAnchor="middle" dominantBaseline="central">{meText}</text>
        <g
          ref={g} className={`gk-hd${locked ? ' is-locked' : ''}`} transform={`translate(${r1(x)} ${AX})`} role="slider" tabIndex={locked || look ? -1 : 0}
          aria-label={`${aria}: ${name}`} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={fmt(value)} data-look={state}
          onKeyDown={onKey} onFocus={(e) => { let v = true; try { v = e.currentTarget.matches(':focus-visible'); } catch { /* old */ } setFocusV(v); }} onBlur={() => setFocusV(false)}
        >
          <circle className="gk-hd-hit" r="22" />
          <g className="gk-hd-face"><HandleDot look={state} focus={focusV && state !== 'dragging'} hint={hint && !moved} badgeAt={[15, -14]} /></g>
        </g>
      </svg>
    </div>
  );
}
