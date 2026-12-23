'use client';
/* Batch B5, screen parts: a picture that moves with a slider (scenes: ./b5-kit.js), the grey line under it, and a step that brings itself into view.
   The look is the geometry kit's (gk-), as in the other slider pictures. Styles: src/styles/qt-tri-b5.css (tb5-) */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-geo-kit.css';
import '@/styles/qt-tri-b5.css';
import { Glued, NumStep } from '../../statistics/more-ui';
import { ChoiceStep, RUN_TEXT } from '../../statistics/more-run';
import { useArrive } from './a1-kit';
import { W } from './b5-kit.js';

const GLIDE = 110;
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } };
/** the numbers glide to their new values in a tenth of a second */
function useGlide(to) {
  const [at, setAt] = useState(to), from = useRef(to), key = to.join();
  useEffect(() => {
    const a = from.current;
    if (a.join() === key || still()) { from.current = to; setAt(to); return undefined; }
    let id, t0 = 0;
    const go = (t) => {
      if (!t0) t0 = t;
      const p = Math.min(1, (t - t0) / GLIDE), e = 1 - (1 - p) ** 2, x = p === 1 ? to : to.map((v, i) => a[i] + (v - a[i]) * e);
      from.current = x; setAt(x);
      if (p < 1) id = requestAnimationFrame(go);
    };
    id = requestAnimationFrame(go);
    return () => cancelAnimationFrame(id);
  }, [key]);   // eslint-disable-line react-hooks/exhaustive-deps
  return at;
}
const KIND = { main: 'gk-ln gk-ln--main', rail: 'tb5-rail', was: 'tb5-was' };
const n1 = (v) => v.toFixed(1);
export function Scene({ s }) {
  return (
    <>
      {(s.fills || []).map((f, i) => <polygon key={`f${i}`} className={`gk-fill is-body${f.ok ? ' is-ok' : ''}`} points={f.pts.map((p) => p.map(n1).join(',')).join(' ')} />)}
      {s.lines.map((l, i) => <line key={`l${i}`} className={`${KIND[l.k]}${l.ok ? ' is-ok' : ''}`} x1={n1(l.a[0])} y1={n1(l.a[1])} x2={n1(l.b[0])} y2={n1(l.b[1])} />)}
      {(s.marks || []).map((m, i) => <path key={`m${i}`} className="gk-mark gk-arc" d={m.d} />)}
      {s.texts.map((t, i) => <text key={`t${i}`} className={`gk-t gk-t--${t.k}`} x={n1(t.x)} y={n1(t.y)} textAnchor="middle" dominantBaseline="central">{t.t}</text>)}
    </>
  );
}
/** at = [numbers] of now, draw(numbers) → scene. data-mp-keep: the page's runtime must not slide the picture to the middle (mp-runtime centerShapes) */
export function LivePic({ at, draw, label }) {
  const s = draw(useGlide(at));
  return <div className="gk-stage tb5-stage" data-mp-keep=""><svg className="gk-fig" viewBox={`0 0 ${W} ${s.h}`} width={W} height={s.h} role="img" aria-label={label} direction="ltr"><Scene s={s} /></svg></div>;
}
/** what the dashed shape is; its line is kept from the start, so nothing moves when it comes */
export const WasKey = ({ text }) => <p className="tb5-key">{text && <><i aria-hidden="true" /><span><Glued text={text} /></span></>}</p>;

/* a step that starts under a tall one brings itself into view (the frame keeps the top of the card on the screen, ./a1-kit.jsx) */
function Arrive({ Comp, props, onEnd }) { const el = useArrive(); return <div ref={el}><Comp {...props} onEnd={onEnd} /></div>; }
export const arrive = ({ Comp, props }) => ({ kind: 'own', Comp: Arrive, props: { Comp, props } });
const Num = ({ intro, ...p }) => <>{intro}<NumStep {...p} texts={RUN_TEXT} /></>;
/** a number step of the frame ({ label, rows, check, solved, intro }) */
export const arriveNum = (props) => arrive({ Comp: Num, props });
/** a choice step of the frame; st, i, n = the states of the card's steps, its place and how many there are */
function Choice({ step, st, i, n, onEnd }) {
  const [res, setRes] = useState(null), good = (x) => x === 'done' || (!!x && x.ok);
  return <ChoiceStep step={step} res={res} last={i === n - 1} allGood={st.slice(0, i).every(good)} onEnd={(x) => { setRes(x); onEnd(x); }} />;
}
export const arriveChoice = (step, st, i, n) => arrive({ Comp: Choice, props: { step, st, i, n } });
