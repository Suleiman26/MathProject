'use client';
/* A StepRun 'own' step (src/topics/statistics/more-run.jsx): the rising / falling ranges, written in Sulaiman's own
   chapter-9 rows (MonoRows of ../extras.jsx: "עולה כאשר ▢ < ▢", "יורדת כאשר ▢ < ▢", with its hint) and checked by his
   monoCheck(a, h, rise, fall). Both are imported read-only (Fable MUST: extras.jsx is not changed, so chapter 9 stays as
   it is); the messages are the type's own (msg), plural. Used by pp-9-1-a (batch 3), pp-9-1-b (batch 4).
   One .step-card with a FIXED .step-label (names every stats row), the rows inside data-kp-scope (the site keypad gives
   these boxes its x key itself: Keypad.jsx, page parabola-practice, a box with no placeholder = math), one "בדיקה"
   (data-kp-ok). empty / form → a yellow note (not a try, not counted). num / dir → the wrong rows outlined (his own
   .pp-range.bad) + ONE new small "fb err" (one stats row per check). Right → the rows go, `solved` is drawn, the card turns
   "done", onEnd('done'). 3 wrong checks → "הצגת התשובה" (onEnd('shown')). Double taps: a window capture listener
   (mp-runtime listens on the document in the capture phase): "בדיקה" again within 400ms with the same text = the same
   try; "הצגת התשובה" ignores taps for 400ms after it appears. Held Enter = one check.
   Props: { label, a, h, msg(res, R, F) → { kind: 'warn' | 'err', lines }, solved, onEnd } (R, F: his monoRow of each row). */
import React, { useEffect, useRef, useState } from 'react';
import { MonoRows, monoCheck, monoRow } from '../extras';
import { Glued, bringUp, keepAboveKeypad, kpOpen, now, AGAIN_MS } from '../../statistics/more-ui';
import { RUN_TEXT } from '../../statistics/more-run';

const EMPTY = { l: '', r: '' };

export default function RangeStep({ label, a, h, msg, solved, onEnd }) {
  const [rise, setRise] = useState(EMPTY);
  const [fall, setFall] = useState(EMPTY);
  const [res, setRes] = useState(null);          // monoCheck result of the last wrong try (rows outlined)
  const [note, setNote] = useState(null);        // { kind, lines, seq }
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState('open');  // 'open' | 'done' | 'shown'
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const live = useRef('');
  const wrap = useRef(null);
  const ask = useRef(null);
  const goRef = useRef(null);
  const msgRef = useRef(null);
  live.current = [rise.l, rise.r, fall.l, fall.r].join('|');

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.stn-check, .stn-show');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('stn-check')) { const g = again.current; block = !!g && n - g.at < AGAIN_MS && g.v === live.current; }
      else block = n - showAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  useEffect(() => {
    if (!note) return undefined;
    const t = setTimeout(() => {
      // with the keypad: his hint may scroll away, the first row stays under the top bar (phones 320×568)
      if (kpOpen()) keepAboveKeypad([msgRef.current, goRef.current], (ask.current && ask.current.querySelector('.pp-range')) || ask.current);
      else bringUp(msgRef.current, ask.current);
    }, 160);
    return () => clearTimeout(t);
  }, [note]);

  function say(m) { seq.current += 1; setNote({ ...m, seq: seq.current }); }
  function end(st) { setNote(null); setRes(null); setStatus(st); onEnd(st); }

  function verify() {
    if (status !== 'open') return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === live.current) return;
    if (!live.current.replace(/\|/g, '').trim()) { if (note) setNote(null); return; }   // nothing typed: no note, no try
    const r = monoCheck(a, h, rise, fall);
    if (r.code === 'ok') { end('done'); return; }
    const m = msg(r, monoRow(rise), monoRow(fall));
    if (m.kind === 'warn') { setRes(null); say(m); return; }
    again.current = { at: now(), v: live.current };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    setRes(r);
    say(m);
  }
  function edited() {
    setRes(null);
    if (note && note.kind === 'warn') setNote(null);
  }
  function show() {
    if (status !== 'open' || now() - showAt.current < AGAIN_MS) return;
    end('shown');
  }
  // held Enter = one check (his MonoRows calls onEnter on every keydown, so repeats stop here, before they reach it)
  function onKeyCap(e) { if (e.key === 'Enter' && e.repeat) { e.preventDefault(); e.stopPropagation(); } }

  const open = status === 'open';
  return (
    <div className={`step-card stn-step ppr-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' stn-was-shown' : ''}`} ref={wrap}>
      <div className="step-label stn-label">{label}</div>
      {open && (
        <div className="stn-ask ppr-ask" data-kp-scope="" ref={ask} onKeyDownCapture={onKeyCap}>
          <MonoRows rise={rise} fall={fall} setRise={setRise} setFall={setFall} res={res} onEdit={edited} onEnter={verify} />
          <div className={`stn-go${tries >= 3 ? ' has-show' : ''}`} ref={goRef}>
            <button type="button" className="btn bp stn-check" data-kp-ok="" onClick={verify}>{RUN_TEXT.check}</button>
            {tries >= 3 && <button type="button" className="btn stn-show" onClick={show}>{RUN_TEXT.show}</button>}
          </div>
          {note && (
            <div key={note.seq} ref={msgRef} className={note.kind === 'err' ? 'fb err stn-fb' : 'feedback-warn stn-warn'}>
              {note.lines.map((ln, k) => <p className="stn-fb-ln" key={k}><Glued text={ln} /></p>)}
            </div>
          )}
        </div>
      )}
      {!open && <div className="stn-solved">{status === 'done' && <span className="stn-tick" aria-hidden="true">✓</span>}{solved}</div>}
    </div>
  );
}
