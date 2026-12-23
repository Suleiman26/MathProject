'use client';
/* qtype tri-4-1-d "מניחים משולש על משולש" (chapter "חפיפה"): drag, turn and flip △ABC until it covers △DEF, or say that it cannot. Logic: ./lay-over.js.
   Styles: src/styles/qt-tri-b7.css (tb7-). Not the kit's Pieces.jsx: a piece here carries letters that travel with it, it turns both ways, and its
   magnet holds two corners; the kit's drag (useDrag), pose maths, stage and buttons are used. */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-geo-kit.css';
import '@/styles/qt-geo-tap.css';
import '@/styles/qt-tri-b7.css';
import StepRun, { ChoiceStep } from '../../statistics/more-run';
import { Glued, bringUp } from '../../statistics/more-ui';
import { FigStep } from '@/components/geo/steps';
import { useDrag } from '@/components/geo/Handle';
import { centroid } from '@/components/geo/interact-core';
import { H, H2, START, STEP, TEXT, bound, keyOf, makeDeck, onCorners, pieceLetters, put, settle } from './lay-over';

const r1 = (n) => Math.round(n * 10) / 10, points = (P) => P.map((p) => p.map(r1).join(',')).join(' ');
const Letter = ({ t, cls }) => <text className={`gk-t gk-t--letter ${cls}`} x={r1(t.x)} y={r1(t.y)} textAnchor="middle" dominantBaseline="central">{t.t}</text>;

