'use client';
/* PickLines: mark lines in a drawing (qtypes cir-1-1-e, cir-5-1-e; circle topic only). A StepRun "own" step on FigFrame (./circ-fig.jsx).
     pickLines({ label, ask, name, fig, right, wrong(id), missing, solved })
       fig = { h, lines (./pick-core.js), under, over, path? }   under / over = what is drawn below / above the lines, not tappable;
             path = one closed line that takes the place of the right ones when the step is over (it draws itself once)
       right [ids] · wrong(id) → the message about one wrongly marked line · missing = the message when only lines are missing
   Tap a line, its round number, or its button under the picture (44px): marked / not marked. A tap that is not clearly on one line
   marks nothing; the buttons of the lines it could be light up and the hint says so. One "בדיקה" for the whole set.
   Colours: his own (CircleSVG): blue circle, orange = marked (his arc highlight). ✕ + red only on the line the message is about. */
import React, { useState } from 'react';
import { svgPoint } from '@/components/geo/Handle';
import { FigFrame } from './circ-fig';
import { pickAt, lineD, toggle, gradePick, PICK_TEXT, TAG } from './pick-core';

function Picture({ fig, name, s, mark, right }) {
  const [near, setNear] = useState(null);           // { ids, n }: the last tap was not clear
  const [over, setOver] = useState(null);           // the line under the mouse
  const set = s.value, done = s.locked;
  const go = (id) => { setNear(null); s.set(toggle(set, id)); };
  const at = (e) => { const q = svgPoint(e.currentTarget, e.clientX, e.clientY); return q ? pickAt(fig.lines, q) : {}; };
  const tap = (e) => {
    const m = at(e);
    if (m.id !== undefined) go(m.id);
    else setNear((x) => (m.near ? { ids: m.near, n: (x ? x.n : 0) + 1 } : null));
  };
  const cls = (id) => (done ? (right.includes(id) ? (s.shown ? ' is-told' : ' is-right') : ' is-off')
    : `${set.includes(id) ? ' is-on' : ''}${mark === id ? ' is-x' : ''}${over === id ? ' is-over' : ''}`);
  return (
    <div className={`qcl-box${done ? ' is-locked' : ''}`} data-mp-keep="">
      <svg className="qcl-svg" viewBox={`0 0 288 ${fig.h}`} direction="ltr" role="img" aria-label={name}>
        {fig.under}
        {fig.lines.filter((l) => set.includes(l.id) && !done).map((l) => <path key={`h${l.id}`} className={`qcl-halo${cls(l.id)}`} d={lineD(l)} />)}
        {fig.lines.map((l) => <path key={l.id} className={`qcl-ln${cls(l.id)}${done && fig.path && right.includes(l.id) ? ' is-under' : ''}`} d={lineD(l)} />)}
        {done && fig.path && <path className={`qcl-way ${s.shown ? 'is-told' : 'is-right'}`} pathLength="1" d={fig.path} />}
        {fig.over}
        {fig.lines.map((l) => (
          <g key={`t${l.id}`} className={`qcl-tag${cls(l.id)}`} transform={`translate(${l.tag[0].toFixed(1)} ${l.tag[1].toFixed(1)})`}><circle r={TAG} /><text y="4.6" stroke="none">{l.id}</text></g>
        ))}
        {!done && (
          <rect className="qcl-catch" x="0" y="0" width="288" height={fig.h} onClick={tap}
            onPointerMove={(e) => { if (e.pointerType === 'mouse') { const m = at(e); setOver(m.id === undefined ? null : m.id); } }} onPointerLeave={() => setOver(null)} />
        )}
      </svg>
      {!done && (
        <>
          <p className={`qcl-hint${near ? ' is-near' : ''}`} aria-live="polite">{near ? PICK_TEXT.near : PICK_TEXT.hint}</p>
          <div className="qcl-chips" dir="ltr" role="group" aria-label="הקווים לפי מספר">
            {fig.lines.map((l) => l.id).sort((a, b) => a - b).map((id) => (
              <button key={id} type="button" className={`qcl-chip${set.includes(id) ? ' is-on' : ''}${mark === id ? ' is-x' : ''}${near && near.ids.includes(id) ? ` is-near${near.n % 2 ? '' : ' is-again'}` : ''}`}
                aria-pressed={set.includes(id)} aria-label={`קו ${id}`} onClick={() => go(id)}
                onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOver(id); }} onPointerLeave={() => setOver(null)}
              ><span>{id}</span>{mark === id && <i aria-hidden="true">✕</i>}</button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function PickLines({ label, ask, name, fig, right, wrong, missing, solved, onEnd }) {
  const grade = (set) => gradePick(set, { right, wrong, missing });
  return (
    <FigFrame
      label={label} ask={ask} init={[]} answer={right} solved={solved} onEnd={onEnd}
      check={grade} sameNote={(set) => `${PICK_TEXT.seen}. ${grade(set).msg}`}
      stage={(s) => <Picture fig={fig} name={name} s={s} right={right} mark={s.bad ? grade(s.value).mark : null} />}
    />
  );
}
export const pickLines = (props) => ({ kind: 'own', Comp: PickLines, props });
export default PickLines;
