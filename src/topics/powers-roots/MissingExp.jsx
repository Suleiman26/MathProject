'use client';
/* "המעריך החסר" (qtypes pr-2-2-b): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות"
   (src/components/MoreTab.jsx via ./more.jsx Ch2More;
   link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-2-b).
   A division of powers drawn as the chapter draws it, a fraction (never "÷", board #122), with one exponent
   in the fraction missing: 5^□ over 5⁴ = 5⁹. The student types the missing exponent into the box that stands
   raised at the base, in the numerator or in the denominator. Sometimes the card stands turned around.
   ONE step-card (its fixed .step-label names the stats rows) with ONE message slot inside it. A right answer:
   the row becomes the solved line (no box stays: mp-runtime would paint a leftover box green), the step-card
   turns "done" (an "ok" row), the banner follows 120ms later ("win"). "הצגת התשובה" sends nothing.
   Double taps: "בדיקה" twice within 400ms after a wrong try with the same value = ONE try (a window capture
   listener, as RectTab.jsx: mp-runtime listens on the document in the capture phase); "הצגת התשובה" and
   "תרגיל חדש" ignore taps for 400ms after they appear. Held Enter = one check.
   Logic: ./missing-exp.js. Styles: src/styles/qt-pr-2-2-b.css (classes pmx-*). Feedback uses the site's
   shared classes (.fb.err, .feedback-warn, .step-card.done, .banner) so mp-runtime plays the sounds and counts. */
import React, { useEffect, useId, useRef, useState } from 'react';
import '@/styles/qt-pr-2-2-b.css';
import { M } from '../new/rich';
import {
  makeDeck, check, rowParts, rowAria, solvedLine, lesson, countLine, TEXT,
} from './missing-exp';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const AGAIN_MS = 400; // a second press this soon = the same tap twice
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => typeof document !== 'undefined' && document.documentElement.classList.contains('kp-open');
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const focusQuiet = (el, select) => {
  if (!el || !el.isConnected) return;
  try { el.focus({ preventScroll: true }); if (select) el.select(); } catch (e) {}
};
const nb = (s) => String(s).replace(/ /g, '\u00a0'); // no-break spaces: math never breaks inside a piece

/* the highest a kept element may sit: under the top bar (+12), or 8px when the top bar slides away with the
   keypad (phones ≤ 700px high, keypad.css) */
function topLimit() {
  try {
    if (kpOpen() && window.matchMedia('(max-height: 700px)').matches) return 8;
    const tb = document.querySelector('.mp-topbar');
    return (tb ? Math.max(0, tb.getBoundingClientRect().bottom) : 0) + 12;
  } catch (e) { return 70; }
}

/* With the site keypad open: scroll (instant: an animated scroll makes iPhone Safari send taps to old places)
   so the lowest of `els` that can fit sits above the keypad while `keep` (the exercise row) stays below the
   top limit. `els` go lowest first (the message, then the buttons): when not everything fits, the message
   goes under the keypad first; the row always stays. */
function keepAboveKeypad(els, keep) {
  const r = document.documentElement;
  if (!r.classList.contains('kp-open')) return;
  const kp = parseFloat(getComputedStyle(r).getPropertyValue('--kp-h')) || 0;
  const bottom = window.innerHeight - kp - 12;
  const room = keep && keep.isConnected ? keep.getBoundingClientRect().top - topLimit() : Infinity;
  let d = null;
  for (const el of els) {
    if (!el || !el.isConnected) continue;
    const over = el.getBoundingClientRect().bottom - bottom; // > 0: scroll down this much
    if (over <= room) { d = over > 0 ? over : Math.min(0, room); break; }
  }
  if (d === null) d = room === Infinity ? 0 : room;
  if (Math.abs(d) >= 1) window.scrollBy(0, d);
}

/* no keypad: bring el fully on screen (a message born below the screen, the closing card),
   keeping `keep` at least 70px from the top */
function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - 70);
  if (over > 0) window.scrollBy({ top: over, behavior: fine() ? 'smooth' : 'instant' });
}

/* Hebrew with [[math]]: a math piece stays on one line with the "ב-" / "וב-" / "כ-" / "מ-" / "ש-" / "ו-" / "ל-"
   before it and the punctuation after it, so no line starts with a comma or ends with a lone prefix.
   With `wrap`, a chain of 3+ parts (5⁵ over 5⁴ = 5^{5−4} = 5¹) may wrap before an "=", never inside a power. */
