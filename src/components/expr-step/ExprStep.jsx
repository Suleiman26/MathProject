'use client';
/* ExprStep: one step where the student TYPES an expression (a rule, the right side of an equation), checked by value.
   Shared (first used by linear-function qtypes lf-3-1-g; batch 3 reuses it). Works as a StepRun `own` step
   (src/topics/statistics/more-run.jsx):
     { kind: 'own', Comp: ExprStep, props: { label, prefix: 'y =', ask, check, solved, texts } }
   check(typed) → { empty } (nothing typed: nothing happens) | { note } (cannot be read: a yellow note, NOT a try)
                | { ok: true } | { ok: false, msg } (a try: the box shakes, ONE small new "fb err" line).
   Read the typed text with ./expr-read.js readExpr (drops "y =", "f(x) =", a leading "+"; any equivalent form).
   Like NumStep (src/topics/statistics/more-ui.jsx): one .step-card with a FIXED .step-label (it names every stats row),
   data-kp-scope + a box with data-kp-mode="math" (the site keypad's x ( ) + − / keys) + "בדיקה" data-kp-ok; right →
   the box goes, `solved` is drawn with a ✓, the card turns "done", onEnd('done'); 3 wrong tries → "הצגת התשובה"
   (onEnd('shown')). Double taps: window capture listener (mp-runtime listens on the document in the capture phase);
   "בדיקה" again within 400ms with the same text = the same try; held Enter = one check.
   The fb err line must stay under 40 elements (mp-runtime.js ignores bigger new nodes): keep `msg` one short line.
   Styles: src/styles/expr-step.css (classes exs-; the prefix and the box read left to right). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/expr-step.css';
import { M } from '@/topics/new/rich';
import { Glued, bringUp, keepAboveKeypad, fine, now, kpOpen, AGAIN_MS } from '@/topics/statistics/more-ui';

const TEXTS = { check: 'בדיקה', show: 'הצגת התשובה' };
const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };

export default function ExprStep({ label, prefix = 'y =', ask, check, solved, onEnd, texts = TEXTS, boxLabel }) {
  const [val, setVal] = useState('');
  const [msg, setMsg] = useState(null); // { kind: 'err' | 'warn', text, seq }
  const [bad, setBad] = useState(false);
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState('open'); // 'open' | 'done' | 'shown'
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const live = useRef('');
  const wrap = useRef(null);
  const askRef = useRef(null);
  const goRef = useRef(null);
  const msgRef = useRef(null);
  const box = useRef(null);
  live.current = val;

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.exs-check, .exs-show');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('exs-check')) { const g = again.current; block = !!g && n - g.at < AGAIN_MS && g.v === live.current; }
      else block = n - showAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => {
      if (kpOpen()) keepAboveKeypad([msgRef.current, goRef.current], askRef.current);
      else bringUp(msgRef.current, askRef.current);
    }, 160);
    return () => clearTimeout(t);
  }, [msg]);

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }
  function end(st) { setMsg(null); setBad(false); setStatus(st); onEnd(st); }
  const focusBox = () => { if (fine() && box.current) { try { box.current.focus({ preventScroll: true }); box.current.select(); } catch (e) {} } };

  function verify() {
    if (status !== 'open') return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === live.current) return;
    const r = check(val);
    if (r.empty) { if (msg) setMsg(null); return; }
    if (r.note) { say('warn', r.note); focusBox(); return; }
    if (r.ok) { end('done'); return; }
    again.current = { at: now(), v: live.current };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    const el = box.current;
    if (bad && el) { el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); }
    setBad(true);
    say('err', r.msg);
    focusBox();
  }
  function edit(v) {
    setVal(v);
    setBad(false);
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function show() {
    if (status !== 'open' || now() - showAt.current < AGAIN_MS) return;
    end('shown');
  }

  const open = status === 'open';
  return (
    <div className={`step-card exs-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' exs-was-shown' : ''}`} ref={wrap}>
      <div className="step-label exs-label">{label}</div>
      {open && (
        <div className="exs-ask" data-kp-scope="" ref={askRef}>
          {ask && <p className="exs-q"><Glued text={ask} /></p>}
          <label className="exs-row" dir="ltr">
            {prefix && <span className="exs-pre"><M s={prefix} /></span>}
            <input
              {...BOX} ref={box} value={val} maxLength={40}
              className={`exs-in${bad ? ' bad' : ''}`}
              onChange={(x) => edit(x.target.value)}
              onKeyDown={(x) => { if (x.key === 'Enter') { x.preventDefault(); if (!x.repeat) verify(); } }}
              aria-label={boxLabel || label} data-kp-mode="math"
            />
          </label>
          <div className={`exs-go${tries >= 3 ? ' has-show' : ''}`} ref={goRef}>
            <button type="button" className="btn bp exs-check" data-kp-ok="" onClick={verify}>{texts.check}</button>
            {tries >= 3 && <button type="button" className="btn exs-show" onClick={show}>{texts.show}</button>}
          </div>
          {msg && (
            <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err exs-fb' : 'feedback-warn exs-warn'}>
              <Glued text={msg.text} />
            </div>
          )}
        </div>
      )}
      {!open && <div className="exs-solved">{status === 'done' && <span className="exs-tick" aria-hidden="true">✓</span>}{solved}</div>}
    </div>
  );
}
