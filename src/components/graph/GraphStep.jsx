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
       own(pts) → [shape]   drawn from the student's own points ONLY (tone 'own'); pts may hold null (order mode)
       check(pts) → { ok } | { msg, bad: { p, i } = the ✕, more }      see checkSet / checkOrder in ./graph-core.js
       answer               the points for "הצגת התשובה"
       after(pts) → [item]  what is drawn once the step is right or shown · solved: text, or (pts, shown) => text
       clearNote            the yellow note goes as soon as the drawing changes (always so in `line` mode)
       foot(pts, shown)     optional: a node under the finished step (e.g. the equations that come only now)
       onValue(pts) })      the points the step ended with (a later step may need them)
   Rules: nothing is judged, coloured or fitted before "בדיקה" · not all points = a yellow note, no row · wrong = one `fb err` + one ✕ on
   the first wrong point (the message and the ✕ stay until the next check, the ✕ goes when that point moves) · the same drawing again
   is not a new try · 3 wrong = "הצגת התשובה". Taps, drags, keys: ./GraphPad.jsx. All places taken: a tap moves nothing (n = 1: the point
   goes there). Still to come with the batches that need them: ∪ / ∩ buttons, a parabola from two points.
   The logic: ./graph-core.js. What every type must pass: ./graph-testkit.mjs. Styles: src/styles/qt-graph.css (qgp-). Preview: /dev/graph */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-graph.css';
import { FigStep } from '../geo/steps';
import { Glued } from '../../topics/statistics/more-ui';
import GraphPad from './GraphPad';
import { NOTE, drag, drop, lineFrom, missing, need, ownOf, placed, sameLine, tap } from './graph-core';

const gcd = (a, b) => { let [x, y] = [Math.abs(a), Math.abs(b)]; while (y) [x, y] = [y, x % y]; return x || 1; };
const Undo = () => <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 2.5L2.5 5.5l3 3M2.5 5.5H9a4 4 0 0 1 0 8H6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** a whole check: → { empty, note } | { ok } | { msg, bad } */
export function grade(p, pts) {
  const note = missing(pts, need(p));
  if (note) return { empty: true, note: p.look === 'dots' ? NOTE.peg : note };
  const r = p.check(pts, p.line ? lineFrom(pts, p.pin) : undefined);
  return r.ok || !r.more ? r : { ...r, msg: `${r.msg}\n${NOTE[p.clearNote || p.line ? 'moreThen' : 'more'](r.more)}` };
}

function GraphStep(p) {
  const { label, ask, look, win, order, given = [], line, pin, answer, after, solved, foot, clearNote = !!line, onValue, onEnd, still } = p, n = need(p);
  const blocked = given.filter((g) => g.kind === 'point').map((g) => g.at);
  const how = { n, order, blocked };
  const [tip, setTip] = useState(null);                         // 'full' | 'given': why a tap did nothing
  const [end, setEnd] = useState(null);
  const wrap = useRef(null), cur = useRef(null);
  const byPoints = (v) => JSON.stringify(order ? v : [...v].sort((a, b) => a[0] - b[0] || a[1] - b[1]));   // no order asked: the same points = the same try
  const keyOf = (v) => {                                        // a line judged as a whole: the same line = the same try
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
    const wrong = !s.locked && s.tested ? grade(p, s.tested).bad : null, k = placed(s.value).length;
    const redLine = !!wrong && wrong.line && k === n && sameLine(lineFrom(s.tested, pin), lineFrom(s.value, pin));
    const over = s.locked ? (after ? after(s.value) : []) : ownOf(p, s.value).map((x, i) => (redLine && !i ? { ...x, tone: 'bad' } : x));
    return (
      <>
        {ask && <p className="qgp-ask"><Glued text={ask} /></p>}
        <div className="qgp-box">
          <GraphPad
            win={win} look={look} still={still} label={label} items={[...given, ...over]} value={s.value} order={order}
            bad={wrong && !wrong.line ? wrong : null} state={s.ok ? 'ok' : s.locked ? 'shown' : 'open'}
            hands={{
              onTap: (q) => { const r = tap(s.value, q, how); if (r.val === s.value) setTip(r.did); else put(s, r.val); return r.did; },
              onDrag: (i, q) => { const v = drag(s.value, i, q, how); if (v !== s.value) put(s, v); return v !== s.value; },
            }}
          />
          {!s.locked && (
            <p className={`qgp-line${tip ? ' is-tip' : ''}`} role={tip ? 'status' : undefined}>
              {tip ? NOTE[tip] : !k ? NOTE.start : <>{n > 1 && <b>{NOTE.count(k, n)}</b>}<span>{NOTE.tools}</span></>}
            </p>
          )}
        </div>
      </>
    );
  };
  return (
    <div className="qgp" ref={wrap}>
      <FigStep
        label={label} init={[]} answer={answer} stage={stage} clearNote={clearNote} check={(v) => grade(p, v)}
        keyOf={keyOf} sameNote={(v) => { const r = grade(p, v); return `${r.bad.line ? NOTE.seenLine : NOTE.seen}. ${r.msg}`; }}
        solved={typeof solved === 'function' ? end && solved(end.v, end.shown) : solved}
        onEnd={(st) => { const v = st === 'done' ? cur.current.value : answer; setEnd({ v, shown: st === 'shown' }); if (onValue) onValue(v); onEnd(st); }}
        render={(s) => (s.locked || n < 2 ? null : (
          <button type="button" className="qgp-undo" disabled={!placed(s.value).length} aria-label="מחיקת הנקודה האחרונה" onClick={() => put(s, drop(s.value, s.value.length - 1, order))}><Undo /><span className="qgp-long">מחיקת האחרונה</span><span className="qgp-short">מחיקה</span></button>
        ))}
      />
      {foot && end && foot(end.v, end.shown)}
    </div>
  );
}
export const graphStep = (props) => ({ kind: 'own', Comp: GraphStep, props });
export default GraphStep;
