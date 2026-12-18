'use client';
/* "נתון אחד מושך" (qtypes st-2-3-f): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים", group "ממוצע"
   (list ./more.jsx; link …&type=st-2-3-f). Step 1 is the type's own step (frame kind 'own'): a bar chart of the n
   values (the moving one in the accent), a solid mean line and a dashed target line across the plot (their values in
   a legend ABOVE the plot, never on the lines), the slider with − / + (44px) and "בדיקה". One check = one stats row:
   right → the step-card turns "done"; wrong → a NEW fb err; 3 wrong → "הצגת התשובה" (the slider jumps to the
   answer, nothing sent). The slider stays live after the step (to try step 2). Step 2: a num step (by how much
   does the mean rise). Double taps: "בדיקה" again within 400ms at the same slider value = the same try;
   "הצגת התשובה" ignores taps for 400ms after it appears (window capture listener). Held Enter = one check.
   Frame: ./more-run.jsx. Logic: ./one-pull.js. Styles: src/styles/qt-st-2-3-f.css (sop-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-st-2-3-f.css';
import StepRun, { RUN_TEXT } from './more-run';
import { Glued, bringUp, now, AGAIN_MS } from './more-ui';
import { M } from '../new/rich';
import { makeDeck, TEXT, MAX, plotMax, ORD, dec, meanOf, head, goalLine, msg1, solved1, ask2, ROWS, check2, solved2, lesson } from './one-pull';

const pct = (a) => `${Math.max(0, Math.min(100, a * 100))}%`;

function Chart({ it, x }) {
  const m = meanOf(it.fixed, x);
  const vals = [...it.fixed, x];
  const P = plotMax(it);
  return (
    <div className="sop-chart">
      <div className="sop-legend" aria-live="polite">
        <span className="sop-key is-mean"><i aria-hidden="true" />{TEXT.mean}: <M s={dec(m)} /></span>
        <span className="sop-key is-goal"><i aria-hidden="true" />{TEXT.goal}: <M s={String(it.T)} /></span>
      </div>
      <div className="sop-plot" dir="ltr" style={{ '--sop-n': it.n }} aria-hidden="true">
        {vals.map((v, i) => (
          <div key={i} className={`sop-bar${i === it.n - 1 ? ' is-move' : ''}${v > P ? ' is-clip' : ''}`} style={{ height: pct(v / P) }} />
        ))}
        <div className="sop-line is-goal" style={{ bottom: pct(it.T / P) }} />
        <div className="sop-line is-mean" style={{ bottom: pct(m.n / m.d / P) }} />
      </div>
      <div className="sop-vals" dir="ltr" style={{ '--sop-n': it.n }} aria-hidden="true">
        {vals.map((v, i) => <span key={i} className={i === it.n - 1 ? 'is-move' : ''}><M s={String(v)} /></span>)}
      </div>
    </div>
  );
}

function SliderStep({ it, onEnd }) {
  const [x, setX] = useState(it.x0);
  const [status, setStatus] = useState('open');
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(null);
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const xNow = useRef(x);
  const wrap = useRef(null);
  const msgRef = useRef(null);
  xNow.current = x;

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.sop-check, .sop-show');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const k = now();
      const g = again.current;
      const block = t.classList.contains('sop-check') ? !!g && k - g.at < AGAIN_MS && g.x === xNow.current : k - showAt.current < AGAIN_MS;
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

  const set = (v) => { setX(Math.max(0, Math.min(MAX, v))); if (msg && status === 'open') setMsg(null); };
  function verify() {
    if (status !== 'open') return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.x === x) return;
    if (x === it.x) { setMsg(null); setStatus('done'); onEnd('done'); return; }
    again.current = { at: now(), x };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    seq.current += 1;
    setMsg({ text: msg1(it, x), seq: seq.current });
  }
  function show() {
    if (status !== 'open' || now() - showAt.current < AGAIN_MS) return;
    setX(it.x); setMsg(null); setStatus('shown'); onEnd('shown');
  }
  const open = status === 'open';
  return (
    <div className={`step-card sop-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' sop-was-shown' : ''}`} ref={wrap}>
      <div className="step-label sop-label">{TEXT.label1}</div>
      {open && <p className="srn-ask"><Glued text={goalLine(it)} /></p>}
      <Chart it={it} x={x} />
      <div className="sop-ctl">
        <label className="sop-name" htmlFor={`sop-r-${it.key}`}>הנתון {ORD[it.n]}: <M s={String(x)} /></label>
        <div className="sop-row" dir="ltr">
          <button type="button" className="btn sop-nudge" aria-label="פחות אחד" onClick={() => set(x - 1)} disabled={x <= 0}>−</button>
          <input
            id={`sop-r-${it.key}`} type="range" className="sop-range" min={0} max={MAX} step={1} value={x}
            style={{ '--sop-p': pct(x / MAX) }}
            onChange={(e) => set(Number(e.target.value))}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) verify(); } }}
          />
          <button type="button" className="btn sop-nudge" aria-label="ועוד אחד" onClick={() => set(x + 1)} disabled={x >= MAX}>+</button>
        </div>
      </div>
      {open && (
        <div className="sop-go">
          <button type="button" className="btn bp sop-check" onClick={verify}>{RUN_TEXT.check}</button>
          {tries >= 3 && <button type="button" className="btn sop-show" onClick={show}>{RUN_TEXT.show}</button>}
        </div>
      )}
      {msg && <div key={msg.seq} ref={msgRef} className="fb err sop-fb"><Glued text={msg.text} /></div>}
      {!open && (
        <div className="stn-solved sop-solved">
          {status === 'done' && <span className="stn-tick" aria-hidden="true">✓</span>}
          <p className="srn-solved-ln"><Glued text={solved1(it)} /></p>
          <p className="sop-more">אפשר להמשיך להזיז את המחוון ולראות מה קורה לממוצע.</p>
        </div>
      )}
    </div>
  );
}

export default function OnePull() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="sop"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-story"><Glued text={head(it)} /></p>,
        steps: [
          { kind: 'own', Comp: SliderStep, props: { it } },
          {
            kind: 'num', label: TEXT.label2, rows: ROWS, check: (v) => check2(it, v),
            intro: <p className="srn-q"><Glued text={ask2(it)} /></p>,
            solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
          },
        ],
        lesson,
      })}
    />
  );
}
