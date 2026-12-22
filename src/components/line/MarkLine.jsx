'use client';
/* The drawings of the shared number line step (./LineStep.jsx), 288 wide = 1:1 on a 320 phone, small numbers on the left.
     MarkLine   the student's own line. In the look of Sulaiman's small ray (inequalities IqMiniLine): the coloured line and its
                circles stand above the axis. It draws ONLY the value it gets (never the answer) + mark = the ✕ of a wrong check.
     SetRows    a finished picture: two sets on two rows (1 blue, 2 orange), and on the axis, in green, what they give together
                (his chapter 3). PartIcon: the tiny drawing on a "colour this part" button.
   Options of batch 2 (without them the drawing is as in batch 1): c.x0, c.x1, c.shut, c.lift (./line-core.js cfgOf) · room = free height
   on top · scene(g) = what a type draws under the marks, g = { toX, y (the row of the marks), ax (the axis), value, locked } · pin
   'flag' = a flag on the axis instead of a circle · value.sg = a sign above every part, the ends are locked, a tap turns the sign.
   Exported for other drawings of the tool (./LanesStep.jsx, a type's own finished picture): scaleOf, Axis, Parts, Ring, Cross8.
   Dragging: the kit's useDrag on one group of 44px circles; a touch takes the circle whose centre is nearest. */
import React, { useRef, useState } from 'react';
import { useDrag, svgPoint } from '../geo/Handle';
import { nearest, partAt } from './line-core';

const W = 288, X0 = 24, X1 = 264;
export const sayNum = (v) => String(v).replace('-', '−');
export const scaleOf = (c, x0 = c.x0 ?? X0, x1 = c.x1 ?? X1) => ({ toX: (v) => x0 + ((v - c.min) / (c.max - c.min)) * (x1 - x0), fromX: (x) => c.min + ((x - x0) / (x1 - x0)) * (c.max - c.min) });
const wide = (v) => sayNum(v).length * 7.2;

/** the axis, a tick on every whole number, as many numbers as fit; `hot` numbers always stand, in colour */
/** clear = [left, right]: a type's own sign stands there, the numbers it would touch are left out */
export function Axis({ c, s, y, hot = [], x0 = c.x0 ?? X0, x1 = c.x1 ?? X1, clear }) {
  const vs = Array.from({ length: Math.round(c.max - c.min) + 1 }, (_, i) => c.min + i);
  const unit = s.toX(1) - s.toX(0), every = unit > 19 ? 1 : 2;
  const near = (v) => hot.some((h) => h !== v && Math.abs(s.toX(h) - s.toX(v)) < (wide(h) + wide(v)) / 2 + 5);
  const off = (v) => clear && s.toX(v) + wide(v) / 2 + 3 > clear[0] && s.toX(v) - wide(v) / 2 - 3 < clear[1];
  return (
    <g className="qln-axis">
      <line x1={c.shut ? x0 : x0 - 16} y1={y} x2={c.shut ? x1 : x1 + 16} y2={y} />
      {!c.shut && <path d={`M${x1 + 11} ${y - 5}L${x1 + 17} ${y}L${x1 + 11} ${y + 5}`} />}
      {vs.map((v) => <line key={v} className="qln-tick" x1={s.toX(v)} y1={y - 4} x2={s.toX(v)} y2={y + 4} />)}
      {vs.filter((v) => v % every === 0 && !hot.includes(v) && !near(v) && !off(v)).map((v) => <text key={`t${v}`} x={s.toX(v)} y={y + 21}>{sayNum(v)}</text>)}
      {hot.map((v) => <text key={`h${v}`} className="is-hot" x={s.toX(v)} y={y + 21}>{sayNum(v)}</text>)}
    </g>
  );
}
const tip = (x, y, d) => `${x},${y} ${x - d * 11},${y - 7} ${x - d * 11},${y + 7}`;
/** the coloured parts of a value, on the row y */
export function Parts({ value, s, y, w = 6, x0 = X0, x1 = X1, shut }) {
  const xs = value.ends.map((e) => s.toX(e.v)), L = shut ? x0 - 9 : x0 - 16, R = shut ? x1 + 9 : x1 + 16;
  return value.on.map((on, k) => {
    if (!on) return null;
    const a = k ? xs[k - 1] : null, b = k < xs.length ? xs[k] : null;
    return (
      <g key={k} className="qln-paint">
        <line x1={a === null ? L + 9 : a} y1={y} x2={b === null ? R - 9 : b} y2={y} strokeWidth={w} />
        {a === null && !shut && <polygon points={tip(L, y, -1)} />}
        {b === null && !shut && <polygon points={tip(R, y, 1)} />}
      </g>
    );
  });
}
export function Ring({ x, y, full, r = 9 }) {
  return (
    <g className={`qln-ring${full === null ? ' is-open' : full ? ' is-full' : ''}`}>
      <circle cx={x} cy={y} r={r} />
      {full === null && <text x={x} y={y + 4.5}>?</text>}
    </g>
  );
}
/** the ✕ of a wrong check */
export const Cross8 = ({ x, y }) => <g className="qln-mark" transform={`translate(${x} ${y})`}><circle r="8" /><path d="M-3 -3l6 6M3 -3l-6 6" /></g>;
const Flag = ({ x, y, ax }) => <g className="qln-flag"><line x1={x} y1={ax} x2={x} y2={y - 11} /><polygon points={`${x},${y - 12} ${x + 18},${y - 5} ${x},${y + 2}`} /><circle cx={x} cy={ax} r="3.2" /></g>;
/** the signs above the parts: "?" while open, in ink (green / red would look like right / wrong) */
function Signs({ value, s, y, x0, x1 }) {
  const xs = value.ends.map((e) => s.toX(e.v));
  return value.sg.map((g, k) => {
    const a = k ? xs[k - 1] + 11 : x0 - 16, b = k < xs.length ? xs[k] - 11 : x1 + 16;
    return <g key={k} className={`qln-sg${g ? '' : ' is-open'}`}><rect x={a} y={y - 13} width={b - a} height="26" rx="8" /><text x={(a + b) / 2} y={y + 7.5}>{g ? (g > 0 ? '+' : '−') : '?'}</text></g>;
  });
}
const dotWord = (e) => (e.full === null ? 'העיגול עוד לא נבחר' : e.full ? 'עיגול מלא' : 'עיגול ריק');

