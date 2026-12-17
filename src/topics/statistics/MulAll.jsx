'use client';
/* "מכפילים את כולם" (qtypes st-2-5-e): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים", group "טווח"
   (list ./more.jsx; link …&type=st-2-5-e). Step 1 (num): the new range when every grade is × k (a guess, counted).
   Step 2 (own, frame kind 'own'): a dot plot on a fixed axis 0–40 (ticks every 5, the numbers UNDER the line), the
   range bracket above the dots with its label above it (never on a line; "?" until the step is over), the slider
   ×1 … ×4 in halves with − / + (44px) and "בדיקה". One check = one stats row: right → the step-card turns "done";
   wrong → a NEW fb err; 3 wrong → "הצגת התשובה" (the slider jumps to the answer, nothing sent). The slider stays live
   after the step. Double taps: "בדיקה" again within 400ms at the same stop = the same try; "הצגת התשובה" ignores taps
   for 400ms after it appears (window capture listener). Held Enter = one check.
   Frame: ./more-run.jsx. Logic: ./mul-all.js. Styles: src/styles/qt-st-2-5-e.css (smx-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-st-2-5-e.css';
import StepRun, { RUN_TEXT } from './more-run';
import { Glued, bringUp, now, AGAIN_MS } from './more-ui';
import Vals from './more-list';
import { M } from '../new/rich';
import { makeDeck, TEXT, AXIS, STOPS, mulText, timesText, rangeAt, head, ask1, ROWS1, check1, solved1, goal2, msg2, solved2, lesson } from './mul-all';

const pc = (v) => `${(v / AXIS) * 100}%`;
const TICKS = Array.from({ length: AXIS / 5 + 1 }, (_, i) => i * 5);

function Plot({ it, s, open }) {
  const seen = {};
  const lo = (it.lo * s) / 2, hi = (it.hi * s) / 2;
  const mid = Math.max(10, Math.min(90, (((lo + hi) / 2) / AXIS) * 100));
  return (
    <div className="smx-plot" dir="ltr">
      <div className="smx-track">
        <div className="smx-brk" style={{ left: pc(lo), width: pc(hi - lo) }} aria-hidden="true" />
        <span className="smx-brk-lab" dir="rtl" style={{ left: `${mid}%` }}>{TEXT.range}: {open ? '?' : <M s={rangeAt(it, s)} />}</span>
        {it.vals.map((v, i) => {
          const k = seen[v] || 0; seen[v] = k + 1;
          return <span key={i} className="smx-dot" style={{ left: pc((v * s) / 2), bottom: `${k * 16}px` }} aria-hidden="true" />;
        })}
        <div className="smx-axis" aria-hidden="true" />
        {TICKS.map((t) => (
          <span key={t} className="smx-tick" style={{ left: pc(t) }} aria-hidden="true"><i /><b>{t}</b></span>
        ))}
      </div>
    </div>
  );
}

function SliderStep({ it, onEnd }) {
  const [s, setS] = useState(2);
  const [status, setStatus] = useState('open');
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(null);
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const sNow = useRef(s);
  const wrap = useRef(null);
  const msgRef = useRef(null);
  sNow.current = s;

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.smx-check, .smx-show');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const k = now(), g = again.current;
      const block = t.classList.contains('smx-check') ? !!g && k - g.at < AGAIN_MS && g.s === sNow.current : k - showAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, wrap.current), 160);
    return () => clearTimeout(t);
  }, [msg]);

  const set = (v) => { setS(Math.max(STOPS[0], Math.min(STOPS[STOPS.length - 1], v))); if (msg && status === 'open') setMsg(null); };
  function verify() {
    if (status !== 'open') return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.s === s) return;
    if (s === it.m) { setMsg(null); setStatus('done'); onEnd('done'); return; }
    again.current = { at: now(), s };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    seq.current += 1;
    setMsg({ text: msg2(it, s), seq: seq.current });
  }
  function show() {
    if (status !== 'open' || now() - showAt.current < AGAIN_MS) return;
    setS(it.m); setMsg(null); setStatus('shown'); onEnd('shown');
  }
  const open = status === 'open';
  return (
    <div className={`step-card smx-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' stn-was-shown' : ''}`} ref={wrap}>
      <div className="step-label smx-label">{TEXT.label2}</div>
      {open && <p className="srn-ask"><Glued text={goal2(it)} /></p>}
      <Plot it={it} s={s} open={open} />
      <Vals vals={it.vals.map((v) => Number(timesText(v, s)))} small label="הציונים אחרי הכפל" />
      <div className="smx-ctl">
        <label className="smx-name" htmlFor={`smx-r-${it.key}`}>מכפילים כל ציון {TEXT.times} <M s={mulText(s)} /></label>
        <div className="smx-row" dir="ltr">
          <button type="button" className="btn smx-nudge" aria-label="פחות" onClick={() => set(s - 1)} disabled={s <= STOPS[0]}>−</button>
          <input
            id={`smx-r-${it.key}`} type="range" className="smx-range" min={STOPS[0]} max={STOPS[STOPS.length - 1]} step={1} value={s}
            style={{ '--smx-p': `${((s - STOPS[0]) / (STOPS.length - 1)) * 100}%` }}
            aria-valuetext={`פי ${mulText(s)}`}
            onChange={(e) => set(Number(e.target.value))}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) verify(); } }}
          />
          <button type="button" className="btn smx-nudge" aria-label="יותר" onClick={() => set(s + 1)} disabled={s >= STOPS[STOPS.length - 1]}>+</button>
        </div>
        <div className="smx-scale" dir="ltr" aria-hidden="true">{STOPS.filter((x) => x % 2 === 0).map((x) => <span key={x}>×{x / 2}</span>)}</div>
      </div>
      {open && (
        <div className="smx-go">
          <button type="button" className="btn bp smx-check" onClick={verify}>{RUN_TEXT.check}</button>
          {tries >= 3 && <button type="button" className="btn smx-show" onClick={show}>{RUN_TEXT.show}</button>}
        </div>
      )}
      {msg && <div key={msg.seq} ref={msgRef} className="fb err smx-fb"><Glued text={msg.text} /></div>}
      {!open && (
        <div className="stn-solved smx-solved">
          {status === 'done' && <span className="stn-tick" aria-hidden="true">✓</span>}
          <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>
          <p className="smx-more">אפשר להמשיך להזיז את המחוון ולראות איך הטווח נמתח.</p>
        </div>
      )}
    </div>
  );
}

export default function MulAll() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="smx"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={head(it)} /></p>
            <Vals vals={it.vals} label="הציונים" />
          </>
        ),
        steps: [
          {
            kind: 'num', label: TEXT.label1, rows: ROWS1, check: (v) => check1(it, v),
            intro: <p className="srn-q"><Glued text={ask1(it)} /></p>,
            solved: <p className="srn-solved-ln"><Glued text={solved1(it)} /></p>,
          },
          { kind: 'own', Comp: SliderStep, props: { it } },
        ],
        lesson,
      })}
    />
  );
}
