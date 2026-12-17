'use client';
/* "נקודת האיזון" (qtypes st-2-3-d): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים", group "ממוצע"
   (list ./more.jsx; link …&type=st-2-3-d). ONE own step (frame kind 'own'): an SVG plank = number line 0–10 with the
   values as weights on it (stacked when equal), the numbers UNDER the plank, a triangle under it. The plank tilts live
   toward the heavier side, pivoting on the triangle; two chips ABOVE it hold the sums of the distances on each side
   (never on lines). The number at the triangle is hidden and shown under the triangle instead. Input: drag along the
   plank (touch-action pan-y: a sideways finger moves the triangle, an up/down swipe still scrolls the page), tap on the
   plank, role="slider" keys (arrows, Home, End; Enter = בדיקה), − / + (44px). One "בדיקה" = one stats row: right →
   the step-card turns "done" (+ banner); wrong → a NEW fb err (which side is heavier, which way to move); 3 wrong →
   "הצגת התשובה" (the triangle jumps there, nothing sent). Double taps: "בדיקה" again within 400ms at the same place =
   the same try; "הצגת התשובה" ignores taps for 400ms after it appears (window capture listener). Held Enter = one check.
   Frame: ./more-run.jsx. Logic: ./balance-point.js. Styles: src/styles/qt-st-2-3-d.css (sba-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-st-2-3-d.css';
import StepRun, { RUN_TEXT } from './more-run';
import { Glued, bringUp, now, AGAIN_MS } from './more-ui';
import { M } from '../new/rich';
import { makeDeck, sides, sideText, msg as msgOf, solved, head, tilt, TEXT, LO, HI, lesson } from './balance-point';

const W = 340, X0 = 20, U = 30, PY = 78, H = 164;
const X = (v) => X0 + (v - LO) * U;
const TICKS = Array.from({ length: HI - LO + 1 }, (_, i) => LO + i);

function Plank({ it, p, live, onSet, onEnter }) {
  const svg = useRef(null);
  const drag = useRef(false);
  const a = tilt(it, p);
  const stack = {};
  const discs = it.vals.map((v) => { const k = stack[v] || 0; stack[v] = k + 1; return { v, k }; });
  const at = (e) => {
    const r = svg.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    return Math.max(LO, Math.min(HI, Math.round((x - X0) / U) + LO));
  };
  const down = (e) => {
    if (!live || (e.pointerType === 'mouse' && e.button !== 0)) return;
    drag.current = true;
    try { svg.current.setPointerCapture(e.pointerId); } catch (er) {}
    onSet(at(e));
  };
  const move = (e) => { if (drag.current && live) onSet(at(e)); };
  const up = () => { drag.current = false; };
  const key = (e) => {
    if (!live) return;
    const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (d) { e.preventDefault(); onSet(Math.max(LO, Math.min(HI, p + d))); return; }
    if (e.key === 'Home') { e.preventDefault(); onSet(LO); return; }
    if (e.key === 'End') { e.preventDefault(); onSet(HI); return; }
    if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) onEnter(); }
  };
  return (
    <svg
      ref={svg} className={`sba-svg${live ? '' : ' is-still'}`} viewBox={`0 0 ${W} ${H}`} dir="ltr"
      role="slider" tabIndex={live ? 0 : -1} aria-label="מקום המשולש מתחת לקרש" aria-valuemin={LO} aria-valuemax={HI}
      aria-valuenow={p} aria-valuetext={`${TEXT.where}${p}`} aria-disabled={!live}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}
    >
      <defs>
        <radialGradient id={`sba-g-${it.key}`} cx="35%" cy="30%" r="75%">
          <stop offset="0" className="sba-g0" /><stop offset="1" className="sba-g1" />
        </radialGradient>
      </defs>
      <rect className="sba-hit" x="0" y="0" width={W} height={H} />
      <g className="sba-beam" style={{ transform: `rotate(${a}deg)`, transformOrigin: `${X(p)}px ${PY + 5}px` }}>
        <rect className="sba-plank" x={X0 - 12} y={PY - 1} width={(HI - LO) * U + 24} height={10} rx={5} />
        {TICKS.map((v) => (
          <g key={v}>
            <line className="sba-tick" x1={X(v)} x2={X(v)} y1={PY + 1} y2={PY + 7} />
            {v !== p && <text className="sba-num" x={X(v)} y={PY + 32} textAnchor="middle">{v}</text>}
          </g>
        ))}
        {discs.map((d, i) => (
          <circle key={i} className="sba-w" cx={X(d.v)} cy={PY - 12 - d.k * 22} r={11} fill={`url(#sba-g-${it.key})`} />
        ))}
      </g>
      <g className="sba-tri">
        <path d={`M ${X(p)} ${PY + 9} L ${X(p) - 14} ${PY + 38} L ${X(p) + 14} ${PY + 38} Z`} />
        <text className="sba-at" x={X(p)} y={PY + 64} textAnchor="middle">{p}</text>
      </g>
    </svg>
  );
}

function BalanceStep({ it, onEnd }) {
  const [p, setP] = useState(it.p0);
  const [status, setStatus] = useState('open');
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(null);
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const pNow = useRef(p);
  const wrap = useRef(null);
  const msgRef = useRef(null);
  pNow.current = p;

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.sba-check, .sba-show');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const k = now(), g = again.current;
      const block = t.classList.contains('sba-check') ? !!g && k - g.at < AGAIN_MS && g.p === pNow.current : k - showAt.current < AGAIN_MS;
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

  const open = status === 'open';
  const set = (v) => { if (!open) return; setP(v); if (msg) setMsg(null); };
  function verify() {
    if (!open) return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.p === p) return;
    if (p === it.mean) { setMsg(null); setStatus('done'); onEnd('done'); return; }
    again.current = { at: now(), p };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    seq.current += 1;
    setMsg({ text: msgOf(it, p), seq: seq.current });
  }
  function show() {
    if (!open || now() - showAt.current < AGAIN_MS) return;
    setP(it.mean); setMsg(null); setStatus('shown'); onEnd('shown');
  }
  const s = sides(it.vals, p);
  const heavy = s.L === s.R ? '' : s.L > s.R ? 'L' : 'R';
  return (
    <div className={`step-card sba-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' stn-was-shown' : ''}`} ref={wrap}>
      <div className="step-label sba-label">{TEXT.label}</div>
      <div className="sba-stage">
        <div className="sba-sums" dir="ltr" aria-live="polite">
          <span className={`sba-sum${heavy === 'L' ? ' is-heavy' : ''}`} dir="rtl">{TEXT.left}: <M s={sideText(s.left)} /></span>
          <span className={`sba-sum${heavy === 'R' ? ' is-heavy' : ''}`} dir="rtl">{TEXT.right}: <M s={sideText(s.right)} /></span>
        </div>
        <Plank it={it} p={p} live={open} onSet={set} onEnter={verify} />
        {open && (
          <div className="sba-row" dir="ltr">
            <button type="button" className="btn sba-nudge" aria-label="המשולש שמאלה" onClick={() => set(Math.max(LO, p - 1))} disabled={p <= LO}>−</button>
            <span className="sba-name" dir="rtl">{TEXT.where}<M s={String(p)} /></span>
            <button type="button" className="btn sba-nudge" aria-label="המשולש ימינה" onClick={() => set(Math.min(HI, p + 1))} disabled={p >= HI}>+</button>
          </div>
        )}
      </div>
      {open && (
        <div className={`stn-go sba-go${tries >= 3 ? ' has-show' : ''}`}>
          <button type="button" className="btn bp stn-check sba-check" onClick={verify}>{RUN_TEXT.check}</button>
          {tries >= 3 && <button type="button" className="btn stn-show sba-show" onClick={show}>{RUN_TEXT.show}</button>}
        </div>
      )}
      {msg && <div key={msg.seq} ref={msgRef} className="fb err stn-fb sba-fb"><Glued text={msg.text} /></div>}
      {!open && (
        <div className="stn-solved sba-solved">
          {status === 'done' && <span className="stn-tick" aria-hidden="true">✓</span>}
          <p className="srn-solved-ln"><Glued text={solved(it)} /></p>
        </div>
      )}
    </div>
  );
}

export default function Balance() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="sba"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-story"><Glued text={head(it)} /></p>,
        steps: [{ kind: 'own', Comp: BalanceStep, props: { it } }],
        lesson,
      })}
    />
  );
}
