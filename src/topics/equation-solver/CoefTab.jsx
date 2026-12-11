'use client';
/* "מה המקדם?" (qtypes es-2-1-c): a chip of tab "תרגול נוסף" in chapter "2. כינוס איברים דומים"
   (mounted by ./ChapterHost.jsx; link ?ch=2. כינוס איברים דומים&sub=תרגול נוסף&type=coef).
   An expression is shown; the student types the coefficient of one of its terms, with its sign.
   When it is right (or the solution is opened) the expression opens into its terms, each with its own
   sign, and the asked one is marked.
   It looks and talks like the chapter's own practice (src/topics/new/Engine.jsx: nw-card, nw-tag, fb err,
   feedback-warn nw-warn, "הצגת הפתרון" after 3 tries, nw-banner), so mp-runtime plays the sounds, counts
   the answers and nudges an empty "בדיקה". Same flow as ./TwoLettersTab.jsx.
   Logic: ./coef.js. Styles: src/styles/qt-es-2-1-c.css (classes cq-*). */
import React, { useEffect, useId, useRef, useState } from 'react';
import { M, Rich } from '../new/rich';
import { coefDeck, check, pieces } from './coef';
import '@/styles/qt-es-2-1-c.css';

const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };

function Steps({ steps }) {
  return (
    <div className="nw-sol">
      <div className="nw-sol-t">דרך הפתרון</div>
      <ol className="nw-steps">{steps.map((s, i) => <li key={i}><span><Rich text={s} /></span></li>)}</ol>
    </div>
  );
}

export default function CoefTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = coefDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [val, setVal] = useState('');
  const [msg, setMsg] = useState(null);      // { kind: 'err' | 'warn', text, n }
  const [tries, setTries] = useState(0);     // wrong tries (a format warning is not a try)
  const [won, setWon] = useState(false);
  const [shown, setShown] = useState(false); // the solution was opened (does not count as solved)
  const [count, setCount] = useState(0);
  const [round, setRound] = useState(0);
  const seq = useRef(0);                     // every message is a new element (the page counts each one)
  const box = useRef(null);
  const cardRef = useRef(null);
  const id = useId();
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
    const r = check(val, ex);
    if (r.kind === 'empty') { if (msg) setMsg(null); return; } // nothing typed: the page points at the empty box
    if (r.kind === 'ok') { setWon(true); setMsg(null); setCount((n) => n + 1); return; }
    if (r.kind === 'warn') {
      setMsg({ kind: 'warn', text: r.msg, n: ++seq.current });
      try { box.current && box.current.focus(); } catch (e) {}
      lift();
      return;
    }
    setTries((n) => n + 1);
    setMsg({ kind: 'err', text: r.msg, n: ++seq.current });
    lift();
  }
  // phone with the site keypad open: scroll so the message (and "הצגת הפתרון" once it shows) end above the
  // keypad, the answer box kept below the top bar. Instant, not smooth (as TwoLettersTab.jsx).
  function lift() {
    setTimeout(() => {
      try {
        const c = cardRef.current, k = document.querySelector('.kp');
        if (!c || !k || !document.documentElement.classList.contains('kp-open')) return;
        const last = c.querySelector('.nw-actions') || c.querySelector('.feedback-warn, .fb.err');
        if (!last) return;
        const below = last.getBoundingClientRect().bottom + 12 - k.getBoundingClientRect().top;
        const room = box.current ? box.current.getBoundingClientRect().top - 70 : below;
        const by = Math.min(below, room);
        if (by > 0) window.scrollBy(0, by);
      } catch (e) {}
    }, 60);
  }
  // a new exercise: its card just under the top bar (never the page top)
  function fresh() {
    setEx(deck.current()); setVal(''); setMsg(null); setTries(0); setWon(false); setShown(false);
    setRound((n) => n + 1);
    setTimeout(() => {
      try {
        const p = cardRef.current && cardRef.current.closest('[role="tabpanel"]');
        if (!p) return;
        const y = Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68);
        if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  const open = won || shown;
  const plain = ex.letter;
  const kp = { 'data-kp-mode': 'num' };
  if (plain !== 'x') kp['data-kp-var'] = plain;   // the keypad's letter key (behind "x=") types the asked letter

  return (
    <>
      <div className="card nw-card cq-card" ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">מה המקדם?</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask"><Rich text={ex.ask} /></p>

        <div className={`cq-stage${open ? ' is-open' : ''}${won ? ' is-won' : ''}`}>
          {/* the expression; once solved (or shown) it opens into its terms, each with its own sign */}
          <div className="cq-expr" dir="ltr" key={ex.n}>
            {pieces(ex).map((p, i) => (
              <span className={`cq-t${open && p.asked ? ' is-asked' : ''}`} key={i}><M s={p.s} /></span>
            ))}
          </div>

          <div className="cq-row">
            <label className="cq-lbl" htmlFor={id}>המקדם:</label>
            <input
              id={id} ref={box} type="text" dir="ltr" className={`cq-in${won ? ' ok' : ''}`} value={val} readOnly={over}
              onChange={(e) => type(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); verify(); } }}
              maxLength={4} aria-label={ex.asked === 'x^2' ? 'המקדם של x בריבוע' : `המקדם של ${ex.asked}`}
              autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
              {...kp}
            />
            {!over && <button type="button" className="btn bp cq-go" onClick={verify}>בדיקה</button>}
          </div>
        </div>

        {msg && !over && <div key={msg.n} className={msg.kind === 'err' ? 'fb err' : 'feedback-warn nw-warn'}><Rich text={msg.text} /></div>}

        {!over && tries >= 3 && (
          <div className="action-row nw-actions">
            <button type="button" className="btn nw-show" onClick={() => { setShown(true); setMsg(null); }}>הצגת הפתרון</button>
          </div>
        )}

        {shown && <Steps steps={ex.steps} />}
      </div>

      {won && (
        <div className="banner nw-banner">
          כל הכבוד! תשובה נכונה
          <Steps steps={ex.steps} />
          <button type="button" className="btn bp" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {shown && <div className="center nw-go"><button type="button" className="btn bp nw-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button type="button" className="btn nw-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
