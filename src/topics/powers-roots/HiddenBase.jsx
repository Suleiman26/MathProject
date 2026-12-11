'use client';
/* "בסיס מוסתר" (qtypes pr-2-1-b): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות"
   (src/components/MoreTab.jsx via ./more.jsx Ch2More;
   link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-1-b).
   One factor is a plain number (2⁵ · 8). Step 1: write it as a power of the same base (8 = 2^□);
   step 2: add the exponents (2⁵ · 2³ = 2^□); step 3, only when the chapter asks for numbers (bigOk):
   the value (2⁸ = □). Otherwise the chapter's own "stays a power" line.
   All steps are step-cards inside ONE card, so the site keypad moves on to the next box by itself.
   A solved or shown step keeps no box: its row becomes a plain line (a box left there would be painted
   green by mp-runtime on the next right step, also a shown one).
   Logic: ./hidden-base.js. Styles: src/styles/qt-pr-2-1-b.css (classes phb-*). Feedback uses the site's
   shared classes (.fb.err, .feedback-warn, .step-card.done, .banner) so mp-runtime plays the sounds,
   counts the answers and nudges an empty "בדיקה"; each step's fixed .step-label names it in the stats. */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-2-1-b.css';
import { M } from '../new/rich';
import {
  makeDeck, exercise, exerciseAria, rowHead, doneLine, lesson, check, asksValue, countLine, TEXT,
} from './hidden-base';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => typeof document !== 'undefined' && document.documentElement.classList.contains('kp-open');

/* a message shows under the box: with the site keypad open, scroll so it sits above the keypad
   (instant, as the keypad does: an animated scroll makes iPhone Safari send taps to old places);
   the answer box stays at least 70px from the top (the keypad's own scroll may push it higher on a short
   phone: then this brings it back down as far as the message allows). When not everything fits, the box wins. */
function keepAboveKeypad(el, box) {
  const r = document.documentElement;
  if (!el || !el.isConnected || !r.classList.contains('kp-open')) return;
  const kp = parseFloat(getComputedStyle(r).getPropertyValue('--kp-h')) || 0;
  const over = el.getBoundingClientRect().bottom - (window.innerHeight - kp - 12); // > 0: scroll down this much
  const room = box && box.isConnected ? box.getBoundingClientRect().top - 70 : Infinity; // < 0: the box is too high
  const d = over > room ? room : Math.min(Math.max(0, over), room);
  if (Math.abs(d) >= 1) window.scrollBy(0, d);
}

/* bring el fully on screen (no keypad: the closing card), keeping `keep` at least 70px from the top */
function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  const r = document.documentElement;
  const kp = r.classList.contains('kp-open') ? (parseFloat(getComputedStyle(r).getPropertyValue('--kp-h')) || 0) : 0;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - kp - 12);
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - 70);
  if (over > 0) window.scrollBy({ top: over, behavior: fine() ? 'smooth' : 'instant' });
}

/* Hebrew with [[math]]: a math piece stays on one line with the "ב-" / "כ-" / "מ-" / "ש-" before it and the
   punctuation after it, so no line starts with a comma or ends with a lone prefix (RTL wrapping). */
