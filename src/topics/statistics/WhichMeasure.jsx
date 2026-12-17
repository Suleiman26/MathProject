'use client';
/* "איזה מדד עונה?" (qtypes st-2-5-f): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים", group "טווח" (the
   last unit; the type mixes all four measures; list ./more.jsx; link …&type=st-2-5-f). ONE own step (frame kind
   'own'): four numbered question cards and four boxes (שכיח, ממוצע, חציון, טווח), each box a big button; a placed
   question shows as its number inside the box and the box name on its card. Input: drag a card onto a box (mouse: the
   whole card; touch: its grip only, touch-action none on the grip, so the page still scrolls), or tap a card and then a
   box (the next unplaced card is chosen by itself); keyboard = the same buttons. "בדיקה" with all four placed = one
   stats row: all right → the step-card turns "done" (+ banner); else the wrong cards turn red, the right ones lock
   green, a NEW fb err holds a line per wrong card (what the CHOSEN measure answers). Not all placed / a box before a
   card → a yellow note (not counted). 3 wrong → "הצגת התשובה". Double taps: "בדיקה" again within 400ms with the same
   places = the same try; "הצגת התשובה" ignores taps for 400ms after it appears (window capture listener).
   Frame: ./more-run.jsx. Logic: ./which-measure.js. Styles: src/styles/qt-st-2-5-f.css (smq-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-st-2-5-f.css';
import StepRun, { RUN_TEXT } from './more-run';
import { Glued, bringUp, now, AGAIN_MS } from './more-ui';
import { makeDeck, check, MEASURES, NAME, TEXT, lesson } from './which-measure';

function SortStep({ it, onEnd }) {
  const n = it.qs.length;
  const [placed, setPlaced] = useState(() => Array(n).fill(null));
  const [sel, setSel] = useState(0);
  const [lock, setLock] = useState(() => Array(n).fill(false));
  const [bad, setBad] = useState(() => Array(n).fill(false));
  const [status, setStatus] = useState('open');
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(null); // { kind: 'err' | 'warn', lines, seq }
  const [ghost, setGhost] = useState(null); // { i, x, y, over }
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const live = useRef('');
  const wrap = useRef(null);
  const msgRef = useRef(null);
  const drag = useRef(null); // { i, id, x0, y0, moved }
  const justDragged = useRef(false);
  live.current = placed.join('|');

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.smq-check, .smq-show');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const k = now(), g = again.current;
      const block = t.classList.contains('smq-check') ? !!g && k - g.at < AGAIN_MS && g.v === live.current : k - showAt.current < AGAIN_MS;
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
  const say = (kind, lines) => { seq.current += 1; setMsg({ kind, lines, seq: seq.current }); };
  function choose(i) {
    if (justDragged.current) { justDragged.current = false; return; }
    if (open && !lock[i]) { setSel(i); if (msg && msg.kind === 'warn') setMsg(null); }
  }
  function put(i, m) {
    const p = placed.slice(); p[i] = m;
    setPlaced(p);
    setBad((b) => b.map((x, k) => (k === i ? false : x)));
    if (msg && msg.kind === 'warn') setMsg(null);
    let nx = null;
    for (let d = 1; d <= n; d++) { const j = (i + d) % n; if (p[j] === null && !lock[j]) { nx = j; break; } }
    setSel(nx);
  }
  function place(m) {
    if (!open) return;
    if (sel === null) { say('warn', [TEXT.pickFirst]); return; }
    put(sel, m);
  }
  function verify() {
    if (!open) return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === live.current) return;
    if (placed.some((x) => x === null)) { say('warn', [TEXT.all]); setSel(placed.findIndex((x) => x === null)); return; }
    const r = check(it, placed);
    setLock(r.ok);
    if (r.ok.every(Boolean)) { setMsg(null); setSel(null); setStatus('done'); onEnd('done'); return; }
    again.current = { at: now(), v: live.current };
    if (tries + 1 === 3) showAt.current = now();
    setTries((x) => x + 1);
    setBad(r.ok.map((x) => !x));
    setSel(r.ok.findIndex((x) => !x));
    say('err', r.msgs);
  }
  function show() {
    if (!open || now() - showAt.current < AGAIN_MS) return;
    setPlaced(it.qs.map((q) => q.m)); setBad(Array(n).fill(false)); setSel(null); setMsg(null);
    setStatus('shown'); onEnd('shown');
  }

  /* drag: mouse from the whole card, touch / pen only from the grip */
  const boxAt = (x, y) => {
    const el = document.elementFromPoint(x, y);
    const b = el && el.closest && el.closest('.smq-box');
    return b && wrap.current && wrap.current.contains(b) ? b.dataset.m : null;
  };
  function down(e, i, fromGrip) {
    if (!open || lock[i]) return;
    if (e.pointerType === 'mouse' ? e.button !== 0 : !fromGrip) return;
    drag.current = { i, id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false, grip: fromGrip };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) {}
    if (fromGrip) e.stopPropagation();
  }
  function move(e) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 6) return;
    d.moved = true;
    setGhost({ i: d.i, x: e.clientX, y: e.clientY, over: boxAt(e.clientX, e.clientY) });
  }
  function up(e) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setGhost(null);
    if (!d.moved) { if (d.grip) choose(d.i); return; }
    justDragged.current = true;
    setTimeout(() => { justDragged.current = false; }, 0);
    const m = boxAt(e.clientX, e.clientY);
    if (m && open) put(d.i, m);
  }
  const cancel = () => { drag.current = null; setGhost(null); };
  const state = (i) => (status === 'done' || lock[i] ? ' is-ok' : bad[i] ? ' is-bad' : '') + (open && sel === i ? ' is-sel' : '');
  const handlers = (i, grip) => ({
    onPointerDown: (e) => down(e, i, grip), onPointerMove: move, onPointerUp: up, onPointerCancel: cancel,
  });

  return (
    <div className={`step-card smq-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' stn-was-shown' : ''}${ghost ? ' is-dragging' : ''}`} ref={wrap}>
      <div className="step-label smq-label">{TEXT.label}</div>
      {open && <p className="srn-ask smq-ask">{TEXT.ask}</p>}
      <ol className="smq-cards">
        {it.qs.map((q, i) => (
          <li key={q.id} className={`smq-li${ghost && ghost.i === i ? ' is-lifted' : ''}`}>
            <button
              type="button" className={`smq-card${state(i)}`} disabled={!open || lock[i]} onClick={() => choose(i)}
              aria-pressed={open && sel === i} {...handlers(i, false)}
            >
              <span className="smq-num">{i + 1}</span>
              <span className="smq-text">{q.text}</span>
              <span className={`smq-at${placed[i] === null ? ' is-empty' : ''}`}>{placed[i] === null ? '?' : NAME[placed[i]]}</span>
            </button>
            {open && !lock[i]
              ? <span className="smq-grip" aria-hidden="true" title={TEXT.grip} {...handlers(i, true)}><i /><i /><i /><i /><i /><i /></span>
              : <span className="smq-grip is-off" aria-hidden="true" />}
          </li>
        ))}
      </ol>
      <div className={`smq-boxes${open && sel !== null ? ' is-placing' : ''}`} role="group" aria-label="המדדים">
        {MEASURES.map((m) => (
          <button
            type="button" key={m.key} data-m={m.key} className={`smq-box${ghost && ghost.over === m.key ? ' is-over' : ''}`}
            disabled={!open} onClick={() => place(m.key)}
            aria-label={open && sel !== null ? `${m.name}: שאלה ${sel + 1}` : m.name}
          >
            <span className="smq-name">{m.name}</span>
            <span className="smq-pins" dir="ltr">
              {placed.map((p, i) => (p === m.key ? <span key={i} className={`smq-pin${state(i)}`}>{i + 1}</span> : null))}
            </span>
          </button>
        ))}
      </div>
      {ghost && (
        <div className="smq-ghost" style={{ left: ghost.x, top: ghost.y }} aria-hidden="true">
          <span className="smq-num">{ghost.i + 1}</span><span className="smq-gtext">{it.qs[ghost.i].text}</span>
        </div>
      )}
      {open && (
        <div className={`stn-go${tries >= 3 ? ' has-show' : ''}`}>
          <button type="button" className="btn bp stn-check smq-check" onClick={verify}>{RUN_TEXT.check}</button>
          {tries >= 3 && <button type="button" className="btn stn-show smq-show" onClick={show}>{RUN_TEXT.show}</button>}
        </div>
      )}
      {msg && (
        <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err stn-fb' : 'feedback-warn stn-warn'}>
          {msg.lines.map((ln, k) => <p className="stn-fb-ln" key={k}><Glued text={ln} /></p>)}
        </div>
      )}
      {status === 'done' && <div className="stn-solved smq-solved"><span className="stn-tick" aria-hidden="true">✓</span><p className="srn-solved-ln">{TEXT.solved}</p></div>}
    </div>
  );
}

export default function WhichMeasure() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="smq"
      view={(it) => ({
        title: TEXT.title,
        head: null,
        steps: [{ kind: 'own', Comp: SortStep, props: { it } }],
        lesson,
      })}
    />
  );
}
