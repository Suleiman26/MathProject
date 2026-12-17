'use client';
/* "כפל וחילוק באותו תרגיל" (qtypes pr-2-2-g): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות"
   (src/components/MoreTab.jsx via ./more.jsx Ch2More;
   link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-2-g).
   A multiplication AND a division of powers of one base, drawn as the chapter draws every division: a
   fraction (never "÷", board #122): 3⁴ · 3⁵ over 3⁷ = 3^□. Step 1: the student types the exponent into the box
   raised at the base. Step 2 (only when the chapter asks for the number, bigOk): the number itself; otherwise
   the chapter's "stays a power" line.
   Each step is a step-card (its fixed .step-label names the stats rows) with ONE message slot inside it.
   A right step: its row becomes the solved line (no box stays: mp-runtime would paint a leftover box green)
   and the step-card turns "done" (an "ok" row); after the last one the banner follows 120ms later ("win").
   "הצגת התשובה" sends nothing; a card with a shown step ends in a plain card, not counted.
   Double taps: "בדיקה" twice within 400ms after a wrong try with the same value = ONE try (a window capture
   listener: mp-runtime listens on the document in the capture phase, so stopPropagation in onClick is too
   late); "הצגת התשובה" and "תרגיל חדש" ignore taps for 400ms after they appear. Held Enter = one check.
   Logic: ./mul-div.js. Styles: src/styles/qt-pr-2-2-g.css (classes pmd-*). */
import React, { useEffect, useId, useRef, useState } from 'react';
import '@/styles/qt-pr-2-2-g.css';
import { M } from '../new/rich';
import {
  makeDeck, check, exercise, rowAria, line1, line2, head2, aria2, lesson, asks, countLine, TEXT,
} from './mul-div';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const AGAIN_MS = 400; // a second press this soon = the same tap twice
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => typeof document !== 'undefined' && document.documentElement.classList.contains('kp-open');
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const focusQuiet = (el, select) => {
  if (!el || !el.isConnected) return;
  try { el.focus({ preventScroll: true }); if (select) el.select(); } catch (e) {}
};
const nb = (s) => String(s).replace(/ /g, ' '); // no-break spaces: math never breaks inside a piece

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
   so the lowest of `els` that can fit sits above the keypad while `keep` (the step's row) stays below the
   top limit. `els` go lowest first (the message, then the buttons). */
function keepAboveKeypad(els, keep) {
  const r = document.documentElement;
  if (!r.classList.contains('kp-open')) return;
  const kp = parseFloat(getComputedStyle(r).getPropertyValue('--kp-h')) || 0;
  const bottom = window.innerHeight - kp - 12;
  const room = keep && keep.isConnected ? keep.getBoundingClientRect().top - topLimit() : Infinity;
  let d = null;
  for (const el of els) {
    if (!el || !el.isConnected) continue;
    const over = el.getBoundingClientRect().bottom - bottom;
    if (over <= room) { d = over > 0 ? over : Math.min(0, room); break; }
  }
  if (d === null) d = room === Infinity ? 0 : room;
  if (Math.abs(d) >= 1) window.scrollBy(0, d);
}

/* no keypad: bring el fully on screen, keeping `keep` at least 70px from the top */
function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - 70);
  if (over > 0) window.scrollBy({ top: over, behavior: fine() ? 'smooth' : 'instant' });
}

