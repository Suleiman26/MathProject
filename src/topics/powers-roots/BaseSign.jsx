'use client';
/* "מי הבסיס? סוגריים ומינוס" (qtypes pr-1-1-b): the only chip (for now) of tab "תרגול נוסף" in chapter
   "1. הבנת חזקות" (src/components/MoreTab.jsx via ./more.jsx;
   link ?ch=1. הבנת חזקות&sub=תרגול נוסף&type=pr-1-1-b).
   Two expressions that look almost the same, e.g. (−3)² and −3², both visible from the start.
   For each one the student types the base and the result; card 2 opens after card 1 is solved.
   Only after a right answer: the base gets a soft tint inside the expression and an expansion line
   appears ((−3) · (−3) = 9 / −(3 · 3) = −9). Logic: ./base-sign.js. Styles: src/styles/qt-pr-1-1-b.css
   (classes prb-*). Feedback uses the site's shared classes (.fb.err, .feedback-warn, .step-card.done,
   .banner) so mp-runtime plays the sounds, counts the answers and nudges an empty "בדיקה". */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-1-1-b.css';
import { M, Rich } from '../new/rich';
import { SAME } from './pow-typed';
import { baseDeck, checkCard, expansion, lesson, countLine } from './base-sign';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const MINUS = '\u2212'; // a real minus sign

/* a format note shows under the boxes: with the site keypad open, scroll so the note sits above it
   (instant scroll, as the keypad does: an animated one makes iPhone Safari send taps to old places) */
function keepAboveKeypad(el) {
  const r = document.documentElement;
  if (!el || !r.classList.contains('kp-open')) return;
  const kp = parseFloat(getComputedStyle(r).getPropertyValue('--kp-h')) || 0;
  const over = el.getBoundingClientRect().bottom - (window.innerHeight - kp - 12);
  if (over > 0) window.scrollBy(0, over);
}

/* The expression, drawn big. Before a right answer every character looks the same (no hint of the base);
   with `on` the base gets a tint and what is not the base (a minus outside it, brackets around it) greys. */
function Expr({ e, on }) {
  const b = (x) => <span className="prb-b">{x}</span>;
  const m = (x) => <span className="prb-m">{x}</span>;
  let body;
  if (e.kind === 'par') body = <>{b(<>({MINUS}{e.a})</>)}<sup>{e.n}</sup></>;
  else if (e.kind === 'neg') body = <>{m(MINUS)}{b(e.a)}<sup>{e.n}</sup></>;
  else body = <>{m('(')}{m(MINUS)}{b(e.a)}<sup>{e.n}</sup>{m(')')}</>;
  return (
    <div className={`eq-box prb-eq${on ? ' is-on' : ''}`} role="img" aria-label={e.aria}>
      <span className="prb-x" dir="ltr" aria-hidden="true">{body}</span>
    </div>
  );
}

