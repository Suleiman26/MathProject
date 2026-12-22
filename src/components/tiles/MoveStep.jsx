'use client';
/* Shared step "tap a tile and the expression answers at once" (qtypes TL2a: ea-2-1-f, pr-4-2-f), a StepRun step
   { kind: 'own', Comp: MoveStep, props: { it, rules, text } }. The sister of ./TileStep.jsx (there nothing moves before
   "בדיקה"; here the reaction of the expression IS the lesson, and there are many orders but one end).
   Tap + keyboard only, no drag (Fable 2026-12-22). rules.picks 1: one tap on a tile is the move; 2: tap a piece, then
   its partner. A right move changes the expression, no message and no stats row. A wrong move changes nothing: a NEW
   fb err (one row, the .step-label names it); the same wrong move again = the same try, its message as a yellow note.
   The end: by itself, or (rules.early) by the finish button, whose press too early is a wrong try with its reason.
   Then the step-card turns "done" (one row). 3 wrong → "הצגת התשובה" (nothing sent).
   onEnd({ ok, said }): said = the last state, so the next step can speak about the student's own moves (st[i].said).
   Double taps: the same button again within 400ms is dropped, and so is every tap 400ms after the step appears or after
   a pair left (the pieces slide under the finger). No window guard is needed as in TileStep: mp-runtime counts a repeated
   press only on a "בדיקה" button, and there is none here.
   Everything is drawn from the DATA of rules.view (./move-core.js), left to right. Styles: src/styles/qt-move.css
   (mvs-) + the tiles of src/styles/qt-pr-tiles.css (ptt-tile, ptt-tray). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-tiles.css';
import '@/styles/qt-move.css';
import { AGAIN_MS, Glued, bringUp, now } from '@/topics/statistics/more-ui';
import { M } from '@/topics/new/rich';
import { Root } from '@/components/Root';
import { endOf, tryKey } from './move-core.js';

const FINISH = '#finish';

/** text: { label, ask, finish?, show, tray? } */
export default function MoveStep({ it, rules, text, onEnd }) {
  const [state, setState] = useState(() => rules.start(it));
  const [sel, setSel] = useState(null);         // picks 2: the piece tapped first
  const [red, setRed] = useState([]);           // the pieces of the last wrong move
  const [msg, setMsg] = useState(null);         // { kind: 'err' | 'warn', text, seq }
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState('open'); // open | done | shown
  const seq = useRef(0);
  const seen = useRef(new Set());
  const last = useRef({ id: null, t: -1e9 });
  const quiet = useRef(-1e9);                   // no taps for a moment after this time
  const showAt = useRef(-1e9);
  const byKey = useRef(false);
  const wrap = useRef(null);
  const board = useRef(null);
  const msgRef = useRef(null);
  const open = status === 'open';
  const view = rules.view(state, it);
  const long = view.long ?? view.line.length > 5; // three things out and more: a smaller line on a narrow phone

  useEffect(() => { quiet.current = now(); }, []);
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, board.current), 160);
    return () => clearTimeout(t);
  }, [msg]);
  // keyboard: the piece that was pressed left the line → the next one that can be pressed
  useEffect(() => {
    if (!byKey.current || !open || !wrap.current || wrap.current.contains(document.activeElement)) return;
    const b = wrap.current.querySelector('.mvs-tap:not(:disabled), .mvs-finish');
    if (b) b.focus({ preventScroll: true });
  }, [state, open]);

  const again = (id) => { // a double tap (or a tap that was meant for the step before)
    const t = now(), same = last.current.id === id && t - last.current.t < AGAIN_MS;
    if (same || t - quiet.current < AGAIN_MS) return true;
    last.current = { id, t };
    return false;
  };
  function wrong(tx, ids) {
    const k = tryKey(state, ids, tx);           // one try per set of pieces
    seq.current += 1;
    setRed(ids);
    if (seen.current.has(k)) { setMsg({ kind: 'warn', text: tx, seq: seq.current }); return; }
    seen.current.add(k);
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    setMsg({ kind: 'err', text: tx, seq: seq.current });
  }
  function end(kind, s) { setMsg(null); setRed([]); setSel(null); setStatus(kind); onEnd({ ok: kind === 'done', said: s }); }
  function tap(id, e) {
    if (!open || again(id)) return;
    byKey.current = e.detail === 0;
    let ids = [id];
    if (rules.picks === 2) {
      setRed([]);
      if (sel === null) { setSel(id); return; }
      setSel(null);
      if (sel === id) return;
      ids = [sel, id];
    }
    const r = rules.move(state, ids, it);
    if (r.err) { wrong(r.err, ids); return; }
    setState(r.state); setRed([]); setMsg(null);
    if (rules.picks === 2) quiet.current = now();
    if (!rules.early && rules.done(r.state, it)) end('done', r.state);
  }
  function finish() {
    if (!open || again(FINISH)) return;
    setSel(null);
    if (rules.done(state, it)) end('done', state); else wrong(rules.early(state, it), []);
  }
  function show() {
    if (!open || tries < 3 || now() - showAt.current < AGAIN_MS) return;
    const s = endOf(rules, state, it);
    setState(s); end('shown', s);
  }

  const press = (p, cls) => (
    <button
      key={p.id} type="button" disabled={!open} aria-label={p.say} aria-pressed={rules.picks === 2 ? sel === p.id : undefined}
      className={`mvs-tap ${cls}${sel === p.id ? ' is-sel' : ''}${red.includes(p.id) ? ' is-red' : ''}`} onClick={(e) => tap(p.id, e)}
    >
      <span className="mvs-face"><M s={p.math} /></span>
    </button>
  );
  const draw = (p) => {
    if (p.root) return <Root row key={p.id} className="mvs-root">{p.root.map(draw)}</Root>;
    if (p.frac) return (
      <span key={p.id} className="mvs-frac nw-fr">{p.frac.map((ps, i) => <span key={i} className="mvs-frow">{ps.map(draw)}</span>)}</span>
    );
    if (p.tap) return press(p, 'mvs-piece');
    return <span key={p.id} className={`mvs-p${p.look ? ` is-${p.look}` : ''}`}><M s={p.math} /></span>;
  };

  return (
    <div className={`step-card mvs${status === 'done' ? ' done' : ''}${status === 'shown' ? ' stn-was-shown' : ''}`} ref={wrap}>
      <div className="step-label">{text.label}</div>
      {open && <p className="srn-ask"><Glued text={text.ask} /></p>}
      <div ref={board} className={`mvs-board is-${status}`} dir="ltr" role="group" aria-label={text.label}>
        {view.lead !== undefined && <span className="mvs-lead">{view.lead ? <M s={view.lead} /> : '\u00a0'}</span>}
        <div className={`mvs-line${long ? ' is-long' : ''}`} aria-live="polite">{view.line.map(draw)}</div>
      </div>
      {open && view.tray && (
        <div className="ptt-tray mvs-tray" dir="ltr" role="group" aria-label={text.tray}>
          {view.tray.map((p) => press(p, 'ptt-tile mvs-tile'))}
        </div>
      )}
      {open && (rules.early || tries >= 3) && (
        <div className="mvs-go">
          {rules.early && <button type="button" className="btn bp mvs-finish" onClick={finish}>{text.finish}</button>}
          {tries >= 3 && <button type="button" className="btn mvs-show" onClick={show}>{text.show}</button>}
        </div>
      )}
      {/* always there while open, so the runtime sees each new message by itself (never one big added node) */}
      {open && (
        <div ref={msgRef}>
          {msg && <div key={`m${msg.seq}`} className={msg.kind === 'warn' ? 'feedback-warn mvs-fb' : 'fb err mvs-fb'} aria-live="polite"><Glued text={msg.text} /></div>}
        </div>
      )}
    </div>
  );
}
