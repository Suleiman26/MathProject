'use client';
/* The shared screen of the "find several pairs with two sliders" types (qtypes pr-2-2-e SameQuot, pr-2-3-d FactorGrid).
   ONE step-card (its .step-label names every stats row): the type's own figure, the live readout, two sliders,
   the empty slots that fill, "בדיקה". Every press of "בדיקה" with a new pair is one real check:
   right → the slot fills + `fb ok` (one ok row); the last one → step `done` + banner in the same render (one win);
   wrong → `fb err` (one bad row, keyed per try); a pair found before → a yellow note, not counted.
   `mod` (pure logic) gives: TEXT, makeDeck, question, check, okLine, lesson, SL (two slider specs x / y),
   readout(it, x, y) → [math, math], sub(it, x, y) → Hebrew line or '', slotMath(it, x, y), slotSub(it, x, y), NEED.
   `Figure` draws the live picture from (it, x, y, done). Kit: ./pow-kit.jsx (styles pk-). */
import React, { useEffect, useRef, useState } from 'react';
import { M } from '../new/rich';
import { AGAIN_MS, Glued, Slider, bringUp, countLine, fine, focusQuiet, nb, now, showEnd, toPanel, useClickGuard } from './pow-kit';

const seen = {}; // per type: the idea's own card is shown on the first visit only

export default function PairHunt({ mod, id, cls, Figure }) {
  const { TEXT, SL, NEED } = mod;
  const deck = useRef(null);
  if (!deck.current) deck.current = mod.makeDeck(Math.random, { idea: !seen[id] });
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [x, setX] = useState(SL.x.start);
  const [y, setY] = useState(SL.y.start);
  const [found, setFound] = useState([]);       // [[x, y], …] in the order found
  const [msg, setMsg] = useState(null);         // { kind: 'ok' | 'err' | 'warn', text, seq }
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const last = useRef(null);                    // the last check { at, x, y }
  const endAt = useRef(-1e9);
  const pos = useRef({ x, y });
  const wrap = useRef(null);
  const top = useRef(null);
  const stepRef = useRef(null);
  const msgRef = useRef(null);
  const readRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  pos.current = { x, y };

  useEffect(() => { seen[id] = true; }, [id]);
  const rules = useRef([
    ['.pk-check', () => { const g = last.current; return !!g && now() - g.at < AGAIN_MS && g.x === pos.current.x && g.y === pos.current.y; }],
    ['.pk-next, .pk-other', () => now() - endAt.current < AGAIN_MS],
  ]);
  useClickGuard(wrap, rules);

  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, readRef.current), 160);
    return () => clearTimeout(t);
  }, [msg]);
  useEffect(() => {
    if (!done) return undefined;
    const t = setTimeout(() => { showEnd(stepRef.current, end.current, readRef.current); if (fine()) focusQuiet(next.current); }, 260);
    return () => clearTimeout(t);
  }, [done]);

  const keys = found.map(([a, b]) => `${a}:${b}`);
  function verify() {
    if (done) return;
    const g = last.current;
    if (g && now() - g.at < AGAIN_MS && g.x === x && g.y === y) return;
    last.current = { at: now(), x, y };
    const r = mod.check(it, x, y, keys, tries);
    seq.current += 1;
    if (r.dup) { setMsg({ kind: 'warn', text: TEXT.dup, seq: seq.current }); return; }
    if (r.ok) {
      const all = [...found, [x, y]];
      setFound(all);
      if (all.length >= NEED) {
        setMsg(null);
        endAt.current = now();
        setDone(true);
        setCount((c) => c + 1);
      } else setMsg({ kind: 'ok', text: mod.okLine(it, x, y, r.left), seq: seq.current });
      return;
    }
    setTries((c) => c + 1);
    setMsg({ kind: 'err', text: r.msg, seq: seq.current });
  }
  function move(set, v) {
    if (done) return;
    set(v);
    if (msg && msg.kind !== 'ok') setMsg(null);
  }
  function fresh() {
    endAt.current = now();
    setIt(deck.current());
    setRound((c) => c + 1);
    setX(SL.x.start); setY(SL.y.start); setFound([]);
    setMsg(null); setTries(0); setDone(false);
    last.current = null;
    setTimeout(() => toPanel(top.current), 80);
  }

  const [r1, r2] = mod.readout(it, x, y);
  const sub = mod.sub ? mod.sub(it, x, y) : '';

  return (
    <div className={`pk ${cls}`} ref={wrap}>
      <div className="card pk-card" ref={top}>
        <div className="pk-top">
          <span className="card-t pk-tag">{TEXT.title}</span>
          {count > 0 && <span className="pk-count">{countLine(count)}</span>}
        </div>
        <p className="pk-intro"><Glued text={TEXT.intro} /></p>
        <div key={round}>
          <p className="pk-q"><Glued text={mod.question(it)} /></p>
          <div ref={stepRef} className={`step-card pk-step-card${done ? ' done' : ''}`}>
            <div className="step-label">{TEXT.label}</div>
            <Figure it={it} x={x} y={y} done={done} />
            <p ref={readRef} className="pk-read" dir="ltr" aria-live="polite">
              <M s={nb(r1)} /> <M s={nb(r2)} />
            </p>
            {sub && <p className="pk-sub"><Glued text={sub} /></p>}
            <div className="pk-sls">
              <Slider name={SL.x.name} label={SL.x.label} value={x} min={SL.x.min} max={SL.x.max} disabled={done} onChange={(v) => move(setX, v)} />
              <Slider name={SL.y.name} label={SL.y.label} value={y} min={SL.y.min} max={SL.y.max} disabled={done} onChange={(v) => move(setY, v)} />
            </div>
            <ol className="pk-slots" aria-label={TEXT.label}>
              {Array.from({ length: NEED }, (_, k) => {
                const p = found[k];
                return (
                  <li key={k} className={`pk-slot${p ? ' is-full' : ''}`}>
                    {p ? <M s={nb(mod.slotMath(it, p[0], p[1]))} /> : TEXT.slot(k + 1)}
                    {p && done && mod.slotSub && <span className="pk-diff"><M s={nb(mod.slotSub(it, p[0], p[1]))} /></span>}
                  </li>
                );
              })}
            </ol>
            {!done && (
              <div className="pk-go">
                <button type="button" className="btn bp pk-check" onClick={verify}>{TEXT.check}</button>
              </div>
            )}
            {!done && msg && msg.kind === 'err' && <div key={msg.seq} ref={msgRef} className="fb err pk-fb" aria-live="polite"><Glued text={msg.text} /></div>}
            {!done && msg && msg.kind === 'ok' && <div key={msg.seq} ref={msgRef} className="fb ok pk-fb" aria-live="polite"><Glued text={msg.text} /></div>}
            {!done && msg && msg.kind === 'warn' && <div key={msg.seq} ref={msgRef} className="feedback-warn pk-warn" aria-live="polite">{msg.text}</div>}
          </div>
        </div>
      </div>

      {done && (
        <div className="banner pk-banner" ref={end}>
          <p className="pk-lesson"><Glued text={`${TEXT.win} ${mod.lesson(it, found)}`} /></p>
          <button type="button" className="btn bp pk-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {!done && (
        <div className="center pk-skip">
          <button type="button" className="btn pk-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
