'use client';
/* geoDrag: "drag the point to the right place" as a StepRun step (qtypes geometry plan v2, batch B2; prefix gk-gd-). It is FigStep
   (./steps.jsx: the card, one "בדיקה", the messages, "הצגת התשובה") over Handle (./Handle.jsx) on a GeoFig. A type never uses Handle directly.
     geoDrag({ label, ask, fig, start, move, check, answer, msg, … })
       start     { D: [x, y] } every point that can be dragged and where it stands at first (never a right place: dragOk)
       move      where it may go (./interact-core.js constrain): { kind: 'path', pts, step } · { kind: 'line', a, b, step } · { kind: 'lattice', box } ·
                 { kind: 'circle', c, r, stepDeg } · { kind: 'free', box }; several points: { C: …, D: … }. Neighbouring places ≥ 8px apart
       accept    (place) → may the points stand so? A refused place is jumped over
       fig       a figure that never changes (best: nothing in it can move; what moves is drawn by `draw`), or (place, s) → figure with
                 `frame` (and handles: ['C'] when the handle stands on the point): the drawing never rescales. s = { locked, ok, shown, bad }
       h, pad    a height and a FIXED padding, as for every live figure
       draw(L, place, s)   SVG over the figure: the moving segments, the marks of a finished step
       grip      { D: [0, 30] } px: the handle hangs that far from its point and carries its letter, so the finger never covers the point or
                 what is drawn there (hide the letter in the figure). Without it the handle stands on the point, and while a FINGER drags,
                 two dashed lines through the point show its row and its column on both sides of the finger
       read(place) → [[{ name: 'BD', value: '5' }, …], …]    live numbers in rows under the drawing: what is compared stands on one row
       over      one short line above the drawing: what the figure is and what can be dragged (in rounds it stays; not a second question)
       lines(L, place, s)   for the tests: the segments `draw` paints, [[p, q], …] in px, so dragOk sees a letter or a number they touch
       steps     true (one point on a line or a path): ‹ › buttons (an upright way: up and down), one step each · magnets, valueText(place), names { D: '…' } → Handle
       check     (place) → true | false | { ok, msg } | { empty: true, note } (a yellow line, not counted). Exact whole numbers decide, and
                 EVERY right place passes · msg: text or (place) → text, what is true at that place
       answer    the place "הצגת התשובה" shows (marked, never green)
       pull      (place) → place | null, optional (2026-12-25, #223): the student is close enough. The point glides to that place (it may lie between
                 the steps of `move`) and stays there, neutral: "בדיקה" still says that it is right. s.held = true in `draw`;
                 heldHint = the quiet line then
       none      { text: 'אי אפשר', right, msg } → a button for "there is no such place"; right = it is the answer, msg = when it is not
       still     the yellow line for "בדיקה" with nothing moved · hint: the quiet line before a message · body: a node under the ask
       bring     true for a step that is not the first: it scrolls itself into view · solved: text or (place, none) → text
       onValue(place, shown, none)   just before the step ends
     geoDrags({ the drawing's props, rounds: [{ label, ask, check, answer, msg, solved, … }] })
       several places on ONE drawing that stays: a card (and a stats name) per round, the point starts where the round before it ended; draw gets
       s.ends = [{ how: 'done' | 'shown', at }] of the rounds that are over.
   Nothing says "right" before "בדיקה". A wrong check never moves a point; moving a point takes the ✕ and the message away (they spoke of the
   old place), and the same place again = a yellow note, no new try. Enter on a handle = "בדיקה", arrows = one step, PageUp / Down = five.
   Only the 44px handle stops the page's scroll. Styles: src/styles/qt-geo-drag.css. Every state: /dev/geodrag. Tests of a type: ./geodrag-testkit.mjs */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import '@/styles/qt-geo-tap.css';
import '@/styles/qt-geo-drag.css';
import { FigStep, SEEN } from './steps';
import GeoFig from './GeoFig';
import Handle, { svgPoint } from './Handle';
import { toScreen } from './geo-core';
import { Glued, bringUp } from '../../topics/statistics/more-ui';
import { dragCheck, keyOfDrag, keyOfPlace, moveOf, shiftL, stepTo, upright, wayOf } from './geodrag-core';

