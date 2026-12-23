'use client';
/* The shared graph step: the student marks points on a plane (qtypes graph plan 2026-12-21, plan-graph.md + fable-plan-graph.md).
   A StepRun "own" step on the geometry kit's FigStep (../geo/steps.jsx): question, plane and one line of help above, "בדיקה" in the card.
     graphStep({ label, ask, look: 'lf' | 'mini' | 'ix' | 'dots', still: 'left' | 'right' (optional: axis numbers never move, graph-core.js stillTexts), win: [[x0, x1], [y0, y1]],
       n, order             how many points · order: the points have numbers and are checked one by one against a list
       given                printed things that never move (./GraphPad.jsx items); a given point cannot be tapped
       line: true, pin      `line` mode: the student's points give a straight line, drawn grey right across the window as soon as there are
                            two (n is then 2) · pin = a given point the line hangs on (n = 1; draw it with `given`, it never moves).
                            check(pts, line) → badLine(msg) when the line as a whole is judged: any two points of the right line
                            pass, the wrong line is red with one ✕, and the same line through other points is not a new try
       parabola: true       `parabola` mode: the first point is the turning point (a diamond), the second any other point; the student's own parabola is
                            drawn grey as soon as both stand. check(pts, parabola) → badLine(msg) as for a line; the same parabola through another
                            point is not a new try; a second point on the axis or at the height of the turning point = a yellow note
       toggle: [up, down]   two buttons ∪ / ∩ with these words above the plane, none pressed at first (`up` = the right one, for "הצגת התשובה");
                            own, check, missed and after get up (true / false / null) as their second argument
       rail                 the points live on the x axis only (a tap goes to the axis), and the y axis has no numbers
       above(touch)         optional: a node between the question and the plane; touch() = what is known has changed: a yellow note goes
       own(pts) → [shape]   drawn from the student's own points ONLY (tone 'own'); pts may hold null (order mode)
       check(pts) → { ok } | { msg, bad: { p, i } = the ✕, more }      see checkSet / checkOrder in ./graph-core.js
       answer               the points for "הצגת התשובה"
       missed(pts) → [item] drawn from a drawing that was checked and is wrong, as long as it stands · hollow: with `missed` / `after` the student's
                            points are drawn hollow (the ends do not belong)
       after(pts) → [item]  what is drawn once the step is right or shown · solved: text, or (pts, shown) => text
       clearNote            the yellow note goes as soon as the drawing changes (always so in `line` mode)
       foot(pts, shown)     optional: a node under the finished step (e.g. the equations that come only now)
       onValue(pts) })      the points the step ended with (a later step may need them)
   Rules: nothing is judged, coloured or fitted before "בדיקה" · not all points = a yellow note, no row · wrong = one `fb err` + one ✕ on
   the first wrong point (the message and the ✕ stay until the next check, the ✕ goes when that point moves) · the same drawing again
   is not a new try · 3 wrong = "הצגת התשובה". Taps, drags, keys: ./GraphPad.jsx. All places taken: a tap moves nothing (n = 1: the point
   goes there).
   The logic: ./graph-core.js. What every type must pass: ./graph-testkit.mjs. Styles: src/styles/qt-graph.css (qgp-). Preview: /dev/graph */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-graph.css';
import { FigStep } from '../geo/steps';
import { Glued } from '../../topics/statistics/more-ui';
import GraphPad, { DIAMOND } from './GraphPad';
import { NOTE, drag, drop, lineFrom, missing, need, noPara, ownOf, paraFrom, placed, sameLine, tap } from './graph-core';

const gcd = (a, b) => { let [x, y] = [Math.abs(a), Math.abs(b)]; while (y) [x, y] = [y, x % y]; return x || 1; };
const Undo = () => <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 2.5L2.5 5.5l3 3M2.5 5.5H9a4 4 0 0 1 0 8H6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export const Bend = ({ up }) => <svg width="26" height="18" viewBox="0 0 26 18" aria-hidden="true"><path d={up ? 'M3 2.5Q13 27 23 2.5' : 'M3 15.5Q13 -9 23 15.5'} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>;

