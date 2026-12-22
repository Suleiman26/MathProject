'use client';
/* The shared slider step (qtypes slider plan 2026-12-21, plan-slider-tool.md + fable-plan-slider.md). Two modes only; a slider
   never shows the thing we ask for:
     SET   slideStep({ label, ask, sliders, line, stage, check, answer, solved, free }): the slider IS the answer. A StepRun
           "own" step on the geometry kit's FigStep (../geo/steps.jsx) and Slider (../geo/Slider.jsx).
             sliders  1 or 2 (./slide-core.js); the start value is never right
             line(v, over)  the live line above the slider with the student's own number in it: { a, hot, b? } = maths, hot in colour;
                      or a Hebrew text with [[maths]]; null = no line
             stage({ v, tested, over })  the picture, under the question and above the step card: its live mark follows v;
                      tested = the last value checked and found wrong (its drawing stays, grey, with its own number, until the
                      next check); over = the step is over.
                      While over is false it must not use the answer (./slide-testkit.mjs checks it), and it moves with v
             check(v) { ok: true } | { msg }: msg is TRUE for that v and says what v gives, never the right value; with two
                      sliders { msg, only: key } puts the ✕ on the one the message is about
             solved   the line under the finished step
             free     true once the whole exercise is over: the slider opens again, now right under the picture, which follows it.
                      It must leave the step card: any text that changes inside a finished card is a stats row (mp-runtime)
     LOOK  <SlideHead sliders value onChange line?>children</SlideHead> in StepRun's head: a slider that only shows facts, free
           from the start, no "בדיקה", no stats rows. The question lies past its end. useWalk() keeps the place per exercise
           (and how far the student went), so <Trail> can be drawn in the head and again beside the boxes.
   A check: "בדיקה" before any move = a yellow note · wrong = ONE new `fb err` (one stats row) and ✕ on the value; the first
   move takes only the ✕ away · a value already marked wrong is not a new try (the site itself counts a second press on
   "בדיקה" while the message still stands, in every topic) · after 3 wrong "הצגת התשובה" · right = done.
   Pictures: ./SlideGraph.jsx, ./SizedRects.jsx, ./ValueBars.jsx. Styles: src/styles/qt-slide.css (prefix qsl-). */
import React, { useState } from 'react';
import '@/styles/qt-slide.css';
import Slider from '../geo/Slider';
import { FigStep } from '../geo/steps';
import { Glued } from '../../topics/statistics/more-ui';
import { M } from '../../topics/new/rich';
import { controlOf, ticksOf, crossesZero, startOf, part, withPart, further, show, NOT_MOVED, SEEN } from './slide-core';

function Line({ line }) {
  if (!line) return null;
  if (typeof line === 'string') return <p className="qsl-line"><Glued text={line} /></p>;
  return <p className="qsl-line is-math" dir="ltr"><M s={line.a} />{line.a && ' '}<b className="qsl-hot"><M s={line.hot} /></b>{line.b && <> <M s={line.b} /></>}</p>;
}

/** one or two sliders over the same value; mark: 'ok' | 'bad' | 'locked' | undefined; only = the ✕ stands on this one alone */
function Sliders({ sliders, v, onChange, onCheck, mark, only }) {
  return sliders.map((s, i) => {
    const c = controlOf(s), fmt = s.fmt || show, x = part(sliders, v, i);
    return (
      <Slider
        key={s.key || i} label={s.label} unit={s.unit} value={c.to(x)} min={c.min} max={c.max} step={c.step} fmt={(k) => fmt(c.from(k))}
        ticks={ticksOf(s)} zero={crossesZero(s) ? c.to(0) : undefined} hold onCheck={onCheck}
        locked={mark === 'locked' || s.lock} look={mark === 'ok' ? 'ok' : undefined} result={mark === 'bad' && (!only || only === s.key) ? 'bad' : undefined}
        onChange={(k) => onChange(withPart(sliders, v, i, c.from(k)))}
      />
    );
  });
}