function Glued({ text, wrap }) {
  const seg = String(text).split(/(\[\[.*?\]\])/);
  const out = [];
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s.startsWith('[[')) { out.push(s); continue; }
    const before = /(?:^|\s)((?:וב-|ב-|כ-|מ-|ש-|ו-|ל-|\()?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;?)]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    const parts = s.slice(2, -2).split(' = ');
    if (wrap && parts.length > 2 && !pre) {
      // a left-to-right block that may break before an "=" (never inside a power); the punctuation after it
      // stays in the Hebrew flow, on the left of the chain's LAST line (where a right-to-left reader goes on)
      out.push(
        <span className="pmx-glue" key={i}>
          <span className="pmx-ci" dir="ltr">
            {parts.map((p, n) => <React.Fragment key={n}>{n ? ' ' : ''}<M s={nb(n ? `= ${p}` : p)} /></React.Fragment>)}
          </span>
          {post}
        </span>,
      );
      continue;
    }
    out.push(<span className="pmx-glue" key={i}>{pre}<M s={nb(s.slice(2, -2))} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

/* the solved / shown line: one piece per "=", so it wraps only before an "=" (and stays left to right) */
function Chain({ s }) {
  return (
    <span className="pmx-chain" dir="ltr">
      {s.split(' = ').map((p, i) => <M key={i} s={nb(i ? `= ${p}` : p)} />)}
    </span>
  );
}

/* the idea's own card opens only the FIRST visit of this chip in a page session */
let ideaShown = false;

export default function MissingExp() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [val, setVal] = useState('');
  const [bad, setBad] = useState(false);        // the box is red until the student types again
  const [msg, setMsg] = useState(null);         // the ONE message { kind: 'err' | 'warn', text, seq }
  const [tries, setTries] = useState(0);        // counted wrong tries (notes never count)
  const [status, setStatus] = useState('open'); // 'open' | 'done' | 'shown'
  const [win, setWin] = useState(false);        // the banner (120ms after the step-card's "done")
  const [count, setCount] = useState(0);
  const sid = useId();
  const seq = useRef(0);
  const again = useRef(null);                   // { at, v } of the last counted wrong try
  const showAt = useRef(-1e9);                  // when "הצגת התשובה" appeared
  const endAt = useRef(-1e9);                   // when the card ended (solved / shown)
  const live = useRef({ val: '' });
  const winT = useRef(null);
  const wrap = useRef(null);
  const top = useRef(null);
  const rowRef = useRef(null);
  const inRef = useRef(null);
  const goRef = useRef(null);
  const msgRef = useRef(null);
  const lineRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  live.current = { val };

  // set after the first mount (not during render: a render may run twice in development)
  useEffect(() => { ideaShown = true; }, []);
  useEffect(() => () => clearTimeout(winT.current), []);

  // The same tap twice on "בדיקה" (or the keypad's ✓ twice) after a wrong try: the second press is swallowed
  // before anything sees it (mp-runtime would count an unchanged check as one more wrong answer). A tap on
  // "הצגת התשובה" / "תרגיל חדש" right after it appeared is the second tap of a double tap: swallowed too.
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.pmx-check, .pmx-show, .pmx-next');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('pmx-check')) {
        const g = again.current;
        block = !!g && n - g.at < AGAIN_MS && g.v === live.current.val;
      } else if (t.classList.contains('pmx-show')) block = n - showAt.current < AGAIN_MS;
      else block = n - endAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  // every message (red and yellow) on screen: above the keypad when it is open (the row kept), else in view
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => {
      if (kpOpen()) keepAboveKeypad([msgRef.current, goRef.current], rowRef.current);
      else bringUp(msgRef.current, rowRef.current);
    }, 160); // after the keypad's own scroll
    return () => clearTimeout(t);
  }, [msg]);

  // the end: the box is gone, the keypad closes and the top bar comes back. The solved line must not sit
  // under it; then the closing card comes on screen (the solved line kept); on a computer the cursor on its button
  useEffect(() => {
    if (status === 'open') return undefined;
    const t = setTimeout(() => {
      try {
        const line = lineRef.current;
        if (line && line.isConnected) {
          const tb = document.querySelector('.mp-topbar');
          const limit = (tb ? tb.getBoundingClientRect().height : 0) + 12;
          const y = line.getBoundingClientRect().top;
          // the whole step (its label too) back under the top bar when the closing card still fits below
          const step = line.closest('.pmx-step');
          const sy = step ? step.getBoundingClientRect().top : y;
          const room = end.current ? Math.max(0, window.innerHeight - 12 - end.current.getBoundingClientRect().bottom) : 0;
          let d = 0;
          if (sy < limit) d = Math.max(sy - limit, -room);
          if (y - d < limit) d = y - limit;
          if (Math.abs(d) >= 1) window.scrollBy(0, d);
        }
        bringUp(end.current, line);
        if (fine()) focusQuiet(next.current);
      } catch (e) {}
    }, 260);
    return () => clearTimeout(t);
  }, [status]);

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }

  function verify() {
    if (status !== 'open') return;
    // Enter twice (or held) after a wrong try, nothing changed: the same press, not one more wrong answer
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === val) return;
    const r = check(it, val, tries);
    if (r.empty) {
      if (msg) setMsg(null); // an old red line must not make the page count this press as a wrong answer
      return;                // the page itself points at the empty box (mp-runtime)
    }
    if (r.note) {
      say('warn', r.note);
      if (fine()) focusQuiet(inRef.current, true);
      return;
    }
    if (r.ok) {
      // the step-card turns "done" first (an "ok" row named "מצאו את המעריך החסר"), the banner 120ms later ("win")
      setMsg(null); setBad(false);
      endAt.current = now();
      setStatus('done');
      clearTimeout(winT.current);
      winT.current = setTimeout(() => { setWin(true); setCount((n) => n + 1); }, 120);
      return;
    }
    again.current = { at: now(), v: val };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    // the same wrong value again: the shake plays again
    const el = inRef.current;
    if (el && bad) { el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); }
    setBad(true);
    say('err', r.msg);
    if (fine()) focusQuiet(inRef.current, true);
  }
  function edit(v) {
    setVal(v);
    setBad(false);
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function show() {
    if (status !== 'open' || now() - showAt.current < AGAIN_MS) return;
    setMsg(null); setBad(false);
    endAt.current = now();
    setStatus('shown');
  }
  function fresh() {
    if (status !== 'open' && now() - endAt.current < AGAIN_MS) return; // the second tap of a double tap
    clearTimeout(winT.current);
    setIt(deck.current());
    setRound((n) => n + 1);
    setVal(''); setBad(false); setMsg(null); setTries(0); setStatus('open'); setWin(false);
    again.current = null; showAt.current = -1e9;
    // the new exercise just under the top bar (never the page top); on a computer the cursor in the box
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine()) focusQuiet(top.current && top.current.querySelector('.pmx-in'));
      } catch (e) {}
    }, 80);
  }

  const open = status === 'open';
  const parts = rowParts(it);
  const box = (
    <span className="pmx-pow">
      <span className="pmx-b" aria-hidden="true">{it.a}</span>
      <input
        {...BOX} ref={inRef} value={val} maxLength={3}
        className={`pmx-in${bad ? ' bad' : ''}`}
        onChange={(x) => edit(x.target.value)}
        onKeyDown={(x) => { if (x.key === 'Enter') { x.preventDefault(); if (!x.repeat) verify(); } }}
        aria-label={TEXT.aria} aria-describedby={`${sid}-q`} data-kp-mode="num"
      />
    </span>
  );
  const frac = (
    <span className="nw-fr pmx-fr">
      <span>{parts.num === null ? box : <M s={parts.num} />}</span>
      <span>{parts.den === null ? box : <M s={parts.den} />}</span>
    </span>
  );
  const side = (
    <span className="pmx-side" aria-hidden="true">
      {it.flip ? <><M s={parts.res} /><span className="pmx-eq">=</span></> : <><span className="pmx-eq">=</span><M s={parts.res} /></>}
    </span>
  );
  const state = status === 'open' ? 'open' : status === 'shown' ? 'shown' : win ? 'done' : 'wait';

  return (
    <div className="pmx" ref={wrap}>
      <div className="card pmx-card" ref={top}>
        <div className="pmx-top">
          <span className="card-t pmx-tag">{TEXT.title}</span>
          {count > 0 && <span className="pmx-count">{countLine(count)}</span>}
        </div>
        <p className="pmx-intro">{TEXT.intro}</p>
        <div className="pmx-body" key={round}>
          <div className={`step-card pmx-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' pmx-was-shown' : ''}`}>
            <div className="step-label pmx-label">{TEXT.label}</div>
            {open && (
              <div className="pmx-ask" data-kp-scope="">
                <div className={`pmx-row is-${it.fam.toLowerCase()}`} dir="ltr" ref={rowRef}>
                  {it.flip ? <>{side}{frac}</> : <>{frac}{side}</>}
                </div>
                <span className="pmx-sr" id={`${sid}-q`}>{rowAria(it)}</span>
                <div className={`pmx-go${tries >= 3 ? ' has-show' : ''}`} ref={goRef}>
                  <button type="button" className="btn bp pmx-check" data-kp-ok="" onClick={verify}>{TEXT.check}</button>
                  {tries >= 3 && <button type="button" className="btn pmx-show" onClick={show}>{TEXT.show}</button>}
                </div>
                {msg && (
                  <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err pmx-fb' : 'feedback-warn pmx-warn'}>
                    <Glued text={msg.text} wrap />
                  </div>
                )}
              </div>
            )}
            {status === 'done' && (
              <p className="pmx-done" ref={lineRef}><span className="pmx-tick" aria-hidden="true">✓</span><Chain s={solvedLine(it)} /></p>
            )}
            {status === 'shown' && <p className="pmx-shown" ref={lineRef}><Chain s={solvedLine(it)} /></p>}
          </div>
        </div>
      </div>

      {state === 'done' && (
        <div className="banner pmx-banner" ref={end}>
          <p className="pmx-lesson"><Glued text={lesson(it)} wrap /></p>
          <button type="button" className="btn bp pmx-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="card pmx-end" ref={end}>
          <p className="pmx-lesson"><Glued text={lesson(it)} wrap /></p>
          <div className="center"><button type="button" className="btn bp pmx-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {state === 'open' && (
        <div className="center pmx-skip">
          <button type="button" className="btn pmx-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