/* Hebrew with [[math]]: a math piece stays on one line with the "ב-" / "מ-" … before it and the punctuation
   after it. With `wrap`, a chain of 3+ parts may wrap before an "=", never inside a power or the fraction. */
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
      out.push(
        <span className="pmd-glue" key={i}>
          <span className="pmd-ci" dir="ltr">
            {parts.map((p, n) => <React.Fragment key={n}>{n ? ' ' : ''}<M s={nb(n ? `= ${p}` : p)} /></React.Fragment>)}
          </span>
          {post}
        </span>,
      );
      continue;
    }
    out.push(<span className="pmd-glue" key={i}>{pre}<M s={nb(s.slice(2, -2))} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

/* a solved / shown line: one piece per "=", so it wraps only before an "=" (and stays left to right) */
function Chain({ s }) {
  return (
    <span className="pmd-chain" dir="ltr">
      {s.split(' = ').map((p, i) => <M key={i} s={nb(i ? `= ${p}` : p)} />)}
    </span>
  );
}

/* one step: its row with the box, "בדיקה" (+ "הצגת התשובה" after 3 counted wrong tries), its ONE message */
function Step({ it, step, onEnd, focusKp }) {
  const [val, setVal] = useState('');
  const [bad, setBad] = useState(false);        // the box is red until the student types again
  const [msg, setMsg] = useState(null);         // { kind: 'err' | 'warn', text, seq }
  const [tries, setTries] = useState(0);        // counted wrong tries (notes never count)
  const [status, setStatus] = useState('open'); // 'open' | 'done' | 'shown'
  const sid = useId();
  const seq = useRef(0);
  const again = useRef(null);                   // { at, v } of the last counted wrong try
  const showAt = useRef(-1e9);
  const live = useRef({ val: '' });
  const cardRef = useRef(null);
  const rowRef = useRef(null);
  const inRef = useRef(null);
  const goRef = useRef(null);
  const msgRef = useRef(null);
  live.current = { val };

  // "בדיקה" twice (or the keypad's ✓ twice) after a wrong try, nothing changed: the second press is swallowed
  // before anything sees it; "הצגת התשובה" right after it appeared too
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.pmd-check, .pmd-show');
      if (!t || !cardRef.current || !cardRef.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('pmd-check')) {
        const g = again.current;
        block = !!g && n - g.at < AGAIN_MS && g.v === live.current.val;
      } else block = n - showAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  // step 2 opens after step 1: on a computer the cursor moves into its box; on a phone the site keypad moves
  // on by itself after a right answer (after "הצגת התשובה" the box is focused, or the keypad would close).
  // Then the row and "בדיקה" above the keypad (after its own move), or the step into view.
  useEffect(() => {
    if (step !== 2) return undefined;
    const kp = kpOpen();
    if (fine() || (focusKp && kp)) focusQuiet(inRef.current);
    const t = setTimeout(() => {
      if (kpOpen()) keepAboveKeypad([goRef.current], rowRef.current);
      else bringUp(goRef.current, rowRef.current);
    }, kp ? 320 : 60);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // every message (red and yellow) on screen: above the keypad when it is open (the row kept), else in view
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => {
      if (kpOpen()) keepAboveKeypad([msgRef.current, goRef.current], rowRef.current);
      else bringUp(msgRef.current, rowRef.current);
    }, 160); // after the keypad's own scroll
    return () => clearTimeout(t);
  }, [msg]);

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }

  function verify() {
    if (status !== 'open') return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === val) return; // Enter twice / held: the same press
    const r = check(it, step, val, tries);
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
      setMsg(null); setBad(false);
      setStatus('done');
      onEnd('done');
      return;
    }
    again.current = { at: now(), v: val };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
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
    setStatus('shown');
    onEnd('shown');
  }

  const input = (
    <input
      {...BOX} ref={inRef} value={val} maxLength={step === 1 ? 3 : 9}
      className={`pmd-in ${step === 1 ? 'pmd-ex' : 'pmd-val'}${bad ? ' bad' : ''}`}
      onChange={(x) => edit(x.target.value)}
      onKeyDown={(x) => { if (x.key === 'Enter') { x.preventDefault(); if (!x.repeat) verify(); } }}
      aria-label={step === 1 ? TEXT.ariaExp : TEXT.ariaVal} aria-describedby={`${sid}-q`} data-kp-mode="num"
    />
  );
  const line = step === 1 ? line1(it) : line2(it);

  return (
    <div ref={cardRef} className={`step-card pmd-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' pmd-was-shown' : ''}`}>
      <div className="step-label pmd-label">{TEXT.labels[step]}</div>
      {status === 'open' && (
        <div className="pmd-ask" data-kp-scope="">
          {step === 1 ? (
            <div className="pmd-row" dir="ltr" ref={rowRef}>
              <span className="pmd-frac" aria-hidden="true"><M s={nb(exercise(it))} /></span>
              <span className="pmd-rhs">
                <span className="pmd-eq" aria-hidden="true">=</span>
                <span className="pmd-pow"><span className="pmd-b" aria-hidden="true">{it.a}</span>{input}</span>
              </span>
            </div>
          ) : (
            <div className="pmd-row2" dir="ltr" ref={rowRef}>
              <span aria-hidden="true"><M s={head2(it)} /></span>
              <span className="pmd-eq" aria-hidden="true">=</span>
              {input}
            </div>
          )}
          <span className="pmd-sr" id={`${sid}-q`}>{step === 1 ? rowAria(it) : aria2(it)}</span>
          <div className={`pmd-go${tries >= 3 ? ' has-show' : ''}`} ref={goRef}>
            <button type="button" className="btn bp pmd-check" data-kp-ok="" onClick={verify}>{TEXT.check}</button>
            {tries >= 3 && <button type="button" className="btn pmd-show" onClick={show}>{TEXT.show}</button>}
          </div>
          {msg && (
            <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err pmd-fb' : 'feedback-warn pmd-warn'}>
              <Glued text={msg.text} wrap />
            </div>
          )}
        </div>
      )}
      {status === 'done' && (
        <p className="pmd-done"><span className="pmd-tick" aria-hidden="true">✓</span><Chain s={line} /></p>
      )}
      {status === 'shown' && <p className="pmd-shown"><Chain s={line} /></p>}
    </div>
  );
}

