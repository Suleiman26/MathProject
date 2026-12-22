'use client';
/* geoTap: "tap the right part of the figure" as a StepRun step (qtypes geometry plan v2, batch B1; prefix gk-gt-). It is
   FigStep (./steps.jsx: the card, one "בדיקה", the messages, "הצגת התשובה") over TapLayer (./TapLayer.jsx: 44px targets, the
   "איזה?" chooser, the keyboard). A type never uses TapLayer directly.
     geoTap({ label, ask, fig, h?, pad?, figLabel, targets: [{ id, name }], need = 1, right | check, msg, solved, … })
       targets   the parts that can be tapped, TapLayer ids: 's:AB' a side / segment, 'a:BAC' an angle, 'p:A' a point,
                 't:s:AB' a number, a region's id. name = what the chooser and a screen reader say ('AB', '∢ABC')
       h         'snug' (GeoFig: the lowest that draws it as big as 200). When parts lie close together, give a number: two
                 segments must be ≥ 10px apart where a finger lands (tapsClear, ./geotap-testkit.mjs)
       need      how many parts make an answer. 1: another tap moves the choice. 2+: a tap marks / unmarks, and one tap too
                 many lets go of the oldest
       right     'id' | ['id', 'id'] (need 1: either one; need 2+: this set, in any order) | [['a','b'], ['c','d']] (any one of these sets)
       check     instead of right: (ids) → true | false | { ok, msg } | { empty: true, note } (a yellow line, not counted)
       msg       text or (ids) → text: what the student marked IS (never where the right one is). Maths in [[ ]]
       answer    the ids "הצגת התשובה" marks (default: the first right set; with `check` it must be given: tapOk). They are marked,
                 never green: a ✓ is only for what the student found
       none      'אין כזה' → a button under the ask for "there is no such part"; its answer is ['none'] in right / check / msg
       hint      the quiet line before anything is marked · empty: the yellow line for "בדיקה" with nothing marked
       found     ids found before (they keep their ✓ and can still be tapped) · states: more states per part
       body      a node under the ask (data that belongs to the question) · draw(L): more SVG on the figure
       bring     true for a step that is not the first: it scrolls itself into view, the drawing on top
       onValue(ids, shown)  just before the step ends · solved: the line under a finished step (text or (ids) → text)
     geoTaps({ fig, h, pad, figLabel, targets, draw, rounds: [{ label, ask, right, msg, solved, … }] })
       several questions on ONE drawing that stays in its place: one card (and one stats name) per round, what was found
       keeps its ✓; the step ends once, after the last round.
   The message has a place of its own above "בדיקה" (FigStep slot), and the chooser opens over the card: nothing ever moves.
   The same wrong marking again = a yellow note, not a new try. A message should be at most two lines at 375 (about 60 letters). Moving the mark clears the message.
   Styles: src/styles/qt-geo-tap.css. Every state on one page: /dev/geotap. Tests of a type: ./geotap-testkit.mjs */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-geo-tap.css';
import { FigStep, SEEN } from './steps';
import TapLayer from './TapLayer';
import { Glued, bringUp } from '../../topics/statistics/more-ui';
import { NONE, rightSets, tapCheck, tapNext, keyOfTap, tapStates, foundBefore, ambigOf } from './geotap-core';

const HINT = 'לחצו על חלק בציור, ואחר כך על "בדיקה"';
const EMPTY = 'קודם לחצו על חלק בציור';
const AGAIN = () => `${SEEN}, נסו אפשרות אחרת`;     // short: the ✕ is back on the part, and its message was read a moment ago
const call = (f, ...a) => (typeof f === 'function' ? f(...a) : f);

