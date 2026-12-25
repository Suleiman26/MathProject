'use client';
/* MeanCalc: "כותבים חישוב" — a helper of the box of a mean (board #213, Sulaiman: let the student do the calculation, and not only write
   the last number). The quiet button on the title's line opens it in the same step card. The student writes (2 + 2 + 7 + 9) : 4, or first
   the sum and then the division; the result goes into the exercise's own box, and the student checks it there. Typing the number directly
   stays possible. The sister of "מוסיפים משוואה" (src/components/eqbox/PythSteps.jsx): its look (pys-), its rule (data-mp-aid: its mistakes
   get their message but are never counted).
   USAGE (NumStep / StepRun num step): tool: (box) => <MeanCalc spec={spec} {...box} />     spec: ./mean-calc.js */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/pyth-steps.css';
import '@/styles/mean-calc.css';
import { M } from '../new/rich';
import { Glued, bringUp, keepAboveKeypad, kpOpen, fine, now, AGAIN_MS } from './more-ui';
import { TEXT, ask1, ask2, checkCalc, checkDivision } from './mean-calc';

export default function MeanCalc({ spec, fill }) {
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState('calc');      // calc → (div) → done
  const [src, setSrc] = useState('');
  const [lines, setLines] = useState([]);
  const [msg, setMsg] = useState(null);            // { err, text, seq }
  const seq = useRef(0), root = useRef(null), work = useRef(null), last = useRef({ at: -1e9, v: '' });

  useEffect(() => {
    if (!open || stage === 'done') return undefined;
    const t = setTimeout(() => {
      const el = root.current && root.current.querySelector('.pys-in');
      if (el) { try { el.focus({ preventScroll: true }); } catch (e) {} }
      if (kpOpen()) keepAboveKeypad([work.current], null); else bringUp(work.current, null);
    }, 90);
    return () => clearTimeout(t);
  }, [open, stage]);
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => { if (kpOpen()) keepAboveKeypad([work.current], null); else bringUp(work.current, null); }, 160);
    return () => clearTimeout(t);
  }, [msg]);

  function check() {
    const g = last.current, same = now() - g.at < AGAIN_MS && g.v === src;   // a double tap is one try
    last.current = { at: now(), v: src };
    if (same) return;
    const r = stage === 'calc' ? checkCalc(spec, src) : checkDivision(spec, src);
    if (r.note || r.msg) { seq.current += 1; setMsg({ err: !!r.msg, text: r.note || r.msg, seq: seq.current }); return; }
    setMsg(null); setSrc('');
    if (r.sum) { setLines([r.sum]); setStage('div'); return; }
    setLines((l) => [...l, ...r.lines]); setStage('done'); fill(r.value);
    setTimeout(() => {
      const card = root.current && root.current.closest('.step-card'), go = card && card.querySelector('.stn-check');
      bringUp(card, null);
      if (go && fine()) { try { go.focus({ preventScroll: true }); } catch (e) {} }
    }, 120);
  }

  return (
    <div className={`pys mcl${open ? ' is-open' : ''}`} ref={root} data-mp-aid="" data-mp-keep="">
      <button type="button" className="pys-open" aria-expanded={open} aria-label={open ? 'סוגרים את החישוב' : TEXT.open} onClick={() => { setOpen(!open); setMsg(null); }}>
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={open ? 'M6 6l12 12M18 6 6 18' : 'M12 5v14M5 12h14'} /></svg>
        <span className="pys-long">{open ? TEXT.close : TEXT.open}</span><span className="pys-short">{open ? TEXT.close : TEXT.short}</span>
      </button>
      {open && (
        <div className="pys-panel">
          {lines.length > 0 && (
            <ol className="pys-lines">
              {lines.map((s, i) => <li key={s} className={stage === 'done' && i === lines.length - 1 ? 'is-end' : ''}><span className="pys-eq" dir="ltr"><M s={s} /></span></li>)}
            </ol>
          )}
          <div className="pys-work" ref={work}>
            {stage !== 'done' && (
              <>
                <p className="pys-ask"><Glued text={stage === 'calc' ? ask1(spec) : ask2(spec)} /></p>
                <div className="pys-row" data-kp-scope="">
                  <input type="text" dir="ltr" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} className="pys-in" value={src} maxLength={90}
                    data-kp-mode="math" data-kp-extras="× :" aria-label="החישוב" onChange={(e) => { setSrc(e.target.value); setMsg(null); }}
                    onKeyDown={(e) => { if (e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat) check(); }} />
                  <button type="button" className="btn bp pys-ok" data-kp-ok="" onClick={check}>{TEXT.ok}</button>
                </div>
              </>
            )}
            {msg && <div key={msg.seq} className={msg.err ? 'fb err pys-fb' : 'feedback-warn pys-warn'}><Glued text={msg.text} /></div>}
            {stage === 'done' && <p className="pys-ask is-end">{spec.done || `${spec.what} כבר כתוב למטה. לחצו על בדיקה`}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