const HINT = 'גררו את הנקודה, ואחר כך לחצו על "בדיקה"';
const STILL = 'קודם גררו את הנקודה למקום אחר';
const AGAIN = () => `${SEEN}, נסו מקום אחר`;
const call = (f, ...a) => (typeof f === 'function' ? f(...a) : f);
const r1 = (n) => Math.round(n * 10) / 10;

/** one point with its handle. The wrapper keeps the grab: the point does not jump under the finger's middle (the frame is moved by
    what the finger is off, and the drawing of the handle back by the same) */
function Point({ L, name, at, c, grip, s, others, accept, magnets, label, valueText, arrows, onMove, onCheck }) {
  const [grab, setGrab] = useState(null);                       // { off: [dx, dy], touch }
  const g = grip || [0, 0], off = grab ? grab.off : [0, 0], P = toScreen(L, at);
  const down = (e) => {
    if (s.locked || s.held) return;
    const q = svgPoint(e.currentTarget, e.clientX, e.clientY); if (!q) return;
    setGrab({ off: [r1(q[0] - P[0] - g[0]), r1(q[1] - P[1] - g[1])], touch: e.pointerType !== 'mouse' });
  };
  const free = () => setGrab(null);
  const tone = s.ok ? ' is-ok' : s.bad ? ' is-bad' : '';
  const [wx, wy] = wayOf(c), dir = [wx, -wy];
  return (
    <>
      {grab && grab.touch && !grip && <path className="gk-gd-cross" d={`M4 ${r1(P[1])}H${L.W - 4}M${r1(P[0])} 4V${L.H - 4}`} aria-hidden="true" />}
      {grip && <line className={`gk-gd-stem${tone}`} x1={r1(P[0])} y1={r1(P[1])} x2={r1(P[0] + g[0])} y2={r1(P[1] + g[1])} />}
      {grip && <circle className={`gk-gd-dot${tone}`} cx={r1(P[0])} cy={r1(P[1])} r="4.5" />}
      <g transform={`translate(${-off[0]} ${-off[1]})`} onPointerDownCapture={down} onPointerUpCapture={free} onPointerCancelCapture={free}>
        <Handle
          L={shiftL(L, [g[0] + off[0], g[1] + off[1]])} at={at} c={c} magnets={magnets} accept={accept ? (p) => accept({ ...others, [name]: p }) : undefined}
          onMove={(p, info) => onMove(name, p, info)} onCheck={onCheck} label={label || `הנקודה ${name}`} valueText={valueText}
          locked={s.locked || s.held} look={s.ok ? 'ok' : s.held && !s.locked ? 'snapped' : undefined} result={s.bad ? 'bad' : undefined} hint={arrows} hintDir={dir} badgeAt={grip ? [17, 7] : undefined}
        />
      </g>
      {grip && <text className={`gk-gd-name${s.locked && !s.ok ? ' is-locked' : ''}`} x={r1(P[0] + g[0])} y={r1(P[1] + g[1])} textAnchor="middle" dominantBaseline="central" aria-hidden="true">{name}</text>}
    </>
  );
}

