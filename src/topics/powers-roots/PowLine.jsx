'use client';
/* "חזקות על הציר" (qtypes pr-2-6-d): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות", group "6. חזקה שלילית"
   (src/components/MoreTab.jsx via ./more.jsx Ch2More; link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-6-d).
   ONE step-card "מקמו את החזקות על הציר" (its .step-label names the stats rows): a tray of five power chips, the main
   axis 0–8 and under it the piece 0–1 magnified (a funnel joins them; ticks in eighths). Drag a chip to its place, or
   tap a chip and then the place (every tick is a button: keyboard too). Each drop is ONE check: right → the chip
   stands above its tick on a stem (labels never on the line; neighbours alternate heights) + `fb ok`; the fifth →
   step `done` + banner in the same render; wrong → `fb err` (keyed per try), the chip stays in the tray.
   A place tapped with no chip chosen → a yellow note (not counted). Logic: ./pow-line.js.
   Styles: src/styles/qt-pr-2-6-d.css (pnl-) + the kit's qt-pr-2-kit.css (pk-). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-2-6-d.css';
import { M } from '../new/rich';
import { AGAIN_MS, Glued, bringUp, countLine, fine, focusQuiet, nb, now, showEnd, toPanel, useClickGuard } from './pow-kit';
import { TICKS, TEXT, makeDeck, check, lesson, question, pw, snap, placeVal, fmt, val } from './pow-line';

const pct = (i) => `${(i / TICKS) * 100}%`;
const IDX = Array.from({ length: TICKS + 1 }, (_, i) => i);
let ideaShown = false;

/* one axis: the line, ticks + labels under it, the placed chips above it on stems, the drop preview, the tap spots */
function Axis({ where, bandRef, lineRef, placed, over, arming, onSpot, dots, done }) {
  const here = Object.entries(placed).filter(([, p]) => p.where === where);
  return (
    <div className={`pnl-band pnl-${where === 'm' ? 'main' : 'lens'}`} ref={bandRef}>
      <div className="pnl-line" ref={lineRef}>
        {where === 'm' && <span className="pnl-tint" style={{ width: pct(1) }} />}
        {IDX.map((i) => (
          <span key={i} className={`pnl-tick${where === 'l' && i % 2 ? ' is-minor' : ''}`} style={{ left: pct(i) }}>
            <span className="pnl-lab">{where === 'm' || i === 0 || i === TICKS ? (where === 'm' ? i : i / TICKS) : <M s={fmt(placeVal('l', i))} />}</span>
          </span>
        ))}
        {dots && dots.map((v) => <span key={v} className="pnl-dot" style={{ left: `${(v / TICKS) * 100}%` }} />)}
        {here.map(([e, p]) => (
          <span key={e} className={`pnl-mk lv${p.i % 2}${done ? ' is-done' : ''}`} style={{ left: pct(p.i) }}>
            <span className="pnl-tag"><M s={nb(pw(Number(e)))} /></span>
          </span>
        ))}
        {over && over.where === where && <span className="pnl-prev" style={{ left: pct(over.i) }} />}
        {!done && IDX.map((i) => (
          <button
            key={i} type="button" className="pnl-spot" style={{ left: pct(i) }} tabIndex={arming ? 0 : -1}
            aria-label={TEXT.spot(where, i)} onClick={() => onSpot(where, i)}
          />
        ))}
      </div>
    </div>
  );
}

