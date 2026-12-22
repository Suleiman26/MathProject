'use client';
/* Two rows on one axis (qtypes numline batch 2: ineq-3-1-e): the student builds BOTH ranges, one end + its circle + one side in each
   row (his chapter 3: row 1 blue, row 2 orange), so that their common part is the one asked for. A StepRun "own" step on FigStep.
     lanesStep({ label, ask, min, max, truth, answer: [value, value], say(w, rows) → text, solved, init?: rows, keep?: ref })
   The value is two plain one-end values of ./line-core.js; their common part = join(row 1, row 2, 'and'), so either row may hold
   either range. The common part is drawn on the axis only after a check (live it would do the work): grey under a wrong try, green
   when right. A wrong check: one `fb err` + one ✕ on the axis at the number it names. keep.current = the rows at the end of the step
   (the next step starts from them). Hands and keys: as ./LineStep.jsx, for each row. */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-line.css';
import { FigStep } from '../geo/steps';
import { useDrag, svgPoint } from '../geo/Handle';
import { Axis, Parts, Ring, Cross8, PartIcon, ROW_COLORS, scaleOf, sayNum } from './MarkLine';
import { blank, cfgOf, tapAt, moveEnd, dropEnd, setDot, join } from './line-core';
import { LANES_TEXT, setSide, gradeLanes } from './lanes-core';

const W = 288, X0 = 46, X1 = 266, Y = [32, 76], AX = 104, H = 132;

function TwoLines({ c, rows, sel, locked, common, mark, ok, set, pick, onCheck }) {
  const s = scaleOf(c, X0, X1), g = useRef(null), grab = useRef(null);
  const put = (i, v) => { if (v !== rows[i]) set(rows.map((q, k) => (k === i ? v : q))); };
  useDrag(g, {
    enabled: !locked,
    onStart: (q) => {
      if (!q) return;
      const d = rows.map((v, i) => (v.ends.length ? Math.hypot(q[0] - s.toX(v.ends[0].v), q[1] - Y[i]) : 1e9)), i = d[0] <= d[1] ? 0 : 1;
      if (d[i] < 1e9) { grab.current = { i, dx: q[0] - s.toX(rows[i].ends[0].v) }; pick(i); }
    },
    onMove: (q) => { const a = grab.current; if (a && rows[a.i].ends.length) put(a.i, moveEnd(rows[a.i], 0, s.fromX(q[0] - a.dx), c)); },
    onEnd: () => { grab.current = null; },
  });
  const tap = (i, e) => { const q = svgPoint(e.currentTarget, e.clientX, e.clientY); if (q && !locked) { pick(i); put(i, tapAt(rows[i], s.fromX(q[0]), c).val); } };
  const keys = (e, i) => {
    const v = rows[i].ends[0].v, go = { ArrowRight: v + 1, ArrowUp: v + 1, ArrowLeft: v - 1, ArrowDown: v - 1, Home: c.lo, End: c.hi }[e.key];
    if (go !== undefined) { e.preventDefault(); put(i, moveEnd(rows[i], 0, go, c)); }
    if (e.key === ' ') { e.preventDefault(); if (!e.repeat) put(i, setDot(rows[i], 0, !rows[i].ends[0].full)); }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); put(i, dropEnd(rows[i], 0)); }
    if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) onCheck(); }
  };
  return (
    <div className={`qln-box${locked ? ' is-locked' : ''}`}>
      <svg className="qln-svg" viewBox={`0 0 ${W} ${H}`} direction="ltr" role="group" aria-label="שתי שורות על ציר המספרים">
        {rows.map((v, i) => (
          <g key={i} className="qln-catch" role={!locked && !v.ends.length ? 'button' : undefined} tabIndex={!locked && !v.ends.length ? 0 : -1} aria-label={v.ends.length ? undefined : `הוספת עיגול בשורה ${i + 1}`}
            onClick={(e) => tap(i, e)} onKeyDown={(e) => { if (!v.ends.length && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (!e.repeat && !locked) { pick(i); put(i, tapAt(v, 0, c).val); } } }}>
            <rect x="0" y={i ? 54 : 6} width={W} height={i ? 44 : 46} />
          </g>
        ))}
        <g className="qln-draw">
          <Axis c={c} s={s} y={AX} hot={[...new Set(rows.flatMap((v) => v.ends.map((e) => e.v)))]} x0={X0} x1={X1} />
          {rows.map((v, i) => (
            <g key={i} style={{ '--qln-c': ROW_COLORS[i] }}>
              <line className="qln-lane-ax" x1={X0 - 16} y1={Y[i]} x2={X1 + 16} y2={Y[i]} />
              {v.ends.map((e) => <line key={e.v} className="qln-guide" x1={s.toX(e.v)} y1={Y[i] + 9} x2={s.toX(e.v)} y2={AX} />)}
              <text className="qln-rowname" x="13" y={Y[i] + 5}>{i + 1}</text>
              <Parts value={v} s={s} y={Y[i]} x0={X0} x1={X1} />
              {v.ends.map((e) => (
                <g key="end">
                  {!locked && sel === i && <circle className="qln-halo" cx={s.toX(e.v)} cy={Y[i]} r="15" />}
                  <Ring x={s.toX(e.v)} y={Y[i]} full={e.full} />
                  <text className="qln-tag" x={s.toX(e.v)} y={Y[i] - 16}>{sayNum(e.v)}</text>
                </g>
              ))}
            </g>
          ))}
          {common && (
            <g className="qln-common" style={{ '--qln-c': ok ? 'var(--ok-600)' : '#64748b' }}>
              <Parts value={common} s={s} y={AX} x0={X0} x1={X1} />
              {common.ends.map((e) => <Ring key={e.v} x={s.toX(e.v)} y={AX} full={e.full} r={7.5} />)}
            </g>
          )}
          {mark && <Cross8 x={s.toX(mark.x)} y={AX} />}
        </g>
        <g ref={g} className="qln-hits">
          {!locked && rows.map((v, i) => v.ends.map((e) => (
            <circle key={i} className="qln-hit" cx={s.toX(e.v)} cy={Y[i]} r="22" role="slider" tabIndex={0} aria-label={`הקצה בשורה ${i + 1}`} aria-valuemin={c.lo} aria-valuemax={c.hi} aria-valuenow={e.v}
              aria-valuetext={`${sayNum(e.v)}, ${e.full === null ? 'העיגול עוד לא נבחר' : e.full ? 'עיגול מלא' : 'עיגול ריק'}`} onKeyDown={(k) => keys(k, i)} onFocus={() => pick(i)} />
          )))}
        </g>
      </svg>
      {!locked && <p className="qln-hint">{LANES_TEXT.hint}</p>}
    </div>
  );
}

