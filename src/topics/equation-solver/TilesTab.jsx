'use client';
/* "אריחים" (qtypes es-2-2-e, "אריחים שמבטלים זה את זה"): a chip of tab "תרגול נוסף" in chapter
   "2. כינוס איברים דומים" (mounted by ./ChapterHost.jsx; link ?ch=2. כינוס איברים דומים&sub=תרגול נוסף&type=tiles).
   Step 1: the expression is drawn as tiles (a tall tile per x, a square per 1; positive = light, negative = red).
   Tap a tile, then an opposite tile of the same kind: both vanish and leave a dashed ghost, so nothing moves under
   the finger. Any other pair is a yellow warning (not a try) in a sticky slot that never scrolls the page.
   "בדיקה" says whether a pair is still left (one try) or the board is done (one "ok").
   Step 2 (same card): the student types the expression of what is left.
   It looks and talks like the chapter's own practice (src/topics/new/Engine.jsx: nw-card, nw-tag, fb err,
   feedback-warn nw-warn, step-card done, "הצגת הפתרון" after 3 wrong checks, nw-banner), so mp-runtime plays the
   sounds, counts the answers and nudges an empty "בדיקה". A clean exercise sends two events (step 1 "ok", then
   "win"); a shown step sends nothing. Tile taps and warnings send nothing.
   Logic: ./cancelTiles.js. Styles: src/styles/qt-es-2-2-e.css (classes til-*). */
import React, { useEffect, useRef, useState } from 'react';
import { M, Rich } from '../new/rich';
import {
  tilesDeck, tapPair, checkBoard, pairsToCancel, check, groupLabel, tileMath, tileSpeech, leftText,
  TAG, ASK, SHOWN1, STEP2, WIN, FIN,
} from './cancelTiles';
import '@/styles/qt-es-2-2-e.css';

const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const FADE = 240;   // ms a cancelled pair takes to vanish
const STAGGER = 80; // ms between the pairs "הצגת הפתרון" cancels
const LET_GO = 300; // ms after choosing a tile in which a second tap on it is ignored (a fast double tap keeps it chosen)

function Steps({ steps }) {
  return (
    <div className="nw-sol">
      <div className="nw-sol-t">דרך הפתרון</div>
      <ol className="nw-steps">{steps.map((s, i) => <li key={i}><span><Rich text={s} /></span></li>)}</ol>
    </div>
  );
}

