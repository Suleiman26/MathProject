'use client';
/* Moving cubes from column to column (qtypes st-2-3-e; free since board #212, Sulaiman). A cube goes to any other column, so the total
   never changes. Hands: drag the top cube (mouse or finger) · tap a column (its cube is lifted), then another (it lands there) ·
   the same with Tab and Enter / Space, Esc puts it back. It cannot go wrong, so it is never counted (./data-core.js tapCube).
     <CubePlay start={[2, 2, 7, 9]} onLevel={(state) => …} />            a thinking tool beside a question: when all are level, the
                                                                         shared height is marked and said; "מחזירים להתחלה" starts over
     <CubeStep start ask over(moves) → text saved onEnd />               a StepRun "own" step: onEnd('done') when all are level;
                                                                         saved = the state of a CubePlay that is level already
     <CubesPic list />                                                   the same picture, still
   The picture is as high as the tallest column of the start; over 10 cubes they get smaller, so it never gets higher than a phone can show.
   The cubes that moved are painted dark. Styles: src/styles/qt-data.css (qd-). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-data.css';
import { Glued } from '../../topics/statistics/more-ui';
import { svgPoint } from '../geo/Handle';
import { tapCube, isLevel } from './data-core';

const W = 288, G = 1.5, TALL = 10, FAR = 6;   // FAR: a press that moves less than this (px) is a tap
const stacksOf = (list) => list.map((h, c) => Array.from({ length: h }, (_, k) => ({ id: `${c}-${k}`, moved: false })));
export const CUBE_TEXT = {
  how: 'אפשר להזיז קוביות: גררו קובייה לעמודה אחרת, או לחצו על עמודה ואז על עמודה אחרת',
  lifted: 'עכשיו לחצו על העמודה שאליה הקובייה עוברת',
  back: 'מחזירים להתחלה',
  level: (h) => `כל העמודות באותו גובה: [[${h}]]`,
};

/** hands (optional): { tap(i), drop(a, b) } makes the picture live */
export function CubesPic({ list, stacks = stacksOf(list), rows = Math.max(...stacks.map((s) => s.length)), from = -1, shake, level, room, hands }) {
  const S = rows <= TALL ? 20 : (TALL * (20 + G)) / rows - G, bw = S * 1.15, TOP = room ? S + 24 : 24;
  const BASE = TOP + rows * (S + G), H = BASE + 8, n = stacks.length, slot = (W - 8) / n, cx = (i) => 4 + slot * (i + 0.5), hs = stacks.map((s) => s.length), y = (k) => BASE - (k + 1) * (S + G);
  const svg = useRef(null), press = useRef(null), skip = useRef(false);
  const [held, setHeld] = useState(null);     // the cube under the finger: { c: its column, x, y }
  /* phones scroll from an SVG shape in spite of touch-action: none, so the press on a grip is held here (as in ../geo/Handle useDrag);
     then no click follows it, and onPointerUp does the tap */
  const live = !!hands;
  useEffect(() => {
    const el = svg.current;
    if (!el || !live) return undefined;
    const stop = (e) => { if (e.cancelable && e.target.closest && e.target.closest('.qd-cube-grip')) e.preventDefault(); };
    el.addEventListener('touchstart', stop, { passive: false });
    return () => el.removeEventListener('touchstart', stop);
  }, [live]);
  const colAt = (x) => Math.min(n - 1, Math.max(0, Math.floor((x - 4) / slot)));
  const to = held ? colAt(held.x) : -1, open = (i) => (held ? i === to && i !== held.c : from >= 0 && i !== from);
  const up = held ? held.c : from;
  const all = stacks.flatMap((s, c) => s.map((q, k) => ({ ...q, c, k, up: c === up && k === s.length - 1 })))
    .sort((a, b) => (held && a.up !== b.up ? (a.up ? 1 : -1) : a.id < b.id ? -1 : 1));   // a fixed order: a cube that moves is the same node; the one under the finger is drawn last
  const word = (i) => `עמודה ${i + 1}, ${hs[i]} קוביות`;
  const grab = (i) => ({
    onPointerDown: (e) => {
      skip.current = false;
      if (e.button || !e.isPrimary || !hs[i]) return;
      press.current = { i, id: e.pointerId, x: e.clientX, y: e.clientY, far: false };
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* old engines */ }
    },
    onPointerMove: (e) => {
      const p = press.current;
      if (!p || p.id !== e.pointerId) return;
      if (!p.far && Math.hypot(e.clientX - p.x, e.clientY - p.y) < FAR) return;
      p.far = true;
      const q = svgPoint(svg.current, e.clientX, e.clientY);
      if (q) setHeld({ c: p.i, x: q[0], y: q[1] });
    },
    onPointerUp: (e) => {
      const p = press.current; press.current = null;
      if (!p || p.id !== e.pointerId) return;
      if (!p.far) {
        if (e.pointerType === 'touch' && e.currentTarget.classList.contains('qd-cube-grip')) { skip.current = true; hands.tap(p.i); }
        return;
      }
      skip.current = true;                    // the click that follows a drag is not a tap
      const q = svgPoint(svg.current, e.clientX, e.clientY);
      setHeld(null);
      if (q && q[0] >= -20 && q[0] <= W + 20 && q[1] >= -40 && q[1] <= H + 40) hands.drop(p.i, colAt(q[0]));
    },
    onPointerCancel: () => { press.current = null; setHeld(null); },
    onClick: () => { if (skip.current) { skip.current = false; return; } hands.tap(i); },
  });
  const key = (i) => (e) => {
    if (e.key === 'Escape' && from >= 0) { e.preventDefault(); hands.tap(from); return; }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (!e.repeat) hands.tap(i);
  };
  const place = (q) => (q.up && held ? `translate(${held.x - bw / 2}px, ${held.y - S / 2}px)` : `translate(${cx(q.c) - bw / 2}px, ${y(q.k) - (q.up ? 5 : 0)}px)`);
  return (
    <div className={`qd-box is-cubes${hands ? '' : ' is-locked'}`}>
      <svg ref={svg} className="qd-svg" viewBox={`0 0 ${W} ${H}`} direction="ltr" role="group" aria-label="עמודות של קוביות">
        <g className="qd-axis"><line x1="4" x2={W - 4} y1={BASE + 1} y2={BASE + 1} /></g>
        {hs.map((h, i) => open(i) && <rect key={i} className="qd-ghost" x={cx(i) - bw / 2} y={y(h)} width={bw} height={S} rx={S / 5} />)}
        {all.map((q) => <rect key={q.id} className={`qd-cube${q.moved ? ' is-moved' : ''}${q.up ? ' is-up' : ''}${q.up && held ? ' is-held' : ''}${shake && shake.cols.includes(q.c) ? ` is-shake${shake.n % 2}` : ''}`} width={bw} height={S} rx={S / 4.5} style={{ transform: place(q) }} />)}
        {level && <line className="qd-mean" x1="4" x2={W - 4} y1={y(hs[0] - 1)} y2={y(hs[0] - 1)} />}
        {hs.map((h, i) => <text key={i} className="qd-h" x={cx(i)} y={y(h - 1) - (i === from && !held ? 11 : open(i) ? S + 6 : 6)}>{h}</text>)}
        {hands && hs.map((h, i) => (
          <g key={i}>
            <rect className="qd-hit" x={cx(i) - slot / 2} y="0" width={slot} height={H} rx="8" role="button" tabIndex={0} aria-pressed={i === from} aria-label={word(i)} onKeyDown={key(i)} {...grab(i)} />
            {/* the finger on the top cube drags it; anywhere else on the picture it scrolls the page */}
            {h > 0 && <rect className="qd-cube-grip" x={cx(i) - slot / 2} y={Math.max(0, y(h - 1) + S / 2 - 24)} width={slot} height="48" aria-hidden="true" {...grab(i)} />}
          </g>
        ))}
      </svg>
    </div>
  );
}

