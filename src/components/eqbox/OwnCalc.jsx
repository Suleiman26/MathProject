'use client';
/* OwnCalc: "מוסיפים חישוב" — the student writes the calculation itself (180 − 106), in one line or a part at a time; every right line stays,
   and the result goes into the exercise's own box, which the student then checks. The sister of ./SolveInSteps.jsx ("מוסיפים משוואה"): the same
   look (sis-), the same rule (data-mp-aid: its mistakes get their message and are never counted). Typing the answer directly stays possible.
   Props: check(src) → { note } | { msg } | { mid: line, text } | { line, value } (checkCalc of ./own-eq.js) · ask · doneText · onDone(value, line)
   keep = a ref of what should stay in sight above it (the drawing); a message comes first */
import React, { useEffect, useId, useRef, useState } from 'react';
import '@/styles/solve-in-steps.css';
import '@/styles/own-calc.css';
import { M } from '../../topics/new/rich';
import { Glued, bringUp, keepAboveKeypad, kpOpen, now, AGAIN_MS } from '../../topics/statistics/more-ui';

export default function OwnCalc({ check, ask, openText = 'מוסיפים חישוב', doneText, keep, onDone }) {
  const [open, setOpen] = useState(false);
  const [src, setSrc] = useState('');
  const [lines, setLines] = useState([]);
  const [msg, setMsg] = useState(null);            // { kind: 'err' | 'warn' | 'on', text, seq }
  const [done, setDone] = useState(false);
  const id = useId(), seq = useRef(0), body = useRef(null), last = useRef({ at: -1e9, v: '' });
  useEffect(() => {
    if (!open || done) return undefined;
    const t = setTimeout(() => {
      const el = body.current && body.current.querySelector('.sis-in');
      if (!el) return;
      if (!msg) { try { el.focus({ preventScroll: true }); } catch (e) {} }
      if (kpOpen()) keepAboveKeypad([body.current], keep && !msg ? keep.current : null); else bringUp(body.current, null);
    }, msg ? 160 : 90);
    return () => clearTimeout(t);
  }, [open, done, msg]);   // eslint-disable-line react-hooks/exhaustive-deps
  function go() {
    const g = last.current, twice = now() - g.at < AGAIN_MS && g.v === src;    // a double tap is one try
    last.current = { at: now(), v: src };
    if (twice) return;
    const r = check(src), say = (kind, text) => { seq.current += 1; setMsg({ kind, text, seq: seq.current }); };
    if (r.note || r.msg) { say(r.msg ? 'err' : 'warn', r.note || r.msg); return; }
    setLines((l) => (l.includes(r.mid || r.line) ? l : [...l, r.mid || r.line])); setSrc('');
    if (r.mid) { say('on', r.text); return; }
    setMsg(null); setDone(true); onDone(r.value, r.line);
  }
  return (
    <div className={`sis ocl${open ? ' is-open' : ''}`} data-mp-aid="" data-mp-keep="">
      <button type="button" className="sis-btn" aria-expanded={open} aria-controls={id} onClick={() => { setOpen(!open); setMsg(null); }}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={open ? 'M6 6l12 12M18 6 6 18' : 'M12 5v14M5 12h14'} /></svg>{open ? 'סוגרים' : openText}
      </button>
      <div id={id} className="sis-body" hidden={!open} ref={body}>
        {lines.length > 0 && <ol className="ocl-lines">{lines.map((s) => <li key={s}><M s={s} /></li>)}</ol>}
        {!done && (
          <>
            {!(msg && msg.kind === 'on') && <p className="sis-ask"><Glued text={ask} /></p>}
            {msg && msg.kind === 'on' && <p className="ocl-on" key={msg.seq}><Glued text={msg.text} /></p>}
            <div className="ocl-row" data-kp-scope="">
              <input type="text" className="sis-in" dir="ltr" value={src} maxLength={40} aria-label="החישוב" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
                data-kp-mode="math" data-kp-extras="× :" onChange={(e) => { setSrc(e.target.value); if (msg && msg.kind !== 'on') setMsg(null); }}
                onKeyDown={(e) => { if (e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat) go(); }} />
              <button type="button" className="sis-go" data-kp-ok="" onClick={go}>אישור</button>
            </div>
            {msg && msg.kind !== 'on' && <div key={msg.seq} className={msg.kind === 'err' ? 'fb err ocl-fb' : 'feedback-warn ocl-fb'}><Glued text={msg.text} /></div>}
          </>
        )}
        {done && <p className="sis-done">{doneText}</p>}
      </div>
    </div>
  );
}