function SlideStep({ label, ask, sliders, line, stage, check, answer, solved, free, onEnd }) {
  const [look, setLook] = useState(null);          // the free value once the exercise is over
  const see = (s) => ({ v: free && look !== null ? look : s.value.v, tested: s.tested ? s.tested.v : null, over: s.locked });
  const open = (s) => !!free && s.locked;
  const body = (s) => {
    const { v, over } = see(s), fr = open(s);
    return (
      <div className={`qsl${over ? ' is-over' : ''}${fr ? ' is-free' : ''}`}>
        {line && <Line line={line(v, over)} />}
        <Sliders
          sliders={sliders} v={v} onCheck={over ? undefined : s.check}
          mark={fr ? undefined : s.ok ? 'ok' : over ? 'locked' : s.bad ? 'bad' : undefined} only={s.bad ? check(v).only : undefined}
          onChange={(x) => (over ? setLook(x) : s.set({ v: x, moved: true }))}
        />
      </div>
    );
  };
  const above = (s) => <>{stage && ask && <p className="qsl-ask"><Glued text={ask} /></p>}{stage && stage(see(s))}{open(s) && body(s)}</>;
  return (
    <FigStep
      label={label} ask={stage ? undefined : ask} solved={solved} onEnd={onEnd}
      init={{ v: startOf(sliders), moved: false }} answer={{ v: answer, moved: true }}
      check={(x) => (x.moved ? check(x.v) : { empty: true, note: NOT_MOVED })}
      sameNote={(x) => `${SEEN}: ${check(x.v).msg}`}
      stage={stage || free ? above : undefined}
      render={(s) => (open(s) ? null : body(s))}
    />
  );
}
export const slideStep = (props) => ({ kind: 'own', Comp: SlideStep, props });
export default SlideStep;

/* ── LOOK ── */
/** the slider's place, kept by exercise: of(key, start) → { v, far }; go(key, stops, start, v) */
export function useWalk() {
  const [w, setW] = useState({ key: null });
  const of = (key, start) => (w.key === key ? w : { key, v: start, far: start });
  return { of, go: (key, stops, start, v) => setW({ key, v, far: further(stops, start, of(key, start).far, v) }) };
}
export function SlideHead({ sliders, value, onChange, line, children }) {
  return (
    <div className="qsl qsl-head">
      {children}
      {line && <Line line={line} />}
      <Sliders sliders={sliders} v={value} onChange={onChange} />
    </div>
  );
}
/** cols: [{ x, y } (a filled place) | { x } (not reached yet) | { x, y?, axis: true } (x = 0, "?" while y is missing) | { gap: true }], left to right;
    here = the x the slider stands on. names = the words of the two rows (default x, y); a column's x may also be a text ("?"). again = the copy beside the number boxes, only while the keypad is open */
const isWord = (n) => /[א-ת]/.test(n);
export function Trail({ cols, here, label, again, names = ['x', 'y'] }) {
  const t = (
    <table className={`qsl-trail${names.some(isWord) ? ' has-words' : ''}`} dir="ltr" aria-label={label}>
      <tbody>
        {['x', 'y'].map((r, k) => (
          <tr key={r}>
            <th scope="row">{isWord(names[k]) ? <span dir="rtl">{names[k]}</span> : <M s={names[k]} />}</th>
            {cols.map((c, i) => (c.gap ? <td key={i} className="is-gap" aria-hidden="true">{r === 'x' ? '⋯' : ''}</td> : (
              <td key={i} className={`${c.axis ? 'is-axis' : ''}${c.x === here ? ' is-here' : ''}${r === 'y' && c.y === undefined ? ' is-empty' : ''}`}>
                {r === 'x' ? (typeof c.x === 'string' ? c.x : show(c.x)) : c.y === undefined ? (c.axis ? '?' : ' ') : <b key={c.y}>{show(c.y)}</b>}
              </td>
            )))}
          </tr>
        ))}
      </tbody>
    </table>
  );
  return again ? <div className="qsl-again">{t}</div> : t;
}