function Glued({ text, wrap }) {
  const seg = String(text).split(/(\[\[.*?\]\])/);
  const out = [];
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s.startsWith('[[')) { out.push(s); continue; }
    const before = /(?:^|\s)((?:ב-|כ-|מ-|ש-|ו-|\()?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;?)]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    const parts = s.slice(2, -2).split(' = ');
    if (wrap && parts.length > 2 && !pre) {
      // the closing chain can be wider than a narrow phone (10,000 · 10^2 = … = 1,000,000 at 320):
      // it wraps before an "=", never inside a power; the full stop stays with the last number
      out.push(
        <span className="phb-chain phb-wrap" dir="ltr" key={i}>
          {parts.map((p, n) => <span className="phb-glue" key={n}><M s={n ? `= ${p}` : p} />{n === parts.length - 1 ? post : null}</span>)}
        </span>,
      );
      continue;
    }
    out.push(<span className="phb-glue" key={i}>{pre}<M s={s.slice(2, -2)} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

/* a solved / shown line: one piece per "=", so it wraps only before an "=" (and stays left to right) */
function Chain({ s }) {
  return (
    <span className="phb-chain" dir="ltr">
      {s.split(' = ').map((p, i) => <M key={i} s={i ? `= ${p}` : p} />)}
    </span>
  );
}

function Step({ it, step, status, opened, onRight, onShow }) {
  const [val, setVal] = useState('');
  const [bad, setBad] = useState(false);     // the box is red until the student types again
  const [msg, setMsg] = useState(null);      // { kind: 'err' | 'warn', text, seq }
  const [tries, setTries] = useState(0);
  const seq = useRef(0);
  const cardRef = useRef(null);
  const inRef = useRef(null);
  const okRef = useRef(null);
  const msgRef = useRef(null);
  const showRef = useRef(null);
  const open = status === 'open';

  // a step that opens after the one before it: on a computer the cursor moves into its box; on a phone the
  // site keypad moves on by itself (if it was open). The step comes into view; with the keypad open, the box
  // and its "בדיקה" above it (after the keypad's own move).
  useEffect(() => {
    if (!opened) return undefined;
    const kp = kpOpen();
    if (fine() && inRef.current) { try { inRef.current.focus({ preventScroll: true }); } catch (e) {} }
    const t = setTimeout(() => {
      if (kpOpen()) keepAboveKeypad(okRef.current, inRef.current);
      else if (cardRef.current) { try { cardRef.current.scrollIntoView({ block: 'nearest', behavior: kp ? 'auto' : 'smooth' }); } catch (e) {} }
    }, kp ? 320 : 60);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // a message (and "הצגת התשובה" once it shows) must not hide under the site keypad or below the screen
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => {
      const el = msgRef.current || showRef.current;
      if (kpOpen()) keepAboveKeypad(el, inRef.current);
      else bringUp(el, inRef.current);   // no keypad (a computer): the message still comes into view
    }, 160); // after the keypad's own scroll
    return () => clearTimeout(t);
  }, [msg]);

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }

  function verify() {
    if (!open) return;
    const r = check(it, step, val);
    if (r.empty) {
      if (msg) setMsg(null); // an old red line must not make the page count this press as a wrong answer
      return;                // the page itself points at the empty box (mp-runtime)
    }
    if (r.format) {
      say('warn', r.format);
      if (fine() && inRef.current) { try { inRef.current.focus({ preventScroll: true }); } catch (e) {} }
      return;
    }
    if (r.ok) { setMsg(null); onRight(step); return; }
    setBad(true);
    setTries((n) => n + 1);
    say('err', r.msg);
  }
  function edit(v) {
    setVal(v);
    setBad(false);
    if (msg && msg.kind === 'warn') setMsg(null);
  }

  const raised = step < 3;
  const box = (
    <input
      {...BOX} ref={inRef} value={val} maxLength={raised ? 6 : 9}
      className={`phb-in ${raised ? 'phb-ex' : 'phb-val'}${bad ? ' bad' : ''}`}
      // the exponent box grows with what is typed (up to 6 digits: 10000 is read as "the number itself")
      style={raised && val.length > 3 ? { width: `${Math.min(104, 22 + val.length * 13)}px` } : undefined}
      onChange={(x) => edit(x.target.value)}
      onKeyDown={(x) => { if (x.key === 'Enter') { x.preventDefault(); verify(); } }}
      aria-label={TEXT.aria[step]} data-kp-mode="num"
    />
  );

  return (
    <div
      ref={cardRef}
      className={`step-card phb-step${opened ? ' is-new' : ''}${status === 'done' ? ' done' : ''}${status === 'shown' ? ' phb-was-shown' : ''}`}
    >
      <div className="step-label phb-label">{TEXT.labels[step]}</div>
      {open && (
        <div className="phb-ask" data-kp-scope="">
          <div className={`phb-row${raised ? ' is-raised' : ''}`} dir="ltr">
            <M s={rowHead(it, step)} className="phb-head" />
            {raised
              ? <span className="phb-pow"><span className="phb-b">{it.a}</span>{box}</span>
              : box}
          </div>
          <div className={`phb-go${tries >= 3 ? ' has-show' : ''}`}>
            <button type="button" ref={okRef} className="btn bp phb-check" data-kp-ok="" onClick={verify}>בדיקה</button>
            {tries >= 3 && <button type="button" ref={showRef} className="btn phb-show" onClick={() => onShow(step)}>הצגת התשובה</button>}
          </div>
          {msg && (
            <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err phb-fb' : 'feedback-warn phb-warn'}>
              <Glued text={msg.text} />
            </div>
          )}
        </div>
      )}
      {status === 'done' && (
        <p className="phb-done"><span className="phb-tick" aria-hidden="true">✓</span><Chain s={doneLine(it, step)} /></p>
      )}
      {status === 'shown' && <p className="phb-shown"><Chain s={doneLine(it, step)} /></p>}
    </div>
  );
}

