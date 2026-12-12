'use client';
/* "ממיינים ומכנסים" (qtypes es-2-2-d): a chip of tab "תרגול נוסף" in chapter "2. כינוס איברים דומים"
   (mounted by ./ChapterHost.jsx; link ?ch=2. כינוס איברים דומים&sub=תרגול נוסף&type=sort).
   Step 1: mixed term cards (x², x, free numbers, each with its own sign) are sorted into three boxes by
   tapping: a card, then its box (the next card is then chosen by itself). Each box shows its honest live
   sum ("= 4x²" for like cards, "= ?" for mixed ones). "בדיקה" explains the first wrong card only.
   Step 2 (same card): the student types the collected expression in one box.
   It looks and talks like the chapter's own practice (src/topics/new/Engine.jsx: nw-card, nw-tag, fb err,
   feedback-warn nw-warn, step-card done, "הצגת הפתרון" after 3 wrong checks, nw-banner), so mp-runtime
   plays the sounds, counts the answers and nudges an empty "בדיקה". A clean exercise sends two events
   (step 1 "ok", then "win"); a shown step sends nothing. Card and box taps send nothing.
   Logic: ./sortCollect.js. Styles: src/styles/qt-es-2-2-d.css (classes srt-*). */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { M, Rich } from '../new/rich';
import {
  KINDS, sortDeck, cardText, cardSpeech, boxResult, boxTitle, checkSort, check, saidIn, saidBack, recapOf, recapSpeech,
  ASK, TRAY_EMPTY, SORT_OK, SORT_SHOWN, STEP2, WIN, FIN,
} from './sortCollect';
import '@/styles/qt-es-2-2-d.css';

const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const GUARD = 250;   // ms after a landing in which a box tap is ignored (a quick double tap drops one card only)
const BACK_GUARD = 400;   // ms after a landing in which a tap on a placed card is ignored (the same double tap)

function Steps({ steps }) {
  return (
    <div className="nw-sol">
      <div className="nw-sol-t">דרך הפתרון</div>
      <ol className="nw-steps">{steps.map((s, i) => <li key={i}><span><Rich text={s} /></span></li>)}</ol>
    </div>
  );
}
const freshPos = (ex) => Object.fromEntries(ex.cards.map((c) => [c.id, { b: null, t: c.id }]));
const typed = (s) => s.replace(/\^2/g, '²');