const Dot = ({ f }) => <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="7.5" className={`qln-ico${f ? ' is-full' : ''}`} /></svg>;
function Rows({ rows, set, pick }) {
  const put = (i, v) => { pick(i); set(rows.map((q, k) => (k === i ? v : q))); };
  return (
    <div className="qln-ctl">
      {rows.map((v, i) => (
        <div key={i} className="qln-lane" dir="ltr" role="group" aria-label={`שורה ${i + 1}`} style={{ '--qln-c': ROW_COLORS[i] }}>
          <b className="qln-lane-n">{i + 1}</b>
          {!v.ends.length ? <span className="qln-lane-tap" dir="rtl">{LANES_TEXT.tap(i)}</span> : (
            <>
              {[false, true].map((f) => <button key={String(f)} type="button" className={`qln-dot${v.ends[0].full === f ? ' is-on' : ''}`} aria-pressed={v.ends[0].full === f} aria-label={f ? 'עיגול מלא' : 'עיגול ריק'} onClick={() => put(i, setDot(v, 0, f))}><Dot f={f} /></button>)}
              {[0, 1].map((k) => <button key={k} type="button" className={`qln-part${v.on[k] ? ' is-on' : ''}`} aria-pressed={v.on[k]} onClick={() => put(i, setSide(v, k))}><PartIcon k={k} n={1} /><span>{LANES_TEXT.sides[k]}</span></button>)}
            </>
          )}
        </div>
      ))}
    </div>
  );
}

function LanesStep(p) {
  const { label, ask, answer, solved, keep, onEnd } = p;
  const c = cfgOf({ min: p.min, max: p.max, ends: 1 });
  const [sel, pick] = useState(0);
  const wrap = useRef(null), now = useRef(null);
  /* "בדיקה" again on the drawing just marked wrong is not a new try in the stats (as in LineStep) */
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.gk-check'), s = now.current;
      if (!t || !s || s.locked || !s.tested || !wrap.current.contains(t) || JSON.stringify(s.tested) !== JSON.stringify(s.value)) return;
      e.stopPropagation(); e.preventDefault(); s.check();
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);
  return (
    <div className="qln" ref={wrap}>
      <FigStep
        label={label} ask={ask} solved={solved} init={p.init || [blank(), blank()]} answer={answer}
        onEnd={(x) => { if (keep) keep.current = x === 'shown' ? answer : now.current.value; onEnd(x); }}
        check={(v) => gradeLanes(p, v)} sameNote={(v) => `${LANES_TEXT.seen}. ${gradeLanes(p, v).msg}`}
        stage={(s) => { now.current = s; const seen = s.locked || s.bad; return (
          <TwoLines c={c} rows={s.value} sel={sel} pick={pick} set={s.set} locked={s.locked} onCheck={s.check} ok={s.locked} common={seen ? join(s.value[0], s.value[1], 'and') : null} mark={s.bad ? gradeLanes(p, s.value).mark : null} />
        ); }}
        render={(s) => (s.locked ? null : <Rows rows={s.value} set={s.set} pick={pick} />)}
      />
    </div>
  );
}
export const lanesStep = (props) => ({ kind: 'own', Comp: LanesStep, props });
export default LanesStep;
