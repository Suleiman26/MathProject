'use client';
/* The shared number line step (qtypes numline plan 2026-12-21, plan-numline.md + fable-plan-numline.md). A StepRun "own" step on
   the geometry kit's FigStep (../geo/steps.jsx): the line above, the buttons and one "בדיקה" in the step card.
     lineStep({ label, ask, min, max, step = 1,
       ends: 1 | 2          the MOST the student may place (need = the exact number, only when the text itself says it)
       dots: 'pick' | 'full'      ○ / ● for each end (it starts undecided, grey) · plain full points
       parts: 'paint' | 'none'    buttons that colour a part · points only
       extra: ['none', 'all']     the buttons אין פתרון / כל מספר
       nudge, gap = 2       − / + for the chosen end (needed below 18px a step) · two ends stay this many steps apart
       above: [v, v]        points of a row above the line (given numbers); links: once right, thin lines from them, in order, to…
       to: [v, v]           … these new places
       color, live(value) → text      a maths line made of the student's OWN marks: only where the card itself has no signs
       truth                the right set (./line-core.js: ray, pair, points, join, BTN)
       say(w, value) → text           the message for a witness w (one number on which the drawing and the truth disagree)
       check(value) → { ok } | { msg, mark: { x, above? } }     instead of truth + say (points)
       done(value) → node, solved     the picture that takes the line's place when the step is over · the line under it })
   Hands: a tap on the axis = an end, later the nearest end moves there · a drag of a circle ONLY moves it, it never colours ·
   keys on a circle: arrows, Home / End, Space = empty / full, Delete, Enter = בדיקה. The page scrolls from anywhere but a circle.
   A check: not a full drawing = a yellow note, no row · wrong = one `fb err` + one ✕ on the axis at the number the message names,
   nowhere else; the first move takes the ✕ away, the message stays · the same drawing again is not a new try · 3 wrong = הצגת התשובה.
   Batch 2, all optional: given: [v, v] + parts: 'sign' = locked points, and + / − for every part (value.sg; needs check) · shut, x0, x1,
   lift, room, scene, pin: 'flag' (the drawing, ./MarkLine.jsx) · notes = the type's own yellow notes · hint = its own instruction line ·
   name = the name of the line for screen readers. Two rows: ./LanesStep.jsx. A picture above a choice: ./LineChoice.jsx. Drawing: ./MarkLine.jsx. Styles: src/styles/qt-line.css (qln-) */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-line.css';
import { FigStep } from '../geo/steps';
import { Glued } from '../../topics/statistics/more-ui';
import MarkLine, { PartIcon, sayNum } from './MarkLine';
import { startOf, flipSign, cfgOf, tapAt, moveEnd, addEnd, dropEnd, setDot, flipPart, pressBtn, witness, missing } from './line-core';

export const LINE_TEXT = {
  hint: { paint: 'לחיצה: עיגול · גרירה: הזזה · צביעה: בכפתורים', none: 'לחיצה: נקודה · גרירה: הזזה', sign: 'לחיצה על חלק: פלוס, ועוד לחיצה: מינוס' },
  none: 'אין פתרון', all: 'כל מספר', seen: 'כבר בדקתם את הסימון הזה', parts: { 2: ['משמאל', 'מימין'], 3: ['משמאל', 'באמצע', 'מימין'] },
};

/** → { ok } | { empty, note } | { msg, mark } */
export function grade(p, val) {
  const c = cfgOf(p), note = missing(val, c, p);
  if (note) return { empty: true, note };
  if (p.check) return p.check(val);
  const w = witness(val, p.truth, c);
  return w ? { msg: p.say(w, val), mark: { x: w.x } } : { ok: true };
}

const Ring = ({ full }) => <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="7.5" className={`qln-ico${full ? ' is-full' : ''}`} /></svg>;
const Cross = () => <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;

