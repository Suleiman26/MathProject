'use client';
/* Proofs v3: a lesson's short explanation — 1 to 3 calm cards, one at a time, "הבא" under the thumb.
   Card: { title, text, fig?, marks?:[claims] } (text: Hebrew with maths islands, **bold**, line breaks with \n).
   Used by a question-only lesson (kind:'pick') and, optionally, before the example of a proof lesson (`intro`). */
import React, { useState } from 'react';
import Figure, { marksOfClaims } from './Figure.jsx';
import { valuesOfCalc } from './model/calc.js';
import { MathText, IcNext } from './ui.jsx';

export default function Intro({ cards, onDone, doneLabel = 'לשאלות', onSkip = null }) {
  const [i, setI] = useState(0);
  const c = cards[i], last = i === cards.length - 1;
  const top = () => { try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch { /* old */ } };
  return (
    <div className="pv3-intro">
      {onSkip && i === 0 && <button type="button" className="pv3-skip" onClick={onSkip}>כבר מכיר? ישר לתרגול</button>}
      {cards.length > 1 && <p className="pv3-pill-label">הסבר {i + 1} מתוך {cards.length}</p>}
      <section key={i} className="pv3-icard">
        <h2 className="pv3-icard-t"><MathText s={c.title} /></h2>
        {String(c.text).split('\n').map((line, k) => <p key={k} className="pv3-icard-p"><MathText s={line} /></p>)}
      </section>
      {c.fig && <div className="pv3-stage"><Figure fig={c.fig} marks={marksOfClaims(c.fig, c.marks || [])} values={valuesOfCalc({ marks: c.marks || [] }, c.fig)} label={c.title} /></div>}
      <div className="pv3-thumb">
        <div className="pv3-foot">
          {i > 0 && <button type="button" className="pv3-hint" onClick={() => { setI(i - 1); top(); }}><span>הקודם</span></button>}
          <button type="button" className="pv3-main" onClick={() => { if (last) onDone(); else { setI(i + 1); top(); } }}><span>{last ? doneLabel : 'הבא'}</span><IcNext /></button>
        </div>
      </div>
    </div>
  );
}