const fresh = (start) => ({ stacks: stacksOf(start), from: -1, moves: 0, shake: null });
function useCubes(start, saved) {
  const [st, setSt] = useState(() => saved || fresh(start));
  const list = st.stacks.map((s) => s.length);
  const move = (s, a, b) => {
    const stacks = s.stacks.map((x) => x.slice());
    stacks[b].push({ ...stacks[a].pop(), moved: true });
    return { stacks, from: -1, moves: s.moves + 1, shake: null };
  };
  const hands = {
    tap: (i) => setSt((s) => {
      const r = tapCube(s.stacks.map((x) => x.length), s.from, i);
      if (r.moved) return move(s, s.from, i);
      return { ...s, from: r.from, shake: r.shake ? { cols: r.shake, n: (s.shake ? s.shake.n : 0) + 1 } : null };
    }),
    drop: (a, b) => setSt((s) => (a === b || !s.stacks[a].length ? { ...s, from: -1 } : move(s, a, b))),
  };
  return { st, list, level: st.moves > 0 && isLevel(list), hands, reset: () => setSt(fresh(start)), rows: Math.max(...start, ...list) };
}

export function CubePlay({ start, onLevel }) {
  const { st, list, level, hands, reset, rows } = useCubes(start);
  const told = useRef(null);
  useEffect(() => { if (level && told.current !== st) { told.current = st; if (onLevel) onLevel(st); } });
  return (
    <div className="qd qd-play" data-mp-aid="" data-mp-keep="">
      <CubesPic stacks={st.stacks} rows={rows} from={st.from} shake={st.shake} level={level} room hands={hands} />
      <p className={`qd-play-line${level ? ' is-level' : ''}`} aria-live="polite"><Glued text={level ? CUBE_TEXT.level(list[0]) : st.from >= 0 ? CUBE_TEXT.lifted : CUBE_TEXT.how} /></p>
      {st.moves > 0 && <button type="button" className="qd-back" onClick={reset}>{CUBE_TEXT.back}</button>}
    </div>
  );
}

export default function CubeStep({ start, ask, over, saved, onEnd }) {
  const { st, list, level, hands, rows } = useCubes(start, saved);
  const ended = useRef(false);
  useEffect(() => { if (level && !ended.current) { ended.current = true; onEnd('done'); } });
  return (
    <div className="qd qd-free">
      <p className="qd-ask"><Glued text={level ? over(st.moves) : ask} /></p>
      <CubesPic stacks={st.stacks} rows={saved ? list[0] : rows} from={st.from} shake={st.shake} level={level} room={!saved} hands={level ? null : hands} />
    </div>
  );
}
