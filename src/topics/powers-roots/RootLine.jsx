'use client';
/* "שורש על הציר" (qtypes pr-4-1-d): a chip of tab "תרגול נוסף" in chapter "4. שורשים", group "א. שורשים מדויקים"
   (src/components/MoreTab.jsx via ./more.jsx Ch4More; link ?ch=4. שורשים&sub=תרגול נוסף&type=pr-4-1-d).
   PowLine's look (pr-2-6-d): the main axis 2…10 (labels under the line, placed roots above it on stems), a funnel
   from the chosen piece [a, a+1] to the magnified line in tenths. ONE step-card "מקמו את השורש על הציר" (its
   .step-label names every stats row); two roots per card, one at a time. Tap a piece of the main axis → it opens in
   the magnifier (not a check). In the magnifier drag the point or tap the line (snaps to a tenth), − / + move it by
   a tenth (arrow keys on the line too). "בדיקה" = one check; the square of the point is always shown: right →
   `fb ok` and the root stays on the main axis; the second right → step `done` + banner in the same render (no
   fb ok); wrong → a NEW `fb err` per try; 3 wrong → "הצגת התשובה" places it (not counted; the card ends in an end
   card). Roots only via the shared <Root> (M). Double taps: kit window capture guard (same point twice within
   400ms = one try). Logic: ./root-line.js. Styles: src/styles/qt-pr-4-1-d.css (prl-) + the kit (pk-). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-4-1-d.css';
import { M } from '../new/rich';
import { AGAIN_MS, Glued, bringUp, countLine, fine, focusQuiet, nb, now, showEnd, toPanel, useClickGuard } from './pow-kit';
import { AMIN, AMAX, TEXT, makeDeck, check, ask, lesson, tenth, between, nearest } from './root-line';

const SPAN = AMAX - AMIN;
const SEGS = Array.from({ length: SPAN }, (_, i) => AMIN + i);
const MAIN = Array.from({ length: SPAN + 1 }, (_, i) => AMIN + i);
const TEN = Array.from({ length: 11 }, (_, j) => j);
const mainPct = (v) => `${((v - AMIN) / SPAN) * 100}%`;
let ideaShown = false;

export default function RootLine() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [idx, setIdx] = useState(0);
  const [seg, setSeg] = useState(null);
  const [P, setP] = useState(null);
  const [placed, setPlaced] = useState([]); // [{ n, P, shown }]
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(null); // { kind: 'ok' | 'err' | 'warn' | 'shown', text, seq }
  const [status, setStatus] = useState('open'); // open | done | end
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const last = useRef(null);
  const showAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const posP = useRef(P);
  const drag = useRef(null);
  const wrap = useRef(null);
  const top = useRef(null);
  const stepRef = useRef(null);
  const axesRef = useRef(null);
  const lensLine = useRef(null);
  const msgRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  posP.current = P;

  useEffect(() => { ideaShown = true; }, []);
  const rules = useRef([
    ['.prl-check', () => { const g = last.current; return !!g && now() - g.at < AGAIN_MS && g.P === posP.current; }],
    ['.pk-show', () => now() - showAt.current < AGAIN_MS],
    ['.pk-next, .pk-other', () => now() - endAt.current < AGAIN_MS],
  ]);
  useClickGuard(wrap, rules);

  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, axesRef.current), 160);
    return () => clearTimeout(t);
  }, [msg]);
  useEffect(() => {
    if (status === 'open') return undefined;
    const t = setTimeout(() => { showEnd(stepRef.current, end.current, axesRef.current); if (fine()) focusQuiet(next.current); }, 260);
    return () => clearTimeout(t);
  }, [status]);

  const n = it.ns[idx];
  const open = status === 'open';

  function pickSeg(a) {
    if (!open) return;
    if (a !== seg) { setSeg(a); setP(null); }
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function setJ(j) { if (!open || seg === null) return; setP(10 * seg + Math.max(0, Math.min(10, j))); if (msg && msg.kind === 'warn') setMsg(null); }
  function nudge(d) { if (seg === null) return; setJ(P === null ? 5 : P - 10 * seg + d); }
  const jAt = (clientX) => {
    const r = lensLine.current.getBoundingClientRect();
    return Math.round(((clientX - r.left) / r.width) * 10);
  };
  function down(ev) {
    if (!open || seg === null || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
    drag.current = { id: ev.pointerId };
    try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch (e) {}
    setJ(jAt(ev.clientX));
  }
  function move(ev) { if (drag.current && drag.current.id === ev.pointerId) setJ(jAt(ev.clientX)); }
  function up(ev) { if (drag.current && drag.current.id === ev.pointerId) drag.current = null; }
  function keys(ev) {
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') { ev.preventDefault(); nudge(1); }
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') { ev.preventDefault(); nudge(-1); }
  }

  function finishRoot(entry, ok) {
    const all = [...placed, entry];
    setPlaced(all);
    setTries(0); setSeg(null); setP(null); last.current = null;
    if (idx === 0) { setIdx(1); return; }
    endAt.current = now();
    if (ok && all.every((e) => !e.shown)) { setMsg(null); setStatus('done'); setCount((c) => c + 1); } else setStatus('end');
  }
  function verify() {
    if (!open) return;
    seq.current += 1;
    if (P === null) { setMsg({ kind: 'warn', text: seg === null ? TEXT.pickSeg : TEXT.pickPt, seq: seq.current }); return; }
    const g = last.current;
    if (g && now() - g.at < AGAIN_MS && g.P === P) return;
    last.current = { at: now(), P };
    const r = check(n, P, seg);
    if (r.ok) {
      if (idx === 0 || placed.some((e) => e.shown)) setMsg({ kind: 'ok', text: r.msg, seq: seq.current });
      finishRoot({ n, P, shown: false }, true);
      return;
    }
    if (tries + 1 === 3) showAt.current = now();
    setTries((t) => t + 1);
    setMsg({ kind: 'err', text: r.msg, seq: seq.current });
  }
  function show() {
    if (!open || tries < 3 || now() - showAt.current < AGAIN_MS) return;
    showAt.current = now();
    const Q = nearest(n);
    seq.current += 1;
    setMsg({ kind: 'shown', text: `התשובה: ${between(n, Q)}`, seq: seq.current });
    finishRoot({ n, P: Q, shown: true }, false);
  }
  function fresh() {
    endAt.current = now();
    setIt(deck.current());
    setRound((c) => c + 1);
    setIdx(0); setSeg(null); setP(null); setPlaced([]); setTries(0); setMsg(null); setStatus('open');
    last.current = null; showAt.current = -1e9;
    setTimeout(() => toPanel(top.current), 80);
  }

  const x1 = seg === null ? 0 : ((seg - AMIN) / SPAN) * 100;
  const x2 = seg === null ? 0 : ((seg + 1 - AMIN) / SPAN) * 100;
  const done = status === 'done';

  return (
    <div className="pk prl" ref={wrap} onKeyDown={(e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }}>
      <div className="card pk-card" ref={top}>
        <div className="pk-top">
          <span className="card-t pk-tag">{TEXT.title}</span>
          {count > 0 && <span className="pk-count">{countLine(count)}</span>}
        </div>
        <p className="pk-intro"><Glued text={TEXT.intro} /></p>
        <div key={round}>
          <div ref={stepRef} className={`step-card pk-step-card${done ? ' done' : ''}${placed.some((e) => e.shown) ? ' pk-was-shown' : ''}`}>
            <div className="step-label">{TEXT.label}</div>
            {open && <p className="pk-q prl-q" key={`q${idx}`}><Glued text={ask(n, idx)} /></p>}
            <div className={`prl-axes${seg !== null ? ' has-lens' : ''}`} ref={axesRef} dir="ltr">
              <div className="prl-band prl-main">
                <div className="prl-line">
                  {seg !== null && <span className="prl-tint" style={{ left: `${x1}%`, width: `${x2 - x1}%` }} />}
                  {MAIN.map((v) => (
                    <span key={v} className="prl-tick" style={{ left: mainPct(v) }}><span className="prl-lab">{v}</span></span>
                  ))}
                  {placed.map((e, i) => (
                    <span key={e.n} className={`prl-mk lv${i % 2}${e.shown ? ' is-shown' : ''}`} style={{ left: mainPct(e.P / 10) }}>
                      <span className="prl-tag"><M s={`√${e.n}`} /></span>
                    </span>
                  ))}
                  {open && SEGS.map((a) => (
                    <button
                      key={a} type="button" className={`prl-seg${seg === a ? ' is-on' : ''}`} aria-pressed={seg === a}
                      style={{ left: mainPct(a), width: `${100 / SPAN}%` }} aria-label={TEXT.seg(a)} onClick={() => pickSeg(a)}
                    />
                  ))}
                </div>
              </div>
              {seg !== null && open && (
                <>
                  <svg className="prl-zoom" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
                    <polygon points={`${x1},0 ${x2},0 100,40 0,40`} />
                    <line x1={x1} y1="0" x2="0" y2="40" vectorEffect="non-scaling-stroke" />
                    <line x1={x2} y1="0" x2="100" y2="40" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <div className="prl-band prl-lens">
                    <div
                      className="prl-line prl-lensline" ref={lensLine} role="slider" tabIndex={0}
                      aria-label={TEXT.lens(seg)} aria-valuemin={seg} aria-valuemax={seg + 1}
                      aria-valuenow={P === null ? undefined : P / 10} aria-valuetext={P === null ? undefined : tenth(P)}
                      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={keys}
                    >
                      {TEN.map((j) => (
                        <span key={j} className={`prl-tick${j % 5 ? ' is-minor' : ''}`} style={{ left: `${j * 10}%` }}>
                          <span className={`prl-lab${j % 2 ? ' is-odd' : ''}`}>{tenth(10 * seg + j)}</span>
                        </span>
                      ))}
                      {P !== null && (
                        <span className="prl-pt" style={{ left: `${(P - 10 * seg) * 10}%` }}>
                          <span className="prl-pttag">{tenth(P)}</span>
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="prl-cap" dir="rtl">{TEXT.lens(seg)}</p>
                </>
              )}
            </div>
            {open && seg === null && <p className="prl-hint">{TEXT.pickSeg}</p>}
            {open && seg !== null && (
              <div className="prl-ctl">
                <div className="prl-nudge" dir="ltr">
                  <button type="button" className="btn pk-step" onClick={() => nudge(-1)} aria-label={TEXT.less} disabled={P !== null && P <= 10 * seg}>−</button>
                  <span className="prl-chosen" dir="rtl">{TEXT.chosen} <b dir="ltr">{P === null ? '?' : tenth(P)}</b></span>
                  <button type="button" className="btn pk-step" onClick={() => nudge(1)} aria-label={TEXT.more} disabled={P !== null && P >= 10 * seg + 10}>+</button>
                </div>
                <div className={`pk-go${tries >= 3 ? ' has-show' : ''}`}>
                  <button type="button" className="btn bp pk-check prl-check" onClick={verify}>{TEXT.check}</button>
                  {tries >= 3 && <button type="button" className="btn pk-show" onClick={show}>{TEXT.show}</button>}
                </div>
              </div>
            )}
            {msg && msg.kind === 'err' && open && <div key={`m${msg.seq}`} ref={msgRef} className="fb err pk-fb" aria-live="polite"><Glued text={msg.text} /></div>}
            {msg && msg.kind === 'ok' && <div key={`m${msg.seq}`} ref={msgRef} className="fb ok pk-fb" aria-live="polite"><Glued text={msg.text} /></div>}
            {msg && msg.kind === 'shown' && <p key={`m${msg.seq}`} ref={msgRef} className="pk-sub prl-shown" aria-live="polite"><Glued text={msg.text} /></p>}
            {msg && msg.kind === 'warn' && open && <div key={`m${msg.seq}`} ref={msgRef} className="feedback-warn pk-warn" aria-live="polite">{msg.text}</div>}
          </div>
        </div>
      </div>

      {done && (
        <div className="banner pk-banner" ref={end}>
          <p className="pk-lesson"><Glued text={`${TEXT.win} ${lesson(placed.map((e) => e.n), placed.map((e) => e.P))}`} /></p>
          <button type="button" className="btn bp pk-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {status === 'end' && (
        <div className="card pk-end" ref={end}>
          <p className="pk-lesson"><Glued text={lesson(placed.map((e) => e.n), placed.map((e) => e.P))} /></p>
          <div className="center"><button type="button" className="btn bp pk-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {open && (
        <div className="center pk-skip">
          <button type="button" className="btn pk-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
