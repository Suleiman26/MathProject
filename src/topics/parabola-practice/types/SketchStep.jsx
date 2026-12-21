'use client';
/* A StepRun 'own' step (src/topics/statistics/more-run.jsx): one question, four sketches in a 2×2 grid, one tap answers it
   (qtypes pp-6-1-a). Same behaviour and classes as ChoiceStep there (.choice-btn correct / wrong, the right one outlined
   after a miss, one new "fb err"), but the options are drawings; each button's words are its aria-label.
   Props: { label, ask, opts: [{ key, up, sx, sy, name }], right, why, wrong(said), clean, onEnd } (clean: every step before it
   was right, so this last card may turn "done"). onEnd({ said, ok }) once. */
import React, { useState } from 'react';
import { Glued } from './pp-ui';
import Sketch from './Sketch';

export default function SketchStep({ label, ask, opts, right, why, wrong, clean, onEnd }) {
  const [res, setRes] = useState(null);
  const tap = (key) => {
    if (res) return;
    const x = { said: key, ok: key === right };
    setRes(x);
    onEnd(x);
  };
  const cls = (k) => {
    if (!res) return '';
    if (res.said === k) return res.ok ? ' correct' : ' wrong';
    return !res.ok && k === right ? ' srn-reveal' : ' srn-off';
  };
  return (
    <div className={`step-card srn-step${res && res.ok && clean ? ' done' : ''}`}>
      <div className="step-label srn-label">{label}</div>
      <p className="srn-ask"><Glued text={ask} /></p>
      <div className="srn-opts pp5-sks" role="group" aria-label={label}>
        {opts.map((o) => (
          <button key={o.key} type="button" className={`choice-btn srn-opt pp5-skb${cls(o.key)}`} aria-label={o.name} disabled={!!res} onClick={() => tap(o.key)}>
            <Sketch up={o.up} sx={o.sx} sy={o.sy} />
          </button>
        ))}
      </div>
      {res && !res.ok && <div className="fb err srn-fb"><Glued text={wrong(res.said)} /></div>}
      {res && res.ok && <p className="srn-why"><Glued text={why} /></p>}
    </div>
  );
}