/* one expression's card: 'locked' (card 2 before card 1 is solved), 'open', 'done' or 'shown' */
function Item({ e, state, onSolved, onShown, focusRef }) {
  const [base, setBase] = useState('');
  const [val, setVal] = useState('');
  // 'ok' | 'bad' per box after a check. The bare classes ok / bad also tell mp-runtime that this page
  // colours its boxes itself (it would otherwise paint every box of the card red on a wrong answer).
  const [marks, setMarks] = useState({ base: null, val: null });
  const [msg, setMsg] = useState(null);                           // { kind: 'err' | 'warn', text }
  const [tries, setTries] = useState(0);
  const valRef = useRef(null);
  const baseRef = useRef(null);
  const msgRef = useRef(null);
  const last = useRef(null); // the last wrong check { key, text }: the same two answers again are not a second mistake
  useEffect(() => { if (msg && msg.kind === 'warn') keepAboveKeypad(msgRef.current); }, [msg]);
  const open = state === 'open';
  const finished = state === 'done' || state === 'shown';

  useEffect(() => { if (focusRef) focusRef.current = baseRef.current; });

  function verify() {
    if (!open) return;
    const r = checkCard(e, base, val);
    if (r.empty) {
      if (msg) setMsg(null); // an old red line must not make the page count this press as a wrong answer (advisor)
      // both empty: the page itself points at the first box (mp-runtime). One empty: point at it here,
      // the same soft way (no message, not a try).
      if (base.trim() || val.trim()) {
        const el = base.trim() ? valRef.current : baseRef.current;
        if (el) {
          try { el.focus({ preventScroll: true }); } catch (x) {}
          el.classList.remove('mp-need'); void el.offsetWidth; el.classList.add('mp-need');
          setTimeout(() => el.classList.remove('mp-need'), 1400);
        }
      }
      return;
    }
    if (r.format) {
      setMsg({ kind: 'warn', text: r.format });
      const el = r.box === 'base' ? baseRef.current : valRef.current;
      if (el) el.focus();
      return;
    }
    if (r.ok) { setMsg(null); setMarks({ base: 'ok', val: 'ok' }); onSolved(); return; }
    const key = `${base.trim()}|${val.trim()}`;
    if (last.current && last.current.key === key) { setMsg({ kind: 'warn', text: `${SAME} ${last.current.text}` }); return; }
    last.current = { key, text: r.msg };
    setMarks({ base: r.baseOk ? 'ok' : 'bad', val: r.valueOk ? 'ok' : 'bad' });
    setTries((n) => n + 1);
    setMsg({ kind: 'err', text: r.msg });
    // the student is typing in this card: move the cursor to the first red box (the message is about it)
    const act = typeof document !== 'undefined' ? document.activeElement : null;
    if (act === baseRef.current || act === valRef.current) {
      const t = !r.baseOk ? baseRef.current : valRef.current;
      if (t && t !== act) { try { t.focus({ preventScroll: true }); } catch (x) {} }
    }
  }
  function edit(which, v) {
    (which === 'base' ? setBase : setVal)(v);
    setMarks((m) => ({ ...m, [which]: null }));
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  const box = (which, value, ref, label, onKey) => (
    <label className="prb-field">
      <span className="prb-fl">{label}</span>
      <input
        {...BOX} ref={ref} value={value} maxLength={8} disabled={!open}
        className={`prb-in${marks[which] ? ` ${marks[which]}` : ''}`}
        onChange={(x) => edit(which, x.target.value)}
        onKeyDown={onKey}
        aria-label={`${label} של ${e.aria}`} data-kp-mode="num"
      />
    </label>
  );

  return (
    <div className={`step-card prb-step${state === 'done' ? ' done' : ''}${state === 'shown' ? ' prb-shown' : ''}${state === 'locked' ? ' prb-locked' : ''}`}>
      <div className="step-label prb-label">מה הבסיס, ומה תוצאת החישוב?</div>
      <Expr e={e} on={finished} />
      {finished ? (
        <div className="prb-res">
          <div className="prb-vals">
            <span className="prb-val"><span className="prb-fl">הבסיס</span><M s={String(e.base)} /></span>
            <span className="prb-val"><span className="prb-fl">התוצאה</span><M s={String(e.value)} /></span>
          </div>
          <p className="prb-exp"><Rich text={expansion(e)} /></p>
        </div>
      ) : (
        <div className="prb-ask" data-kp-scope="">
          <div className="prb-row">
            {box('base', base, baseRef, 'הבסיס', (x) => {
              if (x.key !== 'Enter') return;
              x.preventDefault();
              if (!val.trim() && valRef.current) valRef.current.focus(); else verify();
            })}
            {box('val', val, valRef, 'התוצאה', (x) => { if (x.key === 'Enter') { x.preventDefault(); verify(); } })}
          </div>
          <div className="prb-go">
            <button className="btn bp prb-check" data-kp-ok="" onClick={verify} disabled={!open}>בדיקה</button>
          </div>
          {msg && <div key={tries} ref={msgRef} className={msg.kind === 'err' ? 'fb err prb-fb' : 'feedback-warn prb-warn'}><Rich text={msg.text} /></div>}
          {open && tries >= 3 && <button className="btn prb-show" onClick={onShown}>הצגת התשובה</button>}
        </div>
      )}
    </div>
  );
}

export default function BaseSign() {
  const deck = useRef(null);
  if (!deck.current) deck.current = baseDeck();
  const [pair, setPair] = useState(() => deck.current());
  const [states, setStates] = useState(['open', 'locked']);
  const [round, setRound] = useState(0);
  const [count, setCount] = useState(0);
  const top = useRef(null);
  const second = useRef(null);
  const secondCard = useRef(null);

  const finished = states.every((s) => s === 'done' || s === 'shown');
  const anyShown = states.includes('shown');

  function settle(i, how) {
    const next = states.map((s, k) => (k === i ? how : k === i + 1 && s === 'locked' ? 'open' : s));
    setStates(next);
    if (next.every((s) => s === 'done')) setCount((n) => n + 1);
    if (i === 0) {
      // card 2 opens: bring it into view, and put the cursor in its first box (its base) on a computer,
      // or when the site keypad is open (else the keypad would follow card 1's vanished value box to
      // the box at the same place in the page, card 2's value box)
      const kp = document.documentElement.classList.contains('kp-open');
      setTimeout(() => {
        if ((fine() || kp) && second.current) { try { second.current.focus({ preventScroll: true }); } catch (e) {} }
        // with the keypad open, the keypad itself keeps the box in view (an animated scroll there makes
        // iPhone Safari send taps to where things were)
        if (!kp) { try { if (secondCard.current) secondCard.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }
      }, 40);
    }
  }
  function fresh() {
    setPair(deck.current());
    setStates(['open', 'locked']);
    setRound((n) => n + 1);
    try { if (top.current) top.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
  }

  return (
    <div className="prb">
      <div className="card prb-card" ref={top}>
        <div className="prb-top">
          <span className="card-t prb-tag">מי הבסיס? סוגריים ומינוס</span>
          {count > 0 && <span className="prb-count">{countLine(count)}</span>}
        </div>
        <p className="prb-intro">שני ביטויים שנראים כמעט אותו דבר. לכל ביטוי כתבו מה הבסיס, חשבו, וכתבו מה התוצאה.</p>
      </div>

      <div className="prb-pair">
        {pair.items.map((e, i) => (
          <div className="prb-slot" key={`${round}-${i}`} ref={i === 1 ? secondCard : undefined}>
            <Item
              e={e} state={states[i]} focusRef={i === 1 ? second : null}
              onSolved={() => settle(i, 'done')} onShown={() => settle(i, 'shown')}
            />
          </div>
        ))}
      </div>

      {finished && !anyShown && (
        <div className="banner prb-banner">
          <p className="prb-lesson"><Rich text={lesson(pair)} /></p>
          <button className="btn bp" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {finished && anyShown && (
        <div className="card prb-end">
          <p className="prb-lesson"><Rich text={lesson(pair)} /></p>
          <div className="center"><button className="btn bp" onClick={fresh}>תרגיל חדש</button></div>
        </div>
      )}
      {!finished && (
        <div className="center prb-skip">
          <button className="btn prb-other" onClick={fresh}>תרגיל אחר</button>
        </div>
      )}
    </div>
  );
}
