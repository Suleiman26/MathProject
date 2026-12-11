'use client';
/* "שתי אותיות" (qtypes es-2-2-a): the first chip of tab "תרגול נוסף" in chapter "2. כינוס איברים דומים"
   (mounted by ./ChapterHost.jsx; link ?ch=2. כינוס איברים דומים&sub=תרגול נוסף&type=two-letters).
   An expression with two letters (and numbers); the student types the whole short expression in one box.
   It looks and talks like the chapter's own practice (src/topics/new/Engine.jsx: nw-card, nw-tag, fb err,
   feedback-warn nw-warn, "הצגת הפתרון" after 3 tries, nw-banner), so mp-runtime plays the sounds, counts
   the answers and nudges an empty "בדיקה".
   Logic: ./twoLetters.js. Styles: src/styles/twoletters.css (classes tw-*). */
import React, { useEffect, useRef, useState } from 'react';
import { M, Rich } from '../new/rich';
import { twoDeck, check } from './twoLetters';
import '@/styles/twoletters.css';

const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };

function Steps({ steps }) {
  return (
    <div className="nw-sol">
      <div className="nw-sol-t">דרך הפתרון</div>
      <ol className="nw-steps">{steps.map((s, i) => <li key={i}><span><Rich text={s} /></span></li>)}</ol>
    </div>
  );
}

export default function TwoLettersTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = twoDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [val, setVal] = useState('');
  const [msg, setMsg] = useState(null);      // { kind: 'err' | 'warn', text }
  const [tries, setTries] = useState(0);     // wrong tries (a format warning is not a try)
  const [won, setWon] = useState(false);
  const [shown, setShown] = useState(false); // the solution was opened (does not count as solved)
  const [count, setCount] = useState(0);
  const [round, setRound] = useState(0);
  const box = useRef(null);
  const cardRef = useRef(null);
  const over = won || shown;

  // a new exercise: on a computer the cursor waits in the box (on a phone the keypad opens on a tap)
  useEffect(() => {
    if (!round || !fine()) return;
    const t = setTimeout(() => { try { box.current && box.current.focus({ preventScroll: true }); } catch (e) {} }, 60);
    return () => clearTimeout(t);
  }, [round]);

  function type(v) {
    setVal(v);
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function verify() {
    if (over) return;
    if (!val.trim()) return;                 // nothing typed: the page points at the empty box
    const r = check(val, ex);
    if (r.ok) { setWon(true); setMsg(null); setCount((n) => n + 1); return; }
    if (r.format) { setMsg({ kind: 'warn', text: r.msg, n: Date.now() }); try { box.current && box.current.focus(); } catch (e) {} lift(); return; }
    setTries((n) => n + 1);
    setMsg({ kind: 'err', text: r.msg, n: Date.now() }); // a new element each try, so the page sees every wrong answer (advisor)
    lift();
  }
  // phone with the site keypad open: scroll so the message (and "הצגת הפתרון" once it shows) end above the keypad.
  // Instant, not smooth (Keypad.jsx: no smooth scroll on iPhone). Advisor fix.
  function lift() {
    setTimeout(() => {
      try {
        const c = cardRef.current, k = document.querySelector('.kp');
        if (!c || !k || !document.documentElement.classList.contains('kp-open')) return;
        const last = c.querySelector('.nw-actions') || c.querySelector('.feedback-warn, .fb.err');
        if (!last) return;
        const over = last.getBoundingClientRect().bottom + 12 - k.getBoundingClientRect().top;
        const room = box.current ? box.current.getBoundingClientRect().top - 70 : over; // the box stays below the top bar
        const by = Math.min(over, room);
        if (by > 0) window.scrollBy(0, by);
      } catch (e) {}
    }, 60);
  }
  function fresh() {
    setEx(deck.current()); setVal(''); setMsg(null); setTries(0); setWon(false); setShown(false);
    setRound((n) => n + 1);
    try {
      const c = cardRef.current;
      if (c && c.getBoundingClientRect().top < 0) c.scrollIntoView({ block: 'start', behavior: 'smooth' });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {}
  }

  const { L, M: M2 } = ex;
  // the keypad: its letter key shows the first letter, a chip in its top bar types the second
  const kp = { 'data-kp-mode': 'math', 'data-kp-extras': M2 };
  if (L !== 'x') kp['data-kp-var'] = L;

  return (
    <>
      <div className="card nw-card tw-card" ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">שתי אותיות</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask"><Rich text={ex.text} /></p>

        {/* the question and "=" on one line, the box after it (on a phone: under it, full width) */}
        <div className={`tw-eq${won ? ' is-won' : ''}`} dir="ltr">
          <span className="tw-q"><M s={`${ex.question} =`} className="tw-qm" /></span>
          <input
            ref={box} type="text" dir="ltr" className={`tw-in${won ? ' ok' : ''}`} value={val} readOnly={over}
            onChange={(e) => type(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); verify(); } }}
            maxLength={30} placeholder="הביטוי הקצר" aria-label={`הביטוי הקצר של ${ex.question}`}
            autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
            {...kp}
          />
        </div>

        {msg && !over && <div key={msg.n} className={msg.kind === 'err' ? 'fb err' : 'feedback-warn nw-warn'}><Rich text={msg.text} /></div>}

        {!over && (
          <div className="action-row nw-actions">
            <button className="btn bp" onClick={verify}>בדיקה</button>
            {tries >= 3 && <button className="btn nw-show" onClick={() => { setShown(true); setMsg(null); }}>הצגת הפתרון</button>}
          </div>
        )}

        {shown && <Steps steps={ex.steps} />}
      </div>

      {won && (
        <div className="banner nw-banner">
          כל הכבוד! תשובה נכונה
          <Steps steps={ex.steps} />
          <button className="btn bp" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {shown && <div className="center nw-go"><button className="btn bp nw-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button className="btn nw-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