export default function SortCollectTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = sortDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [pos, setPos] = useState(() => freshPos(ex));    // card id → { b: box | null, t: order stamp }
  const [sel, setSel] = useState(null);                  // the chosen tray card (id) or null
  const [miss, setMiss] = useState(null);                // the ringed card after a wrong sort
  const [msg1, setMsg1] = useState(null);                // step 1's one message slot { kind, text, n }
  const [tries1, setTries1] = useState(0);
  const [sorted, setSorted] = useState(null);            // null | 'done' | 'shown'
  const [val, setVal] = useState('');
  const [msg2, setMsg2] = useState(null);
  const [tries2, setTries2] = useState(0);
  const [end, setEnd] = useState(null);                  // null | 'win' | 'fin' (right after a shown sort) | 'shown'
  const [said, setSaid] = useState('');
  const [count, setCount] = useState(0);
  const clock = useRef(100);
  const seq = useRef(0);                                 // every message is a new element (the page counts each one)
  const landAt = useRef(-1e9);
  const flip = useRef(null);
  const cardRef = useRef(null);
  const box = useRef(null);
  const actRef = useRef(null);
  const eqRef = useRef(null);
  const L = ex.L;
  const locked = sorted != null;

  const inBox = (k) => ex.cards.filter((c) => pos[c.id].b === k).sort((a, b) => pos[a.id].t - pos[b.id].t);
  const tray = ex.cards.filter((c) => pos[c.id].b == null).sort((a, b) => pos[a.id].t - pos[b.id].t);

  // FLIP: every card glides from where it was to where it is now (~220ms; none with reduced motion)
  function capture() {
    const m = new Map(), c = cardRef.current;
    if (c) c.querySelectorAll('[data-srt]').forEach((el) => m.set(el.getAttribute('data-srt'), el.getBoundingClientRect()));
    flip.current = m;
  }
  useLayoutEffect(() => {
    const m = flip.current, c = cardRef.current;
    flip.current = null;
    if (!m || !c || still()) return;
    c.querySelectorAll('[data-srt]').forEach((el) => {
      const r = m.get(el.getAttribute('data-srt'));
      if (!r || !el.animate) return;
      const n = el.getBoundingClientRect();
      const dx = r.left - n.left, dy = r.top - n.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }], { duration: 220, easing: 'cubic-bezier(.22, 1, .36, 1)' });
    });
  });

  // step 2 opens: on a computer the cursor waits in the box (on a phone the keypad opens on a tap)
  useEffect(() => {
    if (!locked || end) return undefined;
    const t = setTimeout(() => {
      try {
        if (fine() && box.current) box.current.focus({ preventScroll: true });
        bring((cardRef.current && cardRef.current.querySelector('.srt-act2')) || eqRef.current);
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
  // step 2 with the site keypad open: the recap of the box results, the answer box, the message and the buttons
  // all between the top bar (it slides away on short phones) and the keypad. Up when the buttons are under the
  // keypad (never pushing the recap under the bar); down when the recap went under the bar and there is room.
  // Instant, not smooth (as TwoLettersTab.jsx). Returns false when the keypad is not open.
  function fitKp() {
    const c = cardRef.current, k = document.querySelector('.kp');
    if (!c || !k || !document.documentElement.classList.contains('kp-open')) return false;
    const last = c.querySelector('.nw-actions') || c.querySelector('.feedback-warn, .fb.err') || box.current;
    const head = c.querySelector('.srt-recap') || box.current;
    if (!last || !head) return true;
    const tb = document.querySelector('.mp-topbar');
    const top = Math.max(0, tb ? tb.getBoundingClientRect().bottom : 0) + 8;
    const below = last.getBoundingClientRect().bottom + 12 - k.getBoundingClientRect().top;
    const room = head.getBoundingClientRect().top - top;
    let by = 0;
    if (below > 0) by = Math.min(below, Math.max(room, 0));
    else if (room < 0) by = Math.max(room, below);
    if (by) window.scrollBy(0, by);
    return true;
  }
  // a new message must be seen: with the site keypad open see fitKp(); otherwise bring it into view
  function seen() {
    setTimeout(() => {
      try {
        if (fitKp()) return;
        const c = cardRef.current;
        if (c) bring(c.querySelector('.nw-actions') || c.querySelector('.feedback-warn, .fb.err'));
      } catch (e) {}
    }, 90);
  }
  // the keypad opens on a tap in the box and scrolls the box itself: then keep the recap in view too
  function onBoxFocus() {
    setTimeout(() => { try { fitKp(); } catch (e) {} }, 420);
  }

  /* ── step 1: taps ─────────────────────────────────────────────────── */
  function pick(id) {
    if (locked) return;
    setSel((s) => (s === id ? null : id));
  }
  function drop(k) {
    if (locked || sel == null || pos[sel].b != null) return;
    const now = performance.now();
    if (now - landAt.current < GUARD) return;
    landAt.current = now;
    capture();
    const next = { ...pos, [sel]: { b: k, t: ++clock.current } };
    setPos(next);
    const rest = ex.cards.filter((c) => next[c.id].b == null).sort((a, b) => next[a.id].t - next[b.id].t);
    setSel(rest.length ? rest[0].id : null);
    if (msg1 && msg1.kind === 'warn') setMsg1(null);
    setSaid(saidIn(ex.cards[sel], k, L));
    if (!rest.length) setTimeout(() => bring(actRef.current), 240);   // the tray is empty: "בדיקה" into view
  }
  function back(id) {
    if (locked) return;
    // a quick second tap on the box hits the card that has just landed under the finger: it stays in its box
    if (performance.now() - landAt.current < BACK_GUARD) return;
    capture();
    setPos((p) => ({ ...p, [id]: { b: null, t: ++clock.current } }));
    setSel(id);
    if (msg1 && (msg1.kind === 'warn' || miss === id)) setMsg1(null);
    if (miss === id) setMiss(null);
    setSaid(saidBack(ex.cards[id]));
  }
  function check1() {
    if (locked) return;
    const place = ex.cards.map((c) => pos[c.id].b);
    const order = Object.fromEntries(KINDS.map((k) => [k, inBox(k).map((c) => c.id)]));
    const r = checkSort(ex, place, order);
    setMiss(null);
    if (r.warn) { setMsg1({ kind: 'warn', text: r.msg, n: ++seq.current }); seen(); return; }
    if (r.ok) { setMsg1(null); setSel(null); setSorted('done'); return; }
    setTries1((n) => n + 1);
    setMiss(r.mark);
    setMsg1({ kind: 'err', text: r.msg, n: ++seq.current });
    seen();
  }
  function show1() {
    if (locked) return;
    capture();
    setPos(Object.fromEntries(ex.cards.map((c) => [c.id, { b: c.k, t: c.id }])));
    setSel(null); setMiss(null); setMsg1(null); setSorted('shown');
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
      if (sorted === 'done') { setEnd('win'); setCount((n) => n + 1); } else setEnd('fin');
      return;
    }
    if (r.format) {
      setMsg2({ kind: 'warn', text: r.msg, n: ++seq.current });
      try { box.current && box.current.focus(); } catch (e) {}
      seen();
      return;
    }
    setTries2((n) => n + 1);
    setMsg2({ kind: 'err', text: r.msg, n: ++seq.current });
    seen();
  }
  function show2() {
    setVal(typed(ex.answer)); setMsg2(null); setEnd('shown');
  }

  // a new exercise: its card just under the top bar (never the page top)
  function fresh() {
    const next = deck.current();
    setEx(next); setPos(freshPos(next)); setSel(null); setMiss(null); setMsg1(null); setTries1(0); setSorted(null);
    setVal(''); setMsg2(null); setTries2(0); setEnd(null); setSaid('');
    landAt.current = -1e9;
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

  const card = (c, where) => {
    const s = cardText(c), id = c.id;
    if (locked) return <span key={id} className="srt-cd is-in is-lock" data-srt={id} aria-label={cardSpeech(c)}><M s={s} /></span>;
    if (where === 'tray') {
      return (
        <button key={id} type="button" className={`srt-cd${sel === id ? ' is-sel' : ''}`} data-srt={id}
          aria-pressed={sel === id} aria-label={cardSpeech(c)} onClick={() => pick(id)}><M s={s} /></button>
      );
    }
    return (
      <button key={id} type="button" className={`srt-cd is-in${miss === id ? ' srt-miss' : ''}`} data-srt={id}
        aria-label={`${cardSpeech(c)}, להחזרה לכרטיסים`} onClick={(e) => { e.stopPropagation(); back(id); }}><M s={s} /></button>
    );
  };

  return (
    <>
      <div className={`card nw-card srt-card${locked ? ' is-locked' : ''}`} ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">ממיינים ומכנסים</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask">{ASK}</p>

        {/* the tray keeps its first height while sorting: an invisible copy of all the cards holds the room */}
        {!locked && (
          <div className="srt-tray" role="group" aria-label="כרטיסים">
            <div className="srt-layer srt-ghost" aria-hidden="true">
              {ex.cards.map((c) => <span className="srt-cd" key={c.id}><M s={cardText(c)} /></span>)}
            </div>
            <div className="srt-layer">
              {tray.map((c) => card(c, 'tray'))}
              {!tray.length && <p className="srt-none">{TRAY_EMPTY}</p>}
            </div>
          </div>
        )}

        <div className={`srt-boxes${!locked && sel != null ? ' is-target' : ''}`}>
          {KINDS.map((k) => {
            const cs = inBox(k);
            const res = boxResult(cs);
            return (
              <div key={k} className={`srt-box${cs.length ? '' : ' is-empty'}`} onClick={() => drop(k)}>
                <div className="srt-head">
                  {locked
                    ? <span className="srt-put"><Rich text={boxTitle(k, L)} /></span>
                    : <button type="button" className="srt-put"><Rich text={boxTitle(k, L)} /></button>}
                  {res != null && (res === '?'
                    ? <span className="srt-res is-q" dir="ltr">= ?</span>
                    : <span className="srt-res"><M s={`= ${res}`} /></span>)}
                </div>
                <div className="srt-in">
                  {cs.map((c, i) => (
                    <React.Fragment key={c.id}>
                      {i > 0 && c.c > 0 && <span className="srt-op" aria-hidden="true">+</span>}
                      {card(c, 'box')}
                    </React.Fragment>
                  ))}
                  {!cs.length && <span className="srt-empty">ריקה</span>}
                </div>
              </div>
            );
          })}
        </div>
        <div className="srt-sr" aria-live="polite">{said && <Rich text={said} />}</div>

        {!locked && msg1 && <div key={msg1.n} className={msg1.kind === 'err' ? 'fb err' : 'feedback-warn nw-warn'}><Rich text={msg1.text} /></div>}
        {!locked && (
          <div className="action-row nw-actions srt-act" ref={actRef}>
            <button type="button" className="btn bp" onClick={check1}>בדיקה</button>
            {tries1 >= 3 && <button type="button" className="btn nw-show" onClick={show1}>הצגת הפתרון</button>}
          </div>
        )}

        {sorted === 'done' && <div className="step-card done srt-strip srt-ok"><span className="step-label" style={{ display: 'none' }}>ממיינים ומכנסים</span>{SORT_OK}</div>}
        {sorted === 'shown' && <div className="step-card srt-strip srt-shown">{SORT_SHOWN}</div>}

        {locked && (
          <>
            <p className="srt-q">{STEP2}</p>
            {/* the keypad's scope: the box, its message and the buttons, so "הצגת הפתרון" works in one tap
                with the site keypad open (a tap outside the scope closes the keypad and is swallowed) */}
            <div className="srt-two" data-kp-scope="">
              <div className={`ans-row srt-eq${right ? ' is-won' : ''}`} ref={eqRef}>
                {/* what came out in each box, in the boxes' order, right above the answer (visible while typing) */}
                <div className="srt-recap" role="group" aria-label={recapSpeech(ex)}>
                  {KINDS.map((k) => {
                    const r = recapOf(ex, k);
                    return (
                      <span key={k} className={`srt-pill${r === '0' || r == null ? ' is-mute' : ''}`} aria-hidden="true">
                        {r == null ? '—' : <M s={r} />}
                      </span>
                    );
                  })}
                </div>
                <input
                  ref={box} type="text" dir="ltr" className={`srt-in-box${right ? ' ok' : ''}`} value={val} readOnly={over}
                  onChange={(e) => type(e.target.value)} onFocus={onBoxFocus}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); verify(); } }}
                  maxLength={30} placeholder="הביטוי המכונס" aria-label="הביטוי המכונס"
                  autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
                  {...kp}
                />
              </div>
              {msg2 && !over && <div key={msg2.n} className={msg2.kind === 'err' ? 'fb err' : 'feedback-warn nw-warn'}><Rich text={msg2.text} /></div>}
              {!over && (
                <div className="action-row nw-actions srt-act2">
                  <button type="button" className="btn bp" data-kp-ok="" onClick={verify}>בדיקה</button>
                  {tries2 >= 3 && <button type="button" className="btn nw-show" onClick={show2}>הצגת הפתרון</button>}
                </div>
              )}
            </div>
            {end === 'fin' && <p className="srt-fin">{FIN}</p>}
            {(end === 'fin' || end === 'shown') && <Steps steps={ex.steps} />}
          </>
        )}
      </div>

      {end === 'win' && (
        <div className="banner nw-banner srt-win">
          {WIN}
          <div className="srt-win-ans"><M s={ex.answer} /></div>
          <button type="button" className="btn bp" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {(end === 'fin' || end === 'shown') && <div className="center nw-go"><button type="button" className="btn bp nw-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button type="button" className="btn nw-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