export default function HiddenBase() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [cur, setCur] = useState(1);        // the open step
  const [res, setRes] = useState({});       // step → 'done' | 'shown'
  const [count, setCount] = useState(0);
  const top = useRef(null);
  const end = useRef(null);
  const next = useRef(null);

  const last = asksValue(it) ? 3 : 2;
  const finished = !!res[last];
  const anyShown = Object.values(res).includes('shown');
  const state = !finished ? 'open' : anyShown ? 'shown' : 'done';

  // the end: the closing card on screen (the last solved line kept in view); on a computer the cursor
  // waits on "תרגיל חדש"
  useEffect(() => {
    if (!finished) return undefined;
    const t = setTimeout(() => {
      const steps = top.current ? top.current.querySelectorAll('.phb-step') : [];
      bringUp(end.current, steps.length ? steps[steps.length - 1] : null);
      if (fine() && next.current) { try { next.current.focus({ preventScroll: true }); } catch (e) {} }
    }, 60);
    return () => clearTimeout(t);
  }, [finished]);

  function right(step) {
    setRes((r) => ({ ...r, [step]: 'done' }));
    if (step === last) { if (!anyShown) setCount((n) => n + 1); }
    else setCur(step + 1);
  }
  function show(step) {
    setRes((r) => ({ ...r, [step]: 'shown' }));
    if (step < last) setCur(step + 1);
  }
  function fresh() {
    setIt(deck.current());
    setRound((n) => n + 1);
    setCur(1);
    setRes({});
    // the new exercise just under the top bar (never the page top); on a computer the cursor in step 1
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        const b = top.current && top.current.querySelector('.phb-in');
        if (fine() && b) b.focus({ preventScroll: true });
      } catch (e) {}
    }, 80);
  }

  const steps = [1, 2, 3].filter((s) => s <= last && s <= cur);
  return (
    <div className="phb">
      <div className="card phb-card" ref={top}>
        <div className="phb-top">
          <span className="card-t phb-tag">{TEXT.title}</span>
          {count > 0 && <span className="phb-count">{countLine(count)}</span>}
        </div>
        <p className="phb-intro">{TEXT.intro}</p>
        <div className="eq-box phb-eq" role="img" aria-label={exerciseAria(it)}>
          <M s={exercise(it)} className="phb-x" />
        </div>
        {steps.map((s) => (
          <Step
            key={`${round}-${s}`} it={it} step={s} status={res[s] || 'open'} opened={s > 1}
            onRight={right} onShow={show}
          />
        ))}
        {last === 2 && res[2] && <p className="pr-big phb-big">{TEXT.big}</p>}
      </div>

      {state === 'done' && (
        <div className="banner phb-banner" ref={end}>
          <p className="phb-lesson"><Glued text={lesson(it)} wrap /></p>
          <button type="button" className="btn bp" ref={next} onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="card phb-end" ref={end}>
          <p className="phb-lesson"><Glued text={lesson(it)} wrap /></p>
          <div className="center"><button type="button" className="btn bp" ref={next} onClick={fresh}>תרגיל חדש</button></div>
        </div>
      )}
      {state === 'open' && (
        <div className="center phb-skip">
          <button type="button" className="btn phb-other" onClick={fresh}>תרגיל אחר</button>
        </div>
      )}
    </div>
  );
}