export default function MarkLine({ c, value, sel, mark, locked: over, above, links, hint, room = 0, scene, pin, label = 'ציר המספרים', onSign, onTap, onAdd, onMove, onPick, onDrop, onDot, onCheck }) {
  const s = scaleOf(c), top = (above ? 44 : 0) + room, y = 34 + top, ax = 54 + top + (c.lift || 0), H = 84 + top + (c.lift || 0);
  const signs = !!value.sg, locked = over || signs, x0 = c.x0 ?? X0, x1 = c.x1 ?? X1;     // signs: the ends stay where they are
  const g = useRef(null);
  const grab = useRef(null);
  const [held, setHeld] = useState(null);
  const dragging = useDrag(g, {
    enabled: !locked,
    onStart: (q) => {
      if (!q || !value.ends.length) return;
      const i = nearest(value, s.fromX(q[0]));
      grab.current = { i, dx: q[0] - s.toX(value.ends[i].v) }; setHeld(i); onPick(i);
    },
    onMove: (q) => { if (grab.current) onMove(grab.current.i, s.fromX(q[0] - grab.current.dx)); },
    onEnd: () => { grab.current = null; setHeld(null); },
  });
  const keys = (e, i) => {
    const v = value.ends[i].v, go = { ArrowRight: v + c.step, ArrowUp: v + c.step, ArrowLeft: v - c.step, ArrowDown: v - c.step, Home: c.lo, End: c.hi }[e.key];
    if (go !== undefined) { e.preventDefault(); onMove(i, go); return; }
    if (e.key === ' ') { e.preventDefault(); if (!e.repeat) onDot(i); }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); onDrop(i); }
    if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat && onCheck) onCheck(); }
  };
  const canAdd = !locked && value.ends.length < c.ends;
  const chosen = Math.min(sel, value.ends.length - 1);
  return (
    <div className={`qln-box${over ? ' is-locked' : ''}`}>
      <svg className="qln-svg" viewBox={`0 0 ${W} ${H}`} direction="ltr" role="group" aria-label={label}>
        <g
          className="qln-catch" role={canAdd ? 'button' : undefined} tabIndex={canAdd ? 0 : -1} aria-label={canAdd ? 'הוספת עיגול על הציר' : undefined}
          onClick={(e) => { if (over) return; const q = svgPoint(e.currentTarget, e.clientX, e.clientY); if (q) (signs ? onSign(partAt(value, s.fromX(q[0]))) : onTap(s.fromX(q[0]))); }}
          onKeyDown={(e) => { if (canAdd && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (!e.repeat) onAdd(); } }}
        ><rect x="0" y="0" width={W} height={H} /></g>
        <g className="qln-draw">
          {above && (
            <g className="qln-above">
              <line x1={X0 - 16} y1="26" x2={X1 + 16} y2="26" />
              <text className="qln-word" x={X0 - 14} y="14">לפני</text>
              {above.map((v) => <g key={v}><circle cx={s.toX(v)} cy="26" r="5" /><text x={s.toX(v)} y="14">{sayNum(v)}</text></g>)}
            </g>
          )}
          <Axis c={c} s={s} y={ax} hot={value.ends.map((e) => e.v)} />
          {scene && scene({ toX: s.toX, y, ax, value, locked })}
          {links && links.map((v, i) => <line key={v} className="qln-link" x1={s.toX(above[i])} y1="31" x2={s.toX(v)} y2={y} />)}
          <Parts value={value} s={s} y={y} x0={x0} x1={x1} shut={c.shut} />
          {signs && <Signs value={value} s={s} y={y} x0={x0} x1={x1} />}
          {value.btn && <text className="qln-btnword" x={W / 2} y={y - 12}>{value.btn === 'all' ? 'כל מספר' : 'אין פתרון'}</text>}
          {value.ends.map((e, i) => (
            <g key={i}>
              {!locked && i === chosen && <circle className={`qln-halo${dragging && held === i ? ' is-held' : ''}`} cx={s.toX(e.v)} cy={y} r="15" />}
              {pin === 'flag' ? <Flag x={s.toX(e.v)} y={y} ax={ax} /> : <Ring x={s.toX(e.v)} y={y} full={e.full} />}
              {!links && !signs && <text className="qln-tag" x={s.toX(e.v)} y={y - 18}>{sayNum(e.v)}</text>}
            </g>
          ))}
          {mark && <Cross8 x={s.toX(mark.x)} y={mark.above ? 26 : ax} />}
        </g>
        <g ref={g} className="qln-hits">
          {!locked && value.ends.map((e, i) => (
            <circle
              key={i} className="qln-hit" cx={s.toX(e.v)} cy={y} r="22" role="slider" tabIndex={0} aria-label={pin === 'flag' ? 'הדגל' : c.dots === 'full' ? 'נקודה על הציר' : 'קצה על הציר'}
              aria-valuemin={c.lo} aria-valuemax={c.hi} aria-valuenow={e.v} aria-valuetext={c.dots === 'full' ? sayNum(e.v) : `${sayNum(e.v)}, ${dotWord(e)}`}
              onKeyDown={(k) => keys(k, i)} onFocus={() => onPick(i)}
            />
          ))}
        </g>
      </svg>
      {hint && <p className="qln-hint">{hint}</p>}
    </div>
  );
}