/* the value of the step: the points, or with `toggle` { up, pts } */
const ptsOf = (p, v) => (p.toggle ? v.pts : v), upOf = (p, v) => (p.toggle ? v.up : undefined);
/** a whole check: → { empty, note } | { ok } | { msg, bad } */
export function grade(p, v) {
  const pts = ptsOf(p, v), up = upOf(p, v), note = p.parabola ? noPara(pts) : missing(pts, need(p)) || (up === null ? NOTE.way(p.toggle) : null);
  if (note) return { empty: true, note: p.look === 'dots' ? (need(p) === 1 ? NOTE.peg : note.replace('על הגרף', 'על הרשת').replace('סימנתם 1 ', 'סימנתם נקודה אחת ')) : note };
  const r = p.check(pts, p.line ? lineFrom(pts, p.pin) : p.parabola ? paraFrom(pts) : up);
  return r.ok || r.empty || !r.more ? r : { ...r, msg: `${r.msg}\n${NOTE[p.clearNote || p.line ? 'moreThen' : 'more'](r.more)}` };
}

const Roles = () => <b className="qgp-roles"><svg width="14" height="14" viewBox="-7 -7 14 14" aria-hidden="true"><path d={DIAMOND(6)} /></svg>{NOTE.turnName}</b>;

function GraphStep(p) {
  const { label, ask, look, win, given = [], line, pin, parabola, toggle, rail, above, missed, hollow, answer, after, solved, foot, clearNote = !!(line || parabola || toggle), onValue, onEnd, still } = p, n = need(p);
  const order = p.order || parabola, P = (v) => ptsOf(p, v), mk = (v, q) => (toggle ? { ...v, pts: q } : q);
  const blocked = given.filter((g) => g.kind === 'point').map((g) => g.at);
  const how = { n, order, blocked };
  const [tip, setTip] = useState(null);                         // 'full' | 'given': why a tap did nothing
  const [end, setEnd] = useState(null);
  const wrap = useRef(null), cur = useRef(null);
  const byPoints = (v) => JSON.stringify(order ? v : [...v].sort((a, b) => a[0] - b[0] || a[1] - b[1]));   // no order asked: the same points = the same try
  const keyOf = (v) => {                                        // a line judged as a whole: the same line = the same try
    if (toggle) return `${v.up} ${byPoints(v.pts)}`;
    if (parabola) { const s = paraFrom(v), g = s && gcd(s.dy, s.dd); return s ? `para ${s.h} ${s.k} ${s.dy / g} ${s.dd / g}` : byPoints(v); }
    const l = line && placed(v).length === n && lineFrom(v, pin), r = l && grade(p, v);
    if (!r || !r.bad || !r.bad.line) return byPoints(v);
    const g = gcd(l.dx, l.dy); return `line ${l.dx / g} ${l.dy / g} ${(l.dx * l.p[1] - l.dy * l.p[0]) / g}`;
  };
  const keyRef = useRef(keyOf); keyRef.current = keyOf;
  /* "בדיקה" again on the drawing just marked wrong: mp-runtime would count the message that still stands as one more wrong try,
     so the click stops here (window, before its document listener) and only the ✕ comes back (as in ../line/LineStep.jsx) */
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.gk-check'), s = cur.current;
      if (!t || !s || s.locked || !s.tested || !wrap.current.contains(t) || keyRef.current(s.tested) !== keyRef.current(s.value)) return;
      e.stopPropagation(); e.preventDefault(); s.check();
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);
  const put = (s, v) => { setTip(null); s.set(v); };
  const stage = (s) => {
    cur.current = s;
    const pts = P(s.value), up = upOf(p, s.value), wrong = !s.locked && s.tested ? grade(p, s.tested).bad : null, k = placed(pts).length;
    const stands = !!wrong && k === n && (toggle || parabola || missed) && keyOf(s.tested) === keyOf(s.value);
    const redLine = !!wrong && wrong.line && k === n && (line ? sameLine(lineFrom(s.tested, pin), lineFrom(s.value, pin)) : stands);
    const over = s.locked ? (after ? after(pts, up) : []) : [...ownOf(p, pts, up).map((x, i) => (redLine && !i ? { ...x, tone: 'bad' } : x)), ...(stands && missed ? missed(pts, up) : [])];
    const tips = tip ? NOTE[tip] : parabola && !pts[0] ? NOTE.turn : parabola && k < 2 ? NOTE.other : !k ? (rail ? NOTE.rail : NOTE.start) : null;
    return (
      <>
        {ask && <p className="qgp-ask"><Glued text={ask} /></p>}
        {above && above(() => { if (!s.locked) s.set(s.value); })}
        {toggle && (
          <div className={`qgp-ways${s.locked ? ' is-locked' : ''}${s.ok ? ' is-ok' : ''}`} role="group" aria-label="לאן הפרבולה פתוחה">
            {toggle.map((t, i) => <button key={t} type="button" className="qgp-way" aria-pressed={up === !i} disabled={s.locked} onClick={() => { if (up !== !i) put(s, { ...s.value, up: !i }); }}><Bend up={!i} /><span>{t}</span></button>)}
          </div>
        )}
        <div className="qgp-box">
          <GraphPad
            win={win} look={look} still={still} label={label} items={[...given, ...over]} value={pts} order={order} rail={rail} roles={parabola} hollow={hollow && (s.locked || stands)}
            bad={wrong && !wrong.line ? wrong : null} state={s.ok ? 'ok' : s.locked ? 'shown' : 'open'}
            hands={{
              onTap: (q) => { const r = tap(pts, q, how); if (r.val === pts) setTip(r.did); else put(s, mk(s.value, r.val)); return r.did; },
              onDrag: (i, q) => { const v = drag(pts, i, q, how); if (v !== pts) put(s, mk(s.value, v)); return v !== pts; },
            }}
          />
          {!s.locked && (
            <p className={`qgp-line${tip ? ' is-tip' : ''}`} role={tip ? 'status' : undefined}>
              {tips || <>{parabola ? <Roles /> : n > 1 && <b>{NOTE.count(k, n)}</b>}<span>{NOTE.tools}</span></>}
            </p>
          )}
        </div>
      </>
    );
  };
  return (
    <div className="qgp" ref={wrap}>
      <FigStep
        label={label} init={toggle ? { up: null, pts: [] } : []} answer={toggle ? { up: p.up, pts: answer } : answer} stage={stage} clearNote={clearNote} check={(v) => grade(p, v)}
        keyOf={keyOf} sameNote={(v) => { const r = grade(p, v); return r.bad ? `${toggle ? NOTE.seenAll : parabola ? NOTE.seenPara : r.bad.line ? NOTE.seenLine : NOTE.seen}. ${r.msg}` : r.note; }}
        solved={typeof solved === 'function' ? end && solved(end.v, end.shown) : solved}
        onEnd={(st) => { const v = st === 'done' ? P(cur.current.value) : answer; setEnd({ v, shown: st === 'shown' }); if (onValue) onValue(v); onEnd(st); }}
        render={(s) => (s.locked || n < 2 ? null : (
          <button type="button" className="qgp-undo" disabled={!placed(P(s.value)).length} aria-label="מחיקת הנקודה האחרונה" onClick={() => put(s, mk(s.value, drop(P(s.value), P(s.value).length - 1, order)))}><Undo /><span className="qgp-long">מחיקת האחרונה</span><span className="qgp-short">מחיקה</span></button>
        ))}
      />
      {foot && end && foot(end.v, end.shown)}
    </div>
  );
}
export const graphStep = (props) => ({ kind: 'own', Comp: GraphStep, props });
export default GraphStep;