const CHEV = { left: 'M11 3.5L5.5 9l5.5 5.5', right: 'M7 3.5L12.5 9L7 14.5', up: 'M3.5 11L9 5.5l5.5 5.5', down: 'M3.5 7L9 12.5L14.5 7' };
const SAY = { left: 'שמאלה', right: 'ימינה', up: 'למעלה', down: 'למטה' };
const Chev = ({ to }) => <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d={CHEV[to]} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function GeoDragStep({
  label, ask, fig, start, move, accept, h = 240, pad = 30, paper, figLabel, over, draw, grip = {}, read, steps, magnets, names = {}, valueText, check, msg, answer, pull, heldHint, none, still = STILL,
  hint = HINT, body, solved, live = true, bring, ends = [], focus, onValue, onEnd,
}) {
  const [done, setDone] = useState(null);
  const box = useRef(null), byKey = useRef(false);
  useEffect(() => {
    if (!bring) return undefined;
    const t = setTimeout(() => { const st = box.current && box.current.parentElement, card = st && st.nextElementSibling; if (card) bringUp(card, st); }, 320);
    return () => clearTimeout(t);
  }, [bring]);
  // the round before was checked from the keyboard: the handle keeps the focus
  useEffect(() => { if (focus && box.current) { const el = box.current.querySelector('.gk-hd'); if (el) el.focus({ preventScroll: true }); } }, [focus]);
  // Enter on a handle presses the real button, so a repeat is dropped before the page counts it
  const press = () => { const card = box.current.parentElement.nextElementSibling, b = card && card.querySelector('.gk-check'); byKey.current = true; if (b) b.click(); byKey.current = false; };
  const only = Object.keys(start).length === 1 ? Object.keys(start)[0] : null;
  const [glide, go] = useGlide();
  const stage = (s) => {
    const at = s.value.at, held = !!s.value.held, st = { locked: s.locked, ok: s.ok && !s.value.none, shown: s.shown, bad: s.bad && !s.value.none, held, ends }, seen = glide || at;
    const put = (n, p, info) => {
      if (held) return;
      const to = { ...at, [n]: p }, home = pull && pull(to);
      if (!home) { s.set({ at: to }); return; }
      s.set({ at: home, held: true }); go(to, home);
      // a point that stays takes no more keys: the focus goes on to "בדיקה"
      if (!info || info.keyboard) setTimeout(() => { const card = box.current && box.current.parentElement.nextElementSibling, b = card && card.querySelector('.gk-check'); if (b) b.focus({ preventScroll: true }); }, 0);
    };
    const rows = read && read(at), nudge = (dir) => { const p = stepTo(at[only], moveOf(move, only), dir, accept && ((q) => accept({ [only]: q }))); return p && (() => put(only, p)); };
    const btn = (dir) => { const go2 = nudge(dir), to = upright(moveOf(move, only)) ? (dir < 0 ? 'down' : 'up') : dir < 0 ? 'left' : 'right'; return <button type="button" className="gk-gd-step" disabled={s.locked || held || !go2} aria-label={`הזזת ${only} ${SAY[to]}`} onClick={go2 || undefined}><Chev to={to} /></button>; };
    return (
      <div className="gk-gd" ref={box}>
        {over && <p className="gk-gd-over"><Glued text={over} /></p>}
        <Fig fig={fig} at={seen} st={st} h={h} pad={pad} paper={paper} label={figLabel}>
          {(L) => (
            <>
              {draw && draw(L, seen, st)}
              {Object.keys(start).map((n) => (
                <Point
                  key={n} L={L} name={n} at={seen[n]} c={moveOf(move, n)} grip={grip[n]} s={st} others={at} accept={accept} magnets={magnets} label={names[n]} valueText={valueText && valueText(at, n)}
                  arrows={!ends.length && /^(line|path)$/.test(moveOf(move, n).kind)} onMove={put} onCheck={press}
                />
              ))}
            </>
          )}
        </Fig>
        {(rows || steps) && (
          <div className={`gk-gd-bar${steps ? ' has-steps' : ''}`} dir="ltr">
            {steps && btn(-1)}
            <div className="gk-gd-read" role="group" aria-label="מדידות">
              {(rows || []).map((row, i) => (
                <div key={i} className="gk-gd-row">{row.map((x) => <span key={x.name} className="gk-gd-num"><Glued text={`[[${x.name}]]`} /><i>=</i><b>{x.value}</b></span>)}</div>
              ))}
            </div>
            {steps && btn(1)}
          </div>
        )}
      </div>
    );
  };
  const render = (s) => (body || none ? (
    <>
      {body}
      {none && (
        <button
          type="button" disabled={s.locked} aria-pressed={!!s.value.none} onClick={() => s.set({ at: s.value.at, ...(s.value.held ? { held: true } : {}), ...(s.value.none ? {} : { none: true }) })}
          className={`gk-gt-none${s.value.none ? (s.ok ? ' is-ok' : s.bad ? ' is-bad' : ' is-on') : ''}`}
        ><Glued text={none.text} /></button>
      )}
    </>
  ) : null);
  return (
    <FigStep
      label={label} ask={ask} init={{ at: start }} stage={live ? stage : null} render={render} keyOf={keyOfDrag} once sameNote={AGAIN} clearNote="all"
      check={(v) => dragCheck(v, { start, check, msg, still, noneRight: !!(none && none.right), noneMsg: none && none.msg })}
      answer={none && none.right ? { at: start, none: true } : { at: answer }}
      slot={(s) => (s.value.none ? `בחרתם: ${none.text}` : s.value.held && heldHint ? heldHint : hint)}
      solved={done && call(solved, done.at, !!done.none)}
      onValue={(v, shown) => { setDone(v); if (onValue) onValue(v.at, shown, !!v.none, byKey.current); }}
      onEnd={onEnd}
    />
  );
}
/** the short way from where the finger was to the place the point is pulled to → [the place to draw now | null, go(from, to)] */
function useGlide() {
  const [now, setNow] = useState(null), id = useRef(0);
  useEffect(() => () => cancelAnimationFrame(id.current), []);
  const go = (from, to) => {
    cancelAnimationFrame(id.current);
    let calm = true; try { calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* old engines */ }
    if (calm) { setNow(null); return; }
    let t0 = 0; setNow(from);
    const tick = (t) => {
      if (!t0) t0 = t;
      const k = Math.min(1, (t - t0) / 260), e = 1 - (1 - k) ** 3;
      setNow(k < 1 ? Object.fromEntries(Object.keys(to).map((n) => [n, to[n].map((v, i) => from[n][i] + (v - from[n][i]) * e)])) : null);
      if (k < 1) id.current = requestAnimationFrame(tick);
    };
    id.current = requestAnimationFrame(tick);
  };
  return [now, go];
}
/** the figure of now: laid out again only when a point really moved */
function Fig({ fig, at, st, children, ...p }) {
  const now = useMemo(() => (typeof fig === 'function' ? fig(at, st) : fig), [fig, keyOfPlace(at), st.locked, st.ok, st.bad]); // eslint-disable-line react-hooks/exhaustive-deps
  return <GeoFig fig={now} {...p}>{children}</GeoFig>;
}