function SignParts({ value, set }) {
  const words = LINE_TEXT.parts[value.sg.length];
  return (
    <div className="qln-parts" dir="ltr" role="group" aria-label="הסימן של כל חלק">
      {value.sg.map((g, k) => (
        <button key={k} type="button" className={`qln-part is-sign${g ? ' is-on' : ''}`} aria-label={`${words[k]}: ${g ? (g > 0 ? 'פלוס' : 'מינוס') : 'עוד לא נבחר'}`} onClick={() => set(flipSign(value, k))}>
          <b aria-hidden="true">{g ? (g > 0 ? '+' : '−') : '?'}</b><span>{words[k]}</span>
        </button>
      ))}
    </div>
  );
}
function Controls({ p, c, value, set, sel, pick }) {
  if (c.parts === 'sign') return <div className="qln-ctl"><SignParts value={value} set={set} /></div>;
  const at = Math.min(sel, value.ends.length - 1), chosen = value.ends[at];
  const drop = (i) => { set(dropEnd(value, i)); pick(0); };
  const X = ({ i }) => <button type="button" className="qln-x" aria-label={`הסרת העיגול של ${sayNum(value.ends[i].v)}`} onClick={() => drop(i)}><Cross /></button>;
  return (
    <div className="qln-ctl">
      {p.live && <p className="qln-live">{p.live(value) ? <Glued text={p.live(value)} /> : <span className="qln-wait" aria-hidden="true">…</span>}</p>}
      {p.dots !== 'full' && value.ends.length > 0 && (
        <div className="qln-ends" dir="ltr">
          {value.ends.map((e, i) => (
            <div key={i} className={`qln-end${i === at ? ' is-sel' : ''}`} role="group" aria-label={`הקצה ${sayNum(e.v)}`}>
              <span className="qln-end-n">{sayNum(e.v)}</span>
              {[false, true].map((f) => (
                <button key={String(f)} type="button" className={`qln-dot${e.full === f ? ' is-on' : ''}`} aria-pressed={e.full === f} aria-label={f ? 'עיגול מלא' : 'עיגול ריק'} onClick={() => { pick(i); set(setDot(value, i, f)); }}><Ring full={f} /></button>
              ))}
              <X i={i} />
            </div>
          ))}
        </div>
      )}
      {p.nudge && chosen && (
        <div className="qln-nudge" dir="ltr">
          <button type="button" className="qln-b" aria-label="צעד אחד שמאלה" onClick={() => set(moveEnd(value, at, chosen.v - c.step, c))}>−</button>
          <span className="qln-end-n" aria-live="polite">{sayNum(chosen.v)}</span>
          <button type="button" className="qln-b" aria-label="צעד אחד ימינה" onClick={() => set(moveEnd(value, at, chosen.v + c.step, c))}>+</button>
          <X i={at} />
        </div>
      )}
      {c.parts === 'paint' && value.ends.length > 0 && (
        <div className="qln-parts" dir="ltr" role="group" aria-label="איזה חלק לצבוע">
          {value.on.map((on, k) => (
            <button key={k} type="button" className={`qln-part${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => set(flipPart(value, k))}>
              <PartIcon k={k} n={value.ends.length} /><span>{LINE_TEXT.parts[value.on.length][k]}</span>
            </button>
          ))}
        </div>
      )}
      {p.extra && (
        <div className="qln-parts">
          {p.extra.map((b) => <button key={b} type="button" className={`qln-part is-word${value.btn === b ? ' is-on' : ''}`} aria-pressed={value.btn === b} onClick={() => { set(pressBtn(value, b)); pick(0); }}>{LINE_TEXT[b]}</button>)}
        </div>
      )}
    </div>
  );
}

function LineStep(p) {
  const { label, ask, truth, answer = truth, done, solved, color = 'var(--a-600)', onEnd } = p;
  const c = cfgOf(p);
  const [sel, pick] = useState(0);
  /* "בדיקה" again on the drawing just marked wrong: mp-runtime would count the message that still stands as one more wrong try,
     so the click stops here (window, before its document listener) and only the ✕ comes back */
  const wrap = useRef(null), now = useRef(null);
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.gk-check'), s = now.current;
      if (!t || !s || s.locked || !s.tested || !wrap.current.contains(t) || JSON.stringify(s.tested) !== JSON.stringify(s.value)) return;
      e.stopPropagation(); e.preventDefault(); s.check();
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);
  const result = (s) => (s.bad ? grade(p, s.value).mark : null);
  return (
    <div className="qln" ref={wrap} style={{ '--qln-c': color }}>
      <FigStep
        label={label} ask={ask} solved={solved} init={startOf(p)} answer={answer} onEnd={onEnd}
        check={(v) => grade(p, v)} sameNote={(v) => `${LINE_TEXT.seen}. ${grade(p, v).msg}`}
        stage={(s) => { now.current = s; return s.locked && done ? done(s.value) : (
          <MarkLine
            c={c} value={s.value} sel={sel} mark={result(s)} locked={s.locked} above={p.above} links={s.locked ? p.to : null} hint={s.locked ? null : p.hint || LINE_TEXT.hint[c.parts]}
            room={p.room} scene={p.scene} pin={p.pin} label={p.name} onSign={(k) => s.set(flipSign(s.value, k))}
            onTap={(x) => { const r = tapAt(s.value, x, c); pick(r.i); s.set(r.val); }}
            onAdd={() => { const r = addEnd(s.value, c); pick(r.i); s.set(r.val); }}
            onMove={(i, x) => { const v = moveEnd(s.value, i, x, c); if (v !== s.value) s.set(v); }}
            onPick={pick} onDrop={(i) => { s.set(dropEnd(s.value, i)); pick(0); }} onCheck={s.check}
            onDot={(i) => c.dots === 'pick' && s.set(setDot(s.value, i, !s.value.ends[i].full))}
          />
        ); }}
        render={(s) => (s.locked ? null : <Controls p={p} c={c} value={s.value} set={s.set} sel={sel} pick={pick} />)}
      />
    </div>
  );
}
export const lineStep = (props) => ({ kind: 'own', Comp: LineStep, props });
export default LineStep;