export const ROW_COLORS = ['#2563eb', '#ea580c'];   // his own colours of the two rows (chapter 3)
export function SetRows({ min, max, rows, result, label }) {
  const c = { min, max }, x0 = 46, x1 = 266, s = scaleOf(c, x0, x1), Y = [16, 40], ax = 68;
  const hot = [...new Set(rows.flatMap((r) => r.ends.map((e) => e.v)))];
  return (
    <div className="qln-box is-locked">
      <svg className="qln-svg" viewBox={`0 0 ${W} 98`} direction="ltr" role="img" aria-label={label}>
        <Axis c={c} s={s} y={ax} hot={hot} x0={x0} x1={x1} />
        {rows.map((v, i) => (
          <g key={i} style={{ '--qln-c': ROW_COLORS[i] }}>
            {v.ends.map((e) => <line key={e.v} className="qln-guide" x1={s.toX(e.v)} y1={Y[i] + 9} x2={s.toX(e.v)} y2={ax} />)}
            <text className="qln-rowname" x="13" y={Y[i] + 5}>{i + 1}</text>
            <Parts value={v} s={s} y={Y[i]} x0={x0} x1={x1} />
            {v.ends.map((e) => <Ring key={`r${e.v}`} x={s.toX(e.v)} y={Y[i]} full={e.full} r={8} />)}
          </g>
        ))}
        <g className="qln-common" style={{ '--qln-c': 'var(--ok-600)' }}>
          <Parts value={result} s={s} y={ax} x0={x0} x1={x1} />
          {result.ends.map((e) => <Ring key={e.v} x={s.toX(e.v)} y={ax} full={e.full} r={7.5} />)}
        </g>
      </svg>
    </div>
  );
}

export function PartIcon({ k, n }) {
  const xs = n === 1 ? [22] : [14, 30], a = k ? xs[k - 1] : 2, b = k < n ? xs[k] : 42;
  return (
    <svg className="qln-pic" width="44" height="12" viewBox="0 0 44 12" aria-hidden="true">
      <line className="qln-pic-ax" x1="2" y1="6" x2="42" y2="6" /><line className="qln-pic-on" x1={a} y1="6" x2={b} y2="6" />
      {xs.map((x) => <circle key={x} cx={x} cy="6" r="3.4" />)}
    </svg>
  );
}