export function GeoDragsStep({ rounds, start, onEnd, ...figure }) {
  const [ends, setEnds] = useState([]);                         // [{ how, at, byKey }]
  const wrap = useRef(null);
  useEffect(() => {
    if (!ends.length || ends.length >= rounds.length) return undefined;
    const t = setTimeout(() => { const w = wrap.current; if (w) bringUp(w.querySelector(':scope > .gk-step:last-child'), w); }, 260);
    return () => clearTimeout(t);
  }, [ends.length, rounds.length]);
  const at = Math.min(ends.length, rounds.length - 1);
  function end(i, how, v) {
    const e2 = [...ends]; e2[i] = { how, ...v };
    setEnds(e2);
    if (i === rounds.length - 1) onEnd(e2.every((x) => x.how === 'done') ? 'done' : 'shown');
  }
  return <div className="gk-gt-rounds" ref={wrap}>{rounds.slice(0, at + 1).map((r, i) => <Round key={r.label} r={r} figure={figure} live={i === at} start={i ? ends[i - 1].at : start} ends={ends.slice(0, i)} focus={i > 0 && i === at && ends[i - 1].byKey} onEnd={(how, v) => end(i, how, v)} />)}</div>;
}
function Round({ r, figure, onEnd, ...p }) {
  const v = useRef(null);
  return <GeoDragStep {...figure} {...r} {...p} onValue={(at, shown, none, byKey) => { v.current = { at, byKey }; if (r.onValue) r.onValue(at, shown, none); }} onEnd={(how) => onEnd(how, v.current)} />;
}

export const geoDrag = (props) => ({ kind: 'own', Comp: GeoDragStep, props });
export const geoDrags = (props) => ({ kind: 'own', Comp: GeoDragsStep, props });
export default GeoDragStep;
