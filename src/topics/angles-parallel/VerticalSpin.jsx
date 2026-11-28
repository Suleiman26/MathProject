'use client';
/* Chapter "1. קודקודיות", explain card (fixes board #101): the vertical pair ∢1 and ∢3 is filled in one
   colour, then the red line turns around the crossing point and back. Both filled angles grow and shrink
   together and their live values always match. Plays once (≈5 s) and stops on the same picture as the
   rest of the chapter; "show again" replays it. Reduced motion: the final picture, no movement.
   Same numbering as the topic's TwoLinesSVG: 0 = top, 1 = right, 2 = bottom, 3 = left. */
import React, { useEffect, useRef, useState } from 'react';
import { AngleMark, AngleTag, HL } from './kit';

const W = 300, H = 230, CX = 150, CY = 115, LEN = 124, ALPHA = 25, BETA0 = 155;
const SWEEP1 = [250, 850], SWEEP3 = [650, 1250], VALUES = [1150, 1500], TURN = [1650, 5150];
const END = TURN[1];

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const prog = (t, [a, b]) => ease(clamp01((t - a) / (b - a)));

function lineEnds(deg) {
  const a = (deg * Math.PI) / 180;
  return { x1: CX - LEN * Math.cos(a), y1: CY + LEN * Math.sin(a), x2: CX + LEN * Math.cos(a), y2: CY - LEN * Math.sin(a) };
}

export default function VerticalSpin() {
  const [t, setT] = useState(0);
  const [reduced, setReduced] = useState(false);
  const raf = useRef(0);
  const box = useRef(null);

  function play() {
    cancelAnimationFrame(raf.current);
    const t0 = performance.now();
    const step = (now) => {
      const e = now - t0;
      setT(Math.min(e, END));
      if (e < END) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }

  useEffect(() => {
    const mq = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    if (mq && mq.matches) { setReduced(true); setT(END); return undefined; }
    let io;
    if (typeof IntersectionObserver !== 'undefined' && box.current) {
      io = new IntersectionObserver((ents) => {
        if (ents.some((x) => x.isIntersecting)) { io.disconnect(); play(); }
      }, { threshold: 0.6 });
      io.observe(box.current);
    } else play();
    return () => { if (io) io.disconnect(); cancelAnimationFrame(raf.current); };
  }, []);

  // the red line's direction: a smooth swing out and back (zero speed at both ends)
  const p = clamp01((t - TURN[0]) / (TURN[1] - TURN[0]));
  const beta = BETA0 + 30 * Math.sin(2 * Math.PI * p) * Math.sin(Math.PI * p);
  const s1 = prog(t, SWEEP1), s3 = prog(t, SWEEP3), v = prog(t, VALUES);
  const deg = Math.round(beta - ALPHA);

  const a0 = { start: ALPHA, end: beta };                 // 1 (top)
  const a1 = { start: beta - 180, end: ALPHA };           // 2 (right)
  const a2 = { start: ALPHA + 180, end: beta + 180 };     // 3 (bottom)
  const a3 = { start: beta, end: ALPHA + 180 };           // 4 (left)
  const mid = (a) => (a.start + a.end) / 2;
  const teal = lineEnds(ALPHA), red = lineEnds(beta);
  const done = t >= END;

  return (
    <div className="ap-spin" ref={box} data-mp-keep="">
      <svg viewBox={`0 0 ${W} ${H}`} className="ap-fig ap-fig-two" role="img"
        aria-label={`שני ישרים נחתכים. הזוויות 1 ו-3 נמצאות זו מול זו ושוות: כל אחת ${deg} מעלות.`}>
        <AngleMark cx={CX} cy={CY} r={36} start={a0.start} end={a0.start + (a0.end - a0.start) * s1} />
        <AngleMark cx={CX} cy={CY} r={36} start={a2.start} end={a2.start + (a2.end - a2.start) * s3} />
        <line {...teal} stroke="#0d9488" strokeWidth={2.75} strokeLinecap="round" />
        <line {...red} stroke="#dc2626" strokeWidth={2.75} strokeLinecap="round" />
        <circle cx={CX} cy={CY} r={3.2} fill="#1e293b" />
        <AngleTag cx={CX} cy={CY} mid={mid(a1)} r={48} n={2} />
        <AngleTag cx={CX} cy={CY} mid={mid(a3)} r={48} n={4} />
        <AngleTag cx={CX} cy={CY} mid={mid(a0)} r={52} n={1} marked value={`${deg}°`} valueOpacity={v} col={HL} />
        <AngleTag cx={CX} cy={CY} mid={mid(a2)} r={52} n={3} marked value={`${deg}°`} valueOpacity={v} col={HL} />
      </svg>
      {!reduced && (
        <button type="button" className={`ap-replay${done ? ' is-on' : ''}`} onClick={play} tabIndex={done ? 0 : -1} aria-hidden={done ? undefined : 'true'}>
          <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4.5 10a5.5 5.5 0 1 0 1.7-4" /><path d="M5.6 2.8l.6 3.4 3.4-.6" /></svg>
          הצג שוב
        </button>
      )}
    </div>
  );
}