export default function TilesTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = tilesDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [gone, setGone] = useState(() => new Set());     // tiles cancelled (ghosts)
  const [fading, setFading] = useState(() => new Set()); // tiles still vanishing (drawn, not tappable)
  const [sel, setSel] = useState(null);                  // the chosen tile (id) or null
  const [pairs, setPairs] = useState(0);                 // pairs cancelled by the student
  const [msg1, setMsg1] = useState(null);                // step 1's one message slot { kind, text, n }
  const [tries1, setTries1] = useState(0);
  const [board, setBoard] = useState(null);              // null | { kind: 'done', text } | { kind: 'shown' }
  const [val, setVal] = useState('');
  const [msg2, setMsg2] = useState(null);
  const [tries2, setTries2] = useState(0);
  const [end, setEnd] = useState(null);                  // null | 'win' | 'fin' (right after a shown step 1) | 'shown'
  const [said, setSaid] = useState('');
  const [count, setCount] = useState(0);
  const seq = useRef(0);                                 // every message is a new element (the page counts each one)
  const timers = useRef([]);
  const focusTo = useRef(null);
  const chosenAt = useRef(-1e9);
  const cardRef = useRef(null);
  const boardRef = useRef(null);
  const actRef = useRef(null);
  const box = useRef(null);
  const L = ex.L;
  const locked = board != null;
  const live = ex.tiles.filter((t) => !gone.has(t.id));

  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.current.push(t); };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // after a pair vanished with the keyboard, the focus goes to the next tile on the board (never to a ghost)
  useEffect(() => {
    const id = focusTo.current;
    if (id == null) return;
    focusTo.current = null;
    try {
      const el = boardRef.current && boardRef.current.querySelector(`[data-til="${id}"]`);
      if (el) el.focus({ preventScroll: true });
      else if (actRef.current) actRef.current.querySelector('button').focus({ preventScroll: true });
    } catch (e) {}
  });

  // step 2 opens: on a computer the cursor waits in the box (on a phone the keypad opens on a tap)
  useEffect(() => {
    if (!locked || end) return undefined;
    const t = setTimeout(() => {
      try {
        if (fine() && box.current) box.current.focus({ preventScroll: true });
        bring(cardRef.current && cardRef.current.querySelector('.til-act2'));
      } catch (e) {}
    }, 80);
    return () => clearTimeout(t);
  }, [locked]); // eslint-disable-line react-hooks/exhaustive-deps

  // without the site keypad: an element whose bottom is below the window comes into view (nearest)
  function bring(el) {
    if (!el || document.documentElement.classList.contains('kp-open')) return;
    if (el.getBoundingClientRect().bottom > window.innerHeight - 8) {
      try { el.scrollIntoView({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' }); } catch (e) {}
    }
  }
  // a new step-2 message must be seen: with the site keypad open lift it (and "הצגת הפתרון") above the keypad,
  // the answer box kept below the top bar, instant (as TwoLettersTab.jsx); otherwise bring it into view
  function lift() {
    setTimeout(() => {
      try {
        const c = cardRef.current;
        if (!c) return;
        const last = c.querySelector('.til-act2') || c.querySelector('.til-two .feedback-warn, .til-two .fb.err');
        if (!last) return;
        const k = document.querySelector('.kp');
        if (k && document.documentElement.classList.contains('kp-open')) {
          const below = last.getBoundingClientRect().bottom + 12 - k.getBoundingClientRect().top;
          const room = box.current ? box.current.getBoundingClientRect().top - 70 : below;
          const by = Math.min(below, room);
          if (by > 0) window.scrollBy(0, by);
          return;
        }
        bring(last);
      } catch (e) {}
    }, 60);
  }

  /* ── step 1: two taps ───────────────────────────────────────────────── */
  function vanish(ids) {
    setGone((g) => { const n = new Set(g); ids.forEach((i) => n.add(i)); return n; });
    if (still()) return;
    setFading((f) => { const n = new Set(f); ids.forEach((i) => n.add(i)); return n; });
    later(() => setFading((f) => { const n = new Set(f); ids.forEach((i) => n.delete(i)); return n; }), FADE);
  }
  function tap(id) {
    if (locked || gone.has(id)) return;
    // a yellow warning goes away on the next tile tap
    if (msg1 && msg1.kind === 'warn') setMsg1(null);
    if (sel == null) { setSel(id); chosenAt.current = performance.now(); return; }
    if (sel === id) { if (performance.now() - chosenAt.current >= LET_GO) setSel(null); return; }
    const a = ex.tiles[sel], b = ex.tiles[id];
    const r = tapPair(a, b, L);
    setSel(null);
    if (r.ok) {
      vanish([a.id, b.id]);
      setPairs((n) => n + 1);
      setSaid(r.say);
      setMsg1(null);                                     // also the red "a pair is left" message
      let kbd = false;
      try { kbd = [a.id, b.id].some((i) => document.activeElement === boardRef.current.querySelector(`[data-til="${i}"]`)); } catch (e) {}
      if (kbd) {
        const rest = ex.tiles.filter((t) => !gone.has(t.id) && t.id !== a.id && t.id !== b.id);
        const next = rest.find((t) => t.id > id) || rest[0];
        focusTo.current = next ? next.id : -1;
      }
      return;
    }
    setMsg1({ kind: 'warn', text: r.warn, n: ++seq.current });   // nothing vanishes, not a try, no scroll
  }
  function check1() {
    if (locked) return;
    const r = checkBoard(live, L, pairs);
    setSel(null);
    if (r.ok) { setMsg1(null); setBoard({ kind: 'done', text: r.msg }); return; }
    setTries1((n) => n + 1);
    setMsg1({ kind: 'err', text: r.msg, n: ++seq.current });
    setTimeout(() => bring(actRef.current), 60);
  }
  function show1() {
    if (locked) return;
    const ps = pairsToCancel(live);
    setSel(null); setMsg1(null); setBoard({ kind: 'shown' });
    ps.forEach((p, k) => { if (k === 0 || still()) vanish(p); else later(() => vanish(p), k * STAGGER); });
  }

  /* ── step 2: the typed expression ──────────────────────────────────── */
  function type(v) {
    setVal(v);
    if (msg2 && msg2.kind === 'warn') setMsg2(null);
  }
  function verify() {
    if (!locked || end) return;
    const r = check(val, ex);
    if (r.empty) { if (msg2) setMsg2(null); return; }   // nothing typed: the page points at the empty box
    if (r.ok) {
      setMsg2(null);
      if (board.kind === 'done') { setEnd('win'); setCount((n) => n + 1); } else setEnd('fin');
      return;
    }
    if (r.format) {
      setMsg2({ kind: 'warn', text: r.msg, n: ++seq.current });
      try { box.current && box.current.focus(); } catch (e) {}
      lift();
      return;
    }
    setTries2((n) => n + 1);
    setMsg2({ kind: 'err', text: r.msg, n: ++seq.current });
    lift();
  }
  function show2() {
    setVal(ex.answer.replace(/ /g, '')); setMsg2(null); setEnd('shown');
  }

  // a new exercise: its card just under the top bar (never the page top)
  function fresh() {
    timers.current.forEach(clearTimeout); timers.current = [];
    const next = deck.current();
    setEx(next); setGone(new Set()); setFading(new Set()); setSel(null); setPairs(0); setMsg1(null); setTries1(0);
    setBoard(null); setVal(''); setMsg2(null); setTries2(0); setEnd(null); setSaid('');
    setTimeout(() => {
      try {
        const p = cardRef.current && cardRef.current.closest('[role="tabpanel"]');
        if (!p) return;
        const y = Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68);
        if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  const kp = { 'data-kp-mode': 'math' };
  if (L !== 'x') kp['data-kp-var'] = L;
  const over = end != null;
  const right = end === 'win' || end === 'fin';

  const tile = (t) => {
    const look = `til-t is-${t.kind} ${t.s > 0 ? 'is-pos' : 'is-neg'}`;
    // its place in the group: x tiles in a row; unit tiles two high, the bottom one first (they stand on the floor)
    const at = t.kind === 'x' ? { gridColumn: t.i + 1, gridRow: '1 / span 2' } : { gridColumn: Math.floor(t.i / 2) + 1, gridRow: 2 - (t.i % 2) };
    if (gone.has(t.id) && !fading.has(t.id)) return <span key={t.id} className={`til-ghost is-${t.kind}`} style={at} aria-hidden="true" />;
    const face = <M s={tileMath(t, L)} />;
    if (gone.has(t.id)) return <span key={t.id} className={`${look} is-go`} style={at} aria-hidden="true">{face}</span>;
    if (locked) return <span key={t.id} className={`${look} is-lock`} style={at} role="img" aria-label={tileSpeech(t, L)}>{face}</span>;
    return (
      <button key={t.id} type="button" className={`${look}${sel === t.id ? ' is-sel' : ''}`} style={at} data-til={t.id}
        aria-pressed={sel === t.id} aria-label={tileSpeech(t, L)} onClick={() => tap(t.id)}>{face}</button>
    );
  };

  return (
    <>
      <div className={`card nw-card til-card${locked ? ' is-locked' : ''}`} ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">{TAG}</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask til-ask">{ASK}</p>
        <div className="til-q"><M s={ex.question} /></div>

        <div key={ex.n} className="til-board" dir="ltr" ref={boardRef} role="group" aria-label="הלוח">
          {ex.terms.map((tm, g) => (
            <div key={g} className="til-grp">
              <div className="til-tiles">{ex.tiles.filter((t) => t.g === g).map(tile)}</div>
              <div className="til-lab"><M s={groupLabel(ex.terms, g)} /></div>
            </div>
          ))}
          {/* the one live region: what was cancelled, then the count */}
          <p className="til-left" aria-live="polite">
            {said && <span className="til-sr"><Rich text={said} /> </span>}
            {leftText(live.length)}
          </p>
        </div>

        {/* one message slot for step 1: it sticks to the bottom of the window, so a warning is seen without scrolling */}
        {!locked && <div className="til-slot">{msg1 && <div key={msg1.n} className={msg1.kind === 'err' ? 'fb err' : 'feedback-warn nw-warn til-warn'}><Rich text={msg1.text} /></div>}</div>}
        {!locked && (
          <div className="action-row nw-actions til-act" ref={actRef}>
            <button type="button" className="btn bp" onClick={check1}>בדיקה</button>
            {tries1 >= 3 && <button type="button" className="btn nw-show" onClick={show1}>הצגת הפתרון</button>}
          </div>
        )}

        {board && board.kind === 'done' && <div className="step-card done til-strip til-ok"><span className="step-label" style={{ display: 'none' }}>{TAG}</span><Rich text={board.text} /></div>}
        {board && board.kind === 'shown' && <div className="step-card til-strip til-shown">{SHOWN1}</div>}

        {locked && (
          <>
            <p className="til-q2">{STEP2}</p>
            {/* the keypad's scope: the box, its message and the buttons, so "הצגת הפתרון" works in one tap
                with the site keypad open (a tap outside the scope closes the keypad and is swallowed) */}
            <div className="til-two" data-kp-scope="">
              <div className={`ans-row til-eq${right ? ' is-won' : ''}`}>
                <input
                  ref={box} type="text" dir="ltr" className={`til-in${right ? ' ok' : ''}`} value={val} readOnly={over}
                  onChange={(e) => type(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); verify(); } }}
                  maxLength={24} placeholder="הביטוי" aria-label="הביטוי של מה שנשאר על הלוח"
                  autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
                  {...kp}
                />
              </div>
              {msg2 && !over && <div key={msg2.n} className={msg2.kind === 'err' ? 'fb err' : 'feedback-warn nw-warn'}><Rich text={msg2.text} /></div>}
              {!over && (
                <div className="action-row nw-actions til-act2">
                  <button type="button" className="btn bp" data-kp-ok="" onClick={verify}>בדיקה</button>
                  {tries2 >= 3 && <button type="button" className="btn nw-show" onClick={show2}>הצגת הפתרון</button>}
                </div>
              )}
            </div>
            {end === 'fin' && <p className="til-fin">{FIN}</p>}
            {(end === 'fin' || end === 'shown') && <Steps steps={ex.steps} />}
          </>
        )}
      </div>

      {end === 'win' && (
        <div className="banner nw-banner til-win">
          {WIN}
          <div className="til-win-ans"><M s={ex.answer} /></div>
          <button type="button" className="btn bp" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {(end === 'fin' || end === 'shown') && <div className="center nw-go"><button type="button" className="btn bp nw-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button type="button" className="btn nw-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