/** the piece: its shape glides to its next place (turn, flip, magnet), its letters go with it */
function Piece({ it, pose, onPose, letters, state, locked }) {
  const g = useRef(null), live = useRef({}), from = useRef(null);
  live.current = { pose, onPose };
  const held = useDrag(g, {
    enabled: !locked,
    onStart: (q) => { from.current = q && { q, d: live.current.pose.d, moved: false }; },
    onMove: (q) => {
      const f = from.current, l = live.current; if (!f) return;
      if (!f.moved && Math.hypot(q[0] - f.q[0], q[1] - f.q[1]) < 3) return;       // a tap is not a move
      f.moved = true; l.onPose(bound(it.P, { ...l.pose, d: [f.d[0] + q[0] - f.q[0], f.d[1] + q[1] - f.q[1]] }));
    },
    onEnd: () => { const f = from.current; from.current = null; if (f && f.moved) live.current.onPose(settle(it.P, it.T, live.current.pose)); },
  });
  const keys = (e) => {
    const a = { ArrowRight: [8, 0], ArrowLeft: [-8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (!a || locked) return;
    e.preventDefault(); onPose(settle(it.P, it.T, bound(it.P, { ...pose, d: [pose.d[0] + a[0], pose.d[1] + a[1]] }), 6));
  };
  const c = centroid(it.P), own = it.P.map((p) => [p[0] - c[0], p[1] - c[1]]);
  return (
    <g ref={g} className={`gk-pc tb7-pc is-${held ? 'dragging' : state}${held ? ' is-held' : ''}`} role={locked ? 'img' : 'button'} tabIndex={locked ? undefined : 0} aria-label="המשולש ABC" onKeyDown={keys}>
      <g className="tb7-go" style={{ transform: `translate(${r1(c[0] + pose.d[0])}px, ${r1(c[1] + pose.d[1])}px) rotate(${pose.turn}deg) scaleX(${pose.flip ? -1 : 1})` }}>
        {!locked && <polygon className="gk-pc-hit" points={points(own)} />}
        <polygon className="gk-pc-shape" points={points(own)} />
      </g>
      {letters.map((t) => <g key={t.t} className="tb7-go" style={{ transform: `translate(${r1(t.x)}px, ${r1(t.y)}px)` }}><text className="gk-t gk-t--letter tb7-in" textAnchor="middle" dominantBaseline="central">{t.t}</text></g>)}
    </g>
  );
}
function Stage({ it, pose, onPose, state = 'idle', locked }) {
  const Q = put(it.P, pose), on = onCorners(Q, it.T) >= 2, away = !locked && (pose.turn !== 0 || pose.flip || pose.d[0] !== 0 || pose.d[1] !== 0), names = locked ? it.over : it.letters;
  return (
    <div className="gk-stage" data-mp-keep="">
      <svg className="gk-fig" viewBox={`0 0 288 ${H}`} width={288} height={H} direction="ltr" role="group" aria-label={it.figLabel}>
        <polygon className="tb7-under" points={points(it.T)} />
        {away && <polygon className="tb7-from" points={points(it.P)} />}
        <Piece it={it} pose={pose} onPose={onPose} letters={pieceLetters(Q, it.T, names)} state={state !== 'idle' ? state : on ? 'snapped' : 'idle'} locked={locked} />
        <polygon className="tb7-line" points={points(it.T)} />
        {names.map((t) => <Letter key={t.t} t={t} cls="tb7-top" />)}
      </svg>
    </div>
  );
}
const Ic = ({ d, back }) => <svg viewBox="0 0 20 20" aria-hidden="true" style={back ? { transform: 'scaleX(-1)' } : undefined}>{d.map((x) => <path key={x} d={x} />)}</svg>;
const ROUND = ['M15.5 8.5A6 6 0 1 0 14 14', 'M16 3.5v5h-5'], FLIP = ['M10 2.5v15', 'M7.5 5.5L2.5 15h5z', 'M12.5 5.5l5 9.5h-5z'];

function CoverStep({ it, onPose, onEnd }) {
  const go = (s) => (p) => s.set({ ...p, none: false, moved: true });
  const tool = (s, x) => go(s)(settle(it.P, it.T, bound(it.P, { ...s.value, ...x })));
  return (
    <FigStep
      label={TEXT.label1} init={START} answer={it.answer} check={it.check} keyOf={keyOf(it.P)} once clearNote="all" solved={it.fit ? TEXT.fits : TEXT.cannot}
      onValue={(v) => onPose(it.fit ? v : it.lay)} onEnd={onEnd}
      stage={(s) => (s.locked ? null : (
        <>
          <Stage it={it} pose={s.value} onPose={go(s)} state={s.bad && !s.value.none ? 'bad' : 'idle'} />
          <div className="gk-pc-tools tb7-tools" dir="ltr" role="group" aria-label="סיבוב והיפוך">
            <button type="button" className="gk-pc-btn" aria-label={TEXT.left} onClick={() => tool(s, { turn: s.value.turn - STEP })}><Ic back d={ROUND} /></button>
            <span className="tb7-word" aria-hidden="true">{TEXT.turn}</span>
            <button type="button" className="gk-pc-btn" aria-label={TEXT.right} onClick={() => tool(s, { turn: s.value.turn + STEP })}><Ic d={ROUND} /></button>
            <button type="button" className="gk-pc-btn tb7-flip" onClick={() => tool(s, { flip: !s.value.flip, turn: -s.value.turn })}><Ic d={FLIP} />{TEXT.flip}</button>
          </div>
        </>
      ))}
      render={(s) => !s.locked && <button type="button" aria-pressed={s.value.none} className={`gk-gt-none tb7-none${s.value.none ? (s.bad ? ' is-bad' : ' is-on') : ''}`} onClick={() => s.set({ ...s.value, none: !s.value.none })}>{TEXT.none}</button>}
    />
  );
}
function OrderStep({ it, onEnd }) {
  const { right, check, solved } = it.order;
  return (
    <FigStep
      label={TEXT.label2} ask={TEXT.ask2} init="" answer={right} check={check} once clearNote="all" solved={solved} onEnd={onEnd}
      render={(s) => !s.locked && (
        <>
          <div className="tb7-eq" dir="ltr">
            <Glued text="[[△ABC ≅ △]]" />
            {[0, 1, 2].map((i) => <button key={i} type="button" aria-label={s.value[i] ? `מקום ${i + 1}: ${s.value[i]}, לחיצה מוחקת` : `מקום ${i + 1}: ריק`} className={`tb7-slot${s.value[i] ? ' is-full' : i === s.value.length ? ' is-next' : ''}${s.bad && s.value[i] !== right[i] ? ' is-bad' : ''}`} onClick={() => s.set(s.value.slice(0, i))}>{s.value[i] || ''}</button>)}
          </div>
          <div className="tb7-tray" dir="ltr">{['D', 'E', 'F'].map((l) => <button key={l} type="button" className="tb7-tile" disabled={s.value.includes(l)} onClick={() => s.set((s.value + l).slice(0, 3))}>{l}</button>)}</div>
        </>
      )}
    />
  );
}
function EyeStep({ last, onEnd }) {
  const [res, setRes] = useState(null), box = useRef(null);
  // the frame keeps the card's top in sight; this step has its own drawing, so it comes up whole
  useEffect(() => { const t = setTimeout(() => bringUp(box.current), 330); return () => clearTimeout(t); }, []);
  return (
    <div ref={box}>
      <div className="gk-stage tb7-pair" data-mp-keep="">
        <svg className="gk-fig" viewBox={`0 0 288 ${H2}`} width={288} height={H2} direction="ltr" role="img" aria-label="שני משולשים חופפים, ABC ו-KLM">
          <polygon className="gk-pc-shape" points={points(last.P)} /><polygon className="tb7-line" points={points(last.T)} />
          {last.letters.map((t) => <Letter key={t.t} t={t} cls={'ABC'.includes(t.t) ? 'tb7-in' : ''} />)}
        </svg>
      </div>
      <ChoiceStep step={last.step} res={res} last allGood onEnd={(x) => { setRes(x); onEnd(x); }} />
    </div>
  );
}
export default function LayOver() {
  const [laid, setLaid] = useState({ key: null });
  const view = (it, st) => ({
    title: TEXT.title, lesson: it.lesson,
    head: <><p className="srn-story tb7-story"><Glued text={TEXT.text} /></p>{st[0] && <Stage it={it} pose={laid.key === it.key ? laid.pose : it.lay} state={it.fit ? 'ok' : 'idle'} locked />}</>,
    steps: [
      { kind: 'own', Comp: CoverStep, props: { it, onPose: (pose) => setLaid({ key: it.key, pose }) } },
      ...(it.fit ? [{ kind: 'own', Comp: OrderStep, props: { it } }, { kind: 'own', Comp: EyeStep, props: { last: it.last } }] : [{ kind: 'choice', ...it.last.step }]),
    ],
  });
  return <StepRun makeDeck={makeDeck} view={view} cls="qlp-run tb7 tb7-lay tc-two" />;
}