export default function PowLine() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [placed, setPlaced] = useState({});     // { e: { where, i } } — right places only
  const [sel, setSel] = useState(null);         // the chosen chip (exponent) or null
  const [drag, setDrag] = useState(null);       // { e, x, y, over }
  const [msg, setMsg] = useState(null);         // { kind: 'ok' | 'err' | 'warn', text, seq }
  const [done, setDone] = useState(false);
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const miss = useRef({});                      // wrong drops per chip on this exercise: the value shows from the 2nd
  const press = useRef(null);                   // the pointer on a chip { e, x, y, id, moved }
  const noClick = useRef(false);
  const lastPut = useRef(-1e9);
  const endAt = useRef(-1e9);
  const wrap = useRef(null);
  const top = useRef(null);
  const stepRef = useRef(null);
  const msgRef = useRef(null);
  const axesRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  const mBand = useRef(null); const mLine = useRef(null);
  const lBand = useRef(null); const lLine = useRef(null);

  useEffect(() => { ideaShown = true; }, []);
  const rules = useRef([
    ['.pnl-spot', () => now() - lastPut.current < AGAIN_MS],
    ['.pk-next, .pk-other', () => now() - endAt.current < AGAIN_MS],
  ]);
  useClickGuard(wrap, rules);

  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, axesRef.current), 160);
    return () => clearTimeout(t);
  }, [msg]);
  useEffect(() => {
    if (!done) return undefined;
    const t = setTimeout(() => { showEnd(stepRef.current, end.current, axesRef.current); if (fine()) focusQuiet(next.current); }, 260);
    return () => clearTimeout(t);
  }, [done]);

  function put(e, where, i) {
    if (done || e === null || placed[e] !== undefined) return;
    lastPut.current = now();
    const r = check(e, where, i, miss.current[e] || 0);
    if (!r.ok) miss.current[e] = (miss.current[e] || 0) + 1;
    seq.current += 1;
    setSel(null);
    if (r.ok) {
      const all = { ...placed, [e]: { where, i } };
      setPlaced(all);
      if (Object.keys(all).length === it.es.length) {
        setMsg(null); endAt.current = now(); setDone(true); setCount((c) => c + 1);
      } else setMsg({ kind: 'ok', text: r.msg, seq: seq.current });
      return;
    }
    setMsg({ kind: 'err', text: r.msg, seq: seq.current });
  }
  function onSpot(where, i) {
    if (sel === null) { seq.current += 1; setMsg({ kind: 'warn', text: TEXT.pick, seq: seq.current }); return; }
    put(sel, where, i);
  }

  /* dragging a chip: pointer capture on the chip; the place under the finger snaps to the nearest tick */
  function overAt(x, y) {
    for (const [where, band, line] of [['m', mBand, mLine], ['l', lBand, lLine]]) {
      if (!band.current || !line.current) continue;
      const r = band.current.getBoundingClientRect();
      if (y < r.top - 16 || y > r.bottom + 16 || x < r.left - 24 || x > r.right + 24) continue;
      const l = line.current.getBoundingClientRect();
      return { where, i: snap((x - l.left) / l.width) };
    }
    return null;
  }
  function down(ev, e) {
    if (done || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
    press.current = { e, x: ev.clientX, y: ev.clientY, id: ev.pointerId, moved: false };
    try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch (err) {}
  }
  function move(ev) {
    const p = press.current;
    if (!p || p.id !== ev.pointerId) return;
    if (!p.moved && Math.hypot(ev.clientX - p.x, ev.clientY - p.y) < 7) return;
    p.moved = true;
    setDrag({ e: p.e, x: ev.clientX, y: ev.clientY, over: overAt(ev.clientX, ev.clientY) });
  }
  function up(ev) {
    const p = press.current;
    if (!p || p.id !== ev.pointerId) return;
    press.current = null;
    if (!p.moved) return;
    noClick.current = true;
    setTimeout(() => { noClick.current = false; }, 0);
    setDrag(null);
    const o = overAt(ev.clientX, ev.clientY);
    if (o) put(p.e, o.where, o.i);
  }
  function cancel() { press.current = null; setDrag(null); }
  function tapChip(e) {
    if (noClick.current || done) return;
    setSel((s) => (s === e ? null : e));
    if (msg && msg.kind === 'warn') setMsg(null);
  }

  function fresh() {
    endAt.current = now();
    setIt(deck.current());
    setRound((c) => c + 1);
    miss.current = {};
    setPlaced({}); setSel(null); setDrag(null); setMsg(null); setDone(false);
    setTimeout(() => toPanel(top.current), 80);
  }

  const tray = it.es.filter((e) => placed[e] === undefined);
  // powers placed in the magnifier leave a small dot in the 0–1 piece of the main axis (value on the 0–8 scale)
  const dots = Object.entries(placed).filter(([, p]) => p.where === 'l').map(([e]) => { const v = val(Number(e)); return v.n / v.d; });
  const over = drag ? drag.over : null;
  const arming = sel !== null;

  return (
    <div className="pk pnl" ref={wrap} onKeyDown={(x) => { if (x.key === 'Enter' && x.repeat) x.preventDefault(); }}>
      <div className="card pk-card" ref={top}>
        <div className="pk-top">
          <span className="card-t pk-tag">{TEXT.title}</span>
          {count > 0 && <span className="pk-count">{countLine(count)}</span>}
        </div>
        <p className="pk-intro"><Glued text={TEXT.intro} /></p>
        <div key={round}>
          <p className="pk-q"><Glued text={question()} /></p>
          <div ref={stepRef} className={`step-card pk-step-card${done ? ' done' : ''}`}>
            <div className="step-label">{TEXT.label}</div>
            {!done && (
              <div className="pnl-tray" role="group" aria-label={TEXT.tray}>
                {tray.map((e) => (
                  <button
                    key={e} type="button" aria-pressed={sel === e}
                    className={`pnl-chip${sel === e ? ' is-sel' : ''}${drag && drag.e === e ? ' is-lifted' : ''}`}
                    onPointerDown={(ev) => down(ev, e)} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}
                    onClick={() => tapChip(e)}
                  >
                    <M s={nb(pw(e))} />
                  </button>
                ))}
              </div>
            )}
            <div className={`pnl-axes${arming ? ' is-arming' : ''}${drag ? ' is-dragging' : ''}`} ref={axesRef} dir="ltr">
              <Axis where="m" bandRef={mBand} lineRef={mLine} placed={placed} over={over} arming={arming} onSpot={onSpot} dots={dots} done={done} />
              <svg className="pnl-zoom" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
                <polygon points="0,0 12.5,0 100,40 0,40" />
                <line x1="0" y1="0" x2="0" y2="40" vectorEffect="non-scaling-stroke" />
                <line x1="12.5" y1="0" x2="100" y2="40" vectorEffect="non-scaling-stroke" />
              </svg>
              <Axis where="l" bandRef={lBand} lineRef={lLine} placed={placed} over={over} arming={arming} onSpot={onSpot} done={done} />
              <p className="pnl-cap" dir="rtl">{TEXT.lens}</p>
            </div>
            {!done && msg && msg.kind === 'err' && <div key={msg.seq} ref={msgRef} className="fb err pk-fb" aria-live="polite"><Glued text={msg.text} /></div>}
            {!done && msg && msg.kind === 'ok' && <div key={msg.seq} ref={msgRef} className="fb ok pk-fb" aria-live="polite"><Glued text={msg.text} /></div>}
            {!done && msg && msg.kind === 'warn' && <div key={msg.seq} ref={msgRef} className="feedback-warn pk-warn" aria-live="polite">{msg.text}</div>}
          </div>
        </div>
      </div>

      {done && (
        <div className="banner pk-banner" ref={end}>
          <p className="pk-lesson"><Glued text={`${TEXT.win} ${lesson(it.es)}`} /></p>
          <button type="button" className="btn bp pk-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {!done && (
        <div className="center pk-skip">
          <button type="button" className="btn pk-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
      {drag && (
        <span className="pnl-ghost" style={{ left: drag.x, top: drag.y }} aria-hidden="true"><M s={nb(pw(drag.e))} /></span>
      )}
    </div>
  );
}
