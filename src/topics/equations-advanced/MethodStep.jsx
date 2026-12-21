'use client';
/* A step "which way?" for StepRun (own step; qtypes ea-6-5-b, made for batch 7 ea-4-2-d too): every way that works is
   accepted. verdict(key) → { best: why } | { also: note } | { no: message }:
     best  the button turns green, the step card turns .done (one ok row), `why` below; onEnd('done')
     also  it works but is longer: a yellow note (feedback-warn, never counted), that button goes grey, tap another one
     no    it does not work: the button turns red + ONE fb err (one bad row), the best way(s) outlined; onEnd('shown')
   Looks and guards of ChoiceStep (../statistics/more-run.jsx, qt-st-run.css): a tapped button is disabled at once, so a
   double tap is one answer. Props: label, ask, ways [{ key, text }] (text may hold [[math]]), verdict, onEnd. */
import React, { useEffect, useRef, useState } from 'react';
import { Glued, bringUp } from '../statistics/more-ui';

export default function MethodStep({ label, ask, ways, verdict, onEnd }) {
  const [tried, setTried] = useState([]);   // the longer ways already tapped
  const [end, setEnd] = useState(null);     // { key, best?, no? }
  const note = useRef(null);
  const last = tried[tried.length - 1];
  useEffect(() => { if (!last) return undefined; const t = setTimeout(() => bringUp(note.current), 160); return () => clearTimeout(t); }, [last]);
  function tap(key) {
    if (end || tried.includes(key)) return;
    const v = verdict(key);
    if (v.also) { setTried((s) => [...s, key]); return; }
    setEnd({ key, ...v });
    onEnd(v.best ? 'done' : 'shown');
  }
  const cls = (k) => {
    if (end && end.key === k) return end.best ? ' correct' : ' wrong';
    if (end && end.no && verdict(k).best) return ' srn-reveal';
    return end || tried.includes(k) ? ' srn-off' : '';
  };
  return (
    <div className={`step-card srn-step${end && end.best ? ' done' : ''}`}>
      <div className="step-label srn-label">{label}</div>
      <p className="srn-ask"><Glued text={ask} /></p>
      <div className="srn-opts is-many" role="group" aria-label={label}>
        {ways.map((w) => (
          <button key={w.key} type="button" className={`choice-btn srn-opt${cls(w.key)}`} disabled={!!end || tried.includes(w.key)} onClick={() => tap(w.key)}><Glued text={w.text} /></button>
        ))}
      </div>
      {!end && last && <div key={last} ref={note} className="feedback-warn stn-warn"><Glued text={verdict(last).also} /></div>}
      {end && end.no && <div className="fb err srn-fb"><Glued text={end.no} /></div>}
      {end && end.best && <p className="srn-why"><Glued text={end.best} /></p>}
    </div>
  );
}
