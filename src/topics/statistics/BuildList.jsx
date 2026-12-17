'use client';
/* "בנו רשימה לפי מדדים" (qtypes st-2-5-c): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים", group "טווח"
   (list ./more.jsx; link …&type=st-2-5-c). ONE own step (frame kind 'own'): three condition tiles (שכיח / חציון /
   טווח), five number boxes in one LTR row (any order; site keypad: data-kp-scope, data-kp-mode, data-kp-ok) and
   "בדיקה". One check = one stats row: all three met → the tiles turn green, the step-card turns "done" (+ banner in
   the same render); otherwise every tile shows ✓ / ✗ and a NEW fb err holds a line per failed measure. A box empty or
   not a number → a yellow note (not counted). 3 wrong → "הצגת התשובה" (an example list, nothing sent).
   Double taps: "בדיקה" again within 400ms with the same values = the same try; "הצגת התשובה" ignores taps for 400ms
   after it appears (window capture listener). Held Enter = one check.
   Frame: ./more-run.jsx. Logic: ./build-list.js. Styles: src/styles/qt-st-2-5-c.css (sbl-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-st-2-5-c.css';
import StepRun, { RUN_TEXT } from './more-run';
import { Glued, bringUp, fine, now, kpOpen, keepAboveKeypad, AGAIN_MS } from './more-ui';
import Vals from './more-list';
import { M } from '../new/rich';
import { makeDeck, check, solvedLine, shownLine, lesson, TEXT } from './build-list';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false, maxLength: 6, 'data-kp-mode': 'num' };
const focusQuiet = (el) => { if (el && el.isConnected) { try { el.focus({ preventScroll: true }); el.select(); } catch (e) {} } };

function ListStep({ it, onEnd }) {
  const [vals, setVals] = useState(['', '', '', '', '']);
  const [conds, setConds] = useState(null); // [mode, median, range] of the last counted check
  const [msg, setMsg] = useState(null);     // { kind: 'err' | 'warn', lines, seq }
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState('open');
  const [sorted, setSorted] = useState(null);
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const live = useRef('');
  const wrap = useRef(null);
  const ask = useRef(null);
  const goRef = useRef(null);
  const msgRef = useRef(null);
  const ins = useRef([]);
  live.current = vals.join('|');

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.sbl-check, .sbl-show');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const k = now(), g = again.current;
      const block = t.classList.contains('sbl-check') ? !!g && k - g.at < AGAIN_MS && g.v === live.current : k - showAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => {
      if (kpOpen()) keepAboveKeypad([msgRef.current, goRef.current], ask.current);
      else bringUp(msgRef.current, ask.current);
    }, 160);
    return () => clearTimeout(t);
  }, [msg]);

  const say = (kind, lines) => { seq.current += 1; setMsg({ kind, lines, seq: seq.current }); };
  function verify() {
    if (status !== 'open') return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === live.current) return;
    const r = check(it, vals);
    if (r.empty) { if (msg) setMsg(null); return; }
    if (r.note) { say('warn', [r.note]); if (fine()) focusQuiet(ins.current[vals.findIndex((v) => !String(v).trim())] || ins.current[0]); return; }
    setConds(r.conds);
    if (r.ok) { setMsg(null); setSorted(r.m.sorted); setStatus('done'); onEnd('done'); return; }
    again.current = { at: now(), v: live.current };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    say('err', r.msgs);
  }
  function edit(i, v) {
    setVals((vs) => vs.map((o, k) => (k === i ? v : o)));
    if (conds) setConds(null);
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function show() {
    if (status !== 'open' || now() - showAt.current < AGAIN_MS) return;
    setMsg(null); setConds(null); setStatus('shown'); onEnd('shown');
  }
  const tiles = [[TEXT.mode, it.M], [TEXT.median, it.Md], [TEXT.range, it.R]];
  const st = (i) => (status === 'done' ? ' is-ok' : conds ? (conds[i] ? ' is-ok' : ' is-bad') : '');
  const open = status === 'open';
  return (
    <div className={`step-card sbl-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' stn-was-shown' : ''}`} ref={wrap}>
      <div className="step-label sbl-label">{TEXT.label}</div>
      <ul className="sbl-tiles" aria-label="המדדים">
        {tiles.map(([name, v], i) => (
          <li key={name} className={`sbl-tile${st(i)}`}>
            <span className="sbl-tname">{name}</span>
            <span className="sbl-tval"><M s={String(v)} /></span>
            <span className="sbl-mark" aria-hidden="true">{st(i) === ' is-ok' ? '✓' : st(i) === ' is-bad' ? '✗' : ''}</span>
          </li>
        ))}
      </ul>
      {open && (
        <div className="sbl-ask" data-kp-scope="" ref={ask}>
          <div className="sbl-boxes" dir="ltr">
            {vals.map((v, i) => (
              <input
                {...BOX} key={i} ref={(el) => { ins.current[i] = el; }} value={v} className="stn-in sbl-in"
                onChange={(x) => edit(i, x.target.value)}
                onKeyDown={(x) => { if (x.key === 'Enter') { x.preventDefault(); if (!x.repeat) verify(); } }}
                aria-label={`מספר ${i + 1}`}
              />
            ))}
          </div>
          <div className={`stn-go${tries >= 3 ? ' has-show' : ''}`} ref={goRef}>
            <button type="button" className="btn bp stn-check sbl-check" data-kp-ok="" onClick={verify}>{RUN_TEXT.check}</button>
            {tries >= 3 && <button type="button" className="btn stn-show sbl-show" onClick={show}>{RUN_TEXT.show}</button>}
          </div>
          {msg && (
            <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err stn-fb' : 'feedback-warn stn-warn'}>
              {msg.lines.map((ln, k) => <p className="stn-fb-ln" key={k}><Glued text={ln} /></p>)}
            </div>
          )}
        </div>
      )}
      {!open && (
        <div className="stn-solved sbl-solved">
          {status === 'done' && <span className="stn-tick" aria-hidden="true">✓</span>}
          {status === 'done' ? (
            <>
              <p className="srn-solved-ln"><Glued text={solvedLine(sorted)} /></p>
              <Vals vals={sorted.map((x) => x.n / x.d)} mark={[2]} label="הרשימה שלכם מסודרת" />
            </>
          ) : (
            <>
              <p className="srn-solved-ln"><Glued text={shownLine(it)} /></p>
              <Vals vals={it.list} mark={[2]} label="רשימה לדוגמה" />
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default function BuildList() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="sbl"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-story"><Glued text={TEXT.head} /></p>,
        steps: [{ kind: 'own', Comp: ListStep, props: { it } }],
        lesson,
      })}
    />
  );
}