export function GeoTapStep({
  label, ask, fig, h = 'snug', pad, paper, figLabel, targets, need = 1, right, check, msg, answer, none, hint = HINT, empty = EMPTY, found = [], states, body, draw, solved, live = true, bring, onValue, onEnd,
}) {
  const [done, setDone] = useState(null);
  const box = useRef(null);
  // bring: a later step of a long card: its drawing and its question come into view when it appears
  useEffect(() => {
    if (!bring) return undefined;
    const t = setTimeout(() => { const st = box.current && box.current.parentElement, card = st && st.nextElementSibling; if (card) bringUp(card, st); }, 320);
    return () => clearTimeout(t);
  }, [bring]);
  const names = (ids) => ids.map((id) => (targets.find((t) => t.id === id) || {}).name).filter(Boolean).map((n) => `[[${n}]]`).join(' וגם ');
  const stage = (s) => {
    const mine = s.value || [], st = tapStates(mine, { ok: s.ok, bad: s.bad, found, states });
    // over: the drawing stays as clear as it was (TapLayer would fade everything else)
    if (s.locked) for (const t of targets) if (!st[t.id] && !/^[pt]:/.test(t.id)) st[t.id] = 'plain';
    return (
      <div className="gk-gt" ref={box}>
        <TapLayer
          fig={fig} h={h} pad={pad} paper={paper} targets={targets} picked={mine.filter((x) => x !== NONE)} states={st} locked={s.locked} label={figLabel} ambig={ambigOf(need)}
          onPick={(id) => s.set(tapNext(mine, id, need))}
        >{draw}</TapLayer>
      </div>
    );
  };
  const render = (s) => (body || none ? (
    <>
      {body}
      {none && (
        <button
          type="button" disabled={s.locked} aria-pressed={(s.value || []).includes(NONE)} onClick={() => s.set((s.value || []).includes(NONE) ? [] : [NONE])}
          className={`gk-gt-none${(s.value || []).includes(NONE) ? (s.ok ? ' is-ok' : s.bad ? ' is-bad' : ' is-on') : ''}`}
        ><Glued text={none} /></button>
      )}
    </>
  ) : null);
  return (
    <FigStep
      label={label} ask={ask} init={[]} stage={live ? stage : null} render={render} keyOf={keyOfTap} once sameNote={AGAIN} clearNote="all"
      check={(ids) => tapCheck(ids, { need, right, check, msg, empty })}
      answer={answer || rightSets(right, need)[0]}
      slot={(s) => (s.value && s.value.length ? (s.value[0] === NONE ? `סימנתם: ${none}` : `סימנתם את ${names(s.value)}`) : hint)}
      solved={done && call(solved, done)}
      onValue={(ids, shown) => { setDone(ids); if (onValue) onValue(ids, shown); }}
      onEnd={onEnd}
    />
  );
}

export function GeoTapsStep({ rounds, onEnd, ...figure }) {
  const [ends, setEnds] = useState([]);             // [{ how, ids }]
  const wrap = useRef(null);
  // the next question came: the drawing and its card come into view together
  useEffect(() => {
    if (!ends.length || ends.length >= rounds.length) return undefined;
    const t = setTimeout(() => { const w = wrap.current; if (w) bringUp(w.querySelector(':scope > .gk-step:last-child'), w); }, 260);
    return () => clearTimeout(t);
  }, [ends.length, rounds.length]);
  const at = Math.min(ends.length, rounds.length - 1);
  function end(i, how, ids) {
    const e2 = [...ends]; e2[i] = { how, ids };
    setEnds(e2);
    if (i === rounds.length - 1) onEnd(e2.every((x) => x.how === 'done') ? 'done' : 'shown');
  }
  return <div className="gk-gt-rounds" ref={wrap}>{rounds.slice(0, at + 1).map((r, i) => <Round key={r.label} r={r} figure={figure} live={i === at} found={foundBefore(ends, i)} onEnd={(how, ids) => end(i, how, ids)} />)}</div>;
}
function Round({ r, figure, live, found, onEnd }) {
  const ids = useRef([]);
  return <GeoTapStep {...figure} {...r} live={live} found={live ? found : []} onValue={(v, shown) => { ids.current = v.filter((x) => x !== NONE); if (r.onValue) r.onValue(v, shown); }} onEnd={(how) => onEnd(how, ids.current)} />;
}

export const geoTap = (props) => ({ kind: 'own', Comp: GeoTapStep, props });
export const geoTaps = (props) => ({ kind: 'own', Comp: GeoTapsStep, props });
export default GeoTapStep;
