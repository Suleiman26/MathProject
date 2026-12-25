'use client';
/* Two sketch pads beside a question about two triangles that has no drawing (board #245, "מה חסר לחפיפה?"): the student draws both triangles, they become
   straight and get their letters, and a tap on a side or an angle marks it as equal in both. The hand, the straightening and the look are SketchPad.jsx's.
   Closed at first. Never judged and never counted (data-mp-aid, src/lib/mp-runtime.js). Logic: ./sketch-pair.js. Styles: src/styles/qt-tri-a3.css (tk-)
   Props: L = ['DEF', 'PQR'] in the order of the congruence; mem = { open, past } or undefined, and onMem(next): the exercise keeps them, so the sketch goes
   along to the next step; step = the step it stands in now; answered = the question is over (an open sketch stays, a closed one cannot be opened) */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-geo-kit.css';
import '@/styles/qt-tri-a3.css';
import { Glued } from '../../statistics/more-ui';
import { ARROW, Clear, D, OpenBtn, Undo, holdIn, r1, usePen, useStraight } from './SketchPad';
import { TEXT as BASE, lettersAt, toward } from './sketch';
import { PAIR_PAD, START, TEXT, blank, draw, lineFor, marksOn } from './sketch-pair';

const hold = holdIn(PAIR_PAD), { W, H } = PAIR_PAD;
function Pad({ one, L, marks, onLine }) {
  const ref = useRef(null), [cur, setCur] = useState(null), done = !!one.tri;
  const line = usePen(ref, true, (pts) => { setCur(null); onLine(pts); }, hold, done);
  // a sketch that came along from the step before is already straight
  const old = useRef(one.raw).current, k = useStraight(one.raw === old ? null : one.raw), going = !!one.raw && one.raw !== old && k < 1;
  const key = (e) => {
    const d = ARROW[e.key]; if (!d && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault();
    const c = cur || [W / 2, H / 2]; if (d) setCur(hold([c[0] + d[0], c[1] + d[1]])); else if (!e.repeat) { setCur(c); if (cur) onLine([c]); }
  };
  const M = done && !going ? marksOn(one.tri, marks) : null, at = done && lettersAt(one);
  return (
    <svg ref={ref} className={`tk-pad${done ? ' is-done' : ''}`} viewBox={`0 0 ${W} ${H}`} direction="ltr" role="application" tabIndex={0} aria-label={`משולש ${L}: ${BASE.pad}`} onKeyDown={key} onBlur={() => setCur(null)}>
      {!done && <text className="tk-name" x={W - 12} y={20} textAnchor="end">△{L}</text>}
      {done && !going && <polygon className="gk-ln gk-ln--main tk-tri" points={one.tri.map((p) => p.map(r1).join(',')).join(' ')} />}
      {going && toward(one, k).map((p, i) => <path key={i} className="tk-ink" d={D(p)} />)}
      {!done && one.ink.map((x, i) => <path key={i} className={`tk-ink${one.over ? ' is-old' : ''}`} d={D(x.line || x.pts)} />)}
      {one.dots.map((p, i) => <circle key={i} className="tk-dot" cx={r1(p[0])} cy={r1(p[1])} r="4" />)}
      {M && M.arcs.map((x) => <path key={x.el + x.r} className="gk-mark gk-arc" d={x.d} />)}
      {M && M.ticks.map((x, i) => <path key={x.el + i} className="gk-mark tk-tick" d={D([x.a, x.b])} />)}
      {line && line.length > 1 && <path className="tk-ink is-now" d={D(line)} />}
      {at && !going && [...L].map((n, i) => <text key={n} className="gk-t gk-t--letter" x={r1(at[i][0])} y={r1(at[i][1])} textAnchor="middle" dominantBaseline="central">{n}</text>)}
      {cur && <path className="tk-cur" d={`M${cur[0] - 9} ${cur[1]}h18M${cur[0]} ${cur[1] - 9}v18`} />}
    </svg>
  );
}

export default function SketchPair({ L, mem, onMem, step = 0, answered = false }) {
  const { open, past } = mem || { open: false, past: [START] }, s = past[past.length - 1], panel = useRef(null), was = useRef(open);
  const put = (n) => onMem({ open, past: [...past.slice(-30), n] });
  useEffect(() => {
    // both pads in sight when the student opens them; a sketch that came along from the step before does not move the page
    if (!open || was.current || !panel.current) { was.current = open; return; }
    was.current = true; const r = panel.current.getBoundingClientRect(), over = Math.min(r.bottom - window.innerHeight + 10, r.top - 72); if (over > 0) window.scrollBy({ top: over, behavior: 'smooth' });
  }, [open]);
  const { text, warn } = lineFor(s, L, step, BASE);
  return (
    <div className={`tk tk-pair${open ? ' is-open' : answered ? ' is-over' : ''}`} data-mp-aid="" data-mp-keep="">
      <OpenBtn open={open} text={open ? BASE.close : TEXT.open} onClick={() => onMem({ open: !open, past })} />
      {open && (
        <div className="tk-panel" ref={panel}>
          <p className={`tk-line${warn ? ' is-note' : ''}`} aria-live="polite"><span><Glued text={text} /></span></p>
          <div className="tk-two" dir="ltr">{[0, 1].map((k) => <Pad key={k} one={s.tri[k]} L={L[k]} marks={s.marks} onLine={(pts) => put(draw(s, k, pts, step))} />)}</div>
          <div className="tk-tools">
            <Undo off={past.length < 2} onClick={() => onMem({ open, past: past.slice(0, -1).map((x) => ({ ...x, tri: x.tri.map((t) => ({ ...t, raw: null })) })) })} />
            <Clear off={blank(s)} onClick={() => put(START)} />
          </div>
        </div>
      )}
    </div>
  );
}