/* the idea's own card opens only the FIRST visit of this chip in a page session */
let ideaShown = false;

export default function MulDiv() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [s1, setS1] = useState('open');   // 'open' | 'done' | 'shown'
  const [s2, setS2] = useState('wait');   // 'wait' (step 1 open) | 'none' (number not asked) | 'open' | 'done' | 'shown'
  const [win, setWin] = useState(false);  // the banner (120ms after the last step-card's "done")
  const [count, setCount] = useState(0);
  const endAt = useRef(-1e9);
  const winT = useRef(null);
  const wrap = useRef(null);
  const top = useRef(null);
  const end = useRef(null);
  const next = useRef(null);

  useEffect(() => { ideaShown = true; }, []);
  useEffect(() => () => clearTimeout(winT.current), []);

  // a tap on "תרגיל חדש" right after it appeared is the second tap of a double tap on "בדיקה": swallowed
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.pmd-next');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      if (now() - endAt.current < AGAIN_MS) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  const finished = s1 !== 'open' && (s2 === 'none' || s2 === 'done' || s2 === 'shown');
  const anyShown = s1 === 'shown' || s2 === 'shown';

  function finish(shown) {
    endAt.current = now();
    clearTimeout(winT.current);
    if (!shown) winT.current = setTimeout(() => { setWin(true); setCount((n) => n + 1); }, 120);
  }
  function end1(kind) {
    setS1(kind);
    if (asks(it)) setS2('open');
    else { setS2('none'); finish(kind === 'shown'); }
  }
  function end2(kind) {
    setS2(kind);
    finish(kind === 'shown' || s1 === 'shown');
  }

  // the end: the last box is gone, the keypad closes and the top bar comes back. The last solved line must
  // not sit under it; then the closing card comes on screen (that line kept); on a computer the cursor on its button
  useEffect(() => {
    if (!finished) return undefined;
    const t = setTimeout(() => {
      try {
        const lines = wrap.current ? wrap.current.querySelectorAll('.pmd-done, .pmd-shown') : [];
        const line = lines.length ? lines[lines.length - 1] : null;
        if (line && line.isConnected) {
          const tb = document.querySelector('.mp-topbar');
          const limit = (tb ? tb.getBoundingClientRect().height : 0) + 12;
          const y = line.getBoundingClientRect().top;
          const stepEl = line.closest('.pmd-step');
          const sy = stepEl ? stepEl.getBoundingClientRect().top : y;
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
  }, [finished]);

  function fresh() {
    if (finished && now() - endAt.current < AGAIN_MS) return; // the second tap of a double tap
    clearTimeout(winT.current);
    setIt(deck.current());
    setRound((n) => n + 1);
    setS1('open'); setS2('wait'); setWin(false);
    // the new exercise just under the top bar (never the page top); on a computer the cursor in the box
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine()) focusQuiet(top.current && top.current.querySelector('.pmd-in'));
      } catch (e) {}
    }, 80);
  }

  return (
    <div className="pmd" ref={wrap}>
      <div className="card pmd-card" ref={top}>
        <div className="pmd-top">
          <span className="card-t pmd-tag">{TEXT.title}</span>
          {count > 0 && <span className="pmd-count">{countLine(count)}</span>}
        </div>
        <p className="pmd-intro">{TEXT.intro}</p>
        <div className="pmd-body" key={round}>
          <Step it={it} step={1} onEnd={end1} />
          {s2 === 'none' && <p className="pr-big pmd-big">{TEXT.big}</p>}
          {s2 !== 'wait' && s2 !== 'none' && <Step it={it} step={2} onEnd={end2} focusKp={s1 === 'shown'} />}
        </div>
      </div>

      {finished && !anyShown && win && (
        <div className="banner pmd-banner" ref={end}>
          <p className="pmd-lesson"><Glued text={lesson(it)} wrap /></p>
          <button type="button" className="btn bp pmd-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {finished && anyShown && (
        <div className="card pmd-end" ref={end}>
          <p className="pmd-lesson"><Glued text={lesson(it)} wrap /></p>
          <div className="center"><button type="button" className="btn bp pmd-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {!finished && (
        <div className="center pmd-skip">
          <button type="button" className="btn pmd-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
