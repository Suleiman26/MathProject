'use client';
/* "מתי עוברים את האלף?" (qtypes pr-1-2-e): a chip of tab "תרגול נוסף" in chapter "1. הבנת חזקות"
   (src/components/MoreTab.jsx via ./more.jsx Ch1More; link ?ch=1. הבנת חזקות&sub=תרגול נוסף&type=pr-1-2-e).
   First a guess (typed, NOT graded: no step-card, no stats row): at which exponent does bⁿ pass 1000?
   Then ONE step-card "מצאו במחוון את המעריך" (its .step-label names the stats rows) with ONE message slot:
   a chart (a bar per exponent 1…n; the scale = max(bⁿ, 1000), so past 1000 the earlier bars and the 1000 line
   shrink down), the readout, − / slider / +, "בדיקה". Right: the step turns "done", the banner 120ms later.
   "הצגת התשובה" (after 3 wrong tries) sets the slider and ends the card, sends nothing.
   Double taps: "בדיקה" twice within 400ms after a wrong try with the slider unmoved = ONE try (a window capture
   listener: mp-runtime listens on the document in the capture phase); "הצגת התשובה" / "תרגיל חדש" ignore taps
   for 400ms after they appear. Held Enter in the guess box = one guess.
   Logic: ./pass-thousand.js. Styles: src/styles/qt-pr-1-2-e.css (classes pbe-). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-1-2-e.css';
import { M } from '../new/rich';
import {
  NMAX, LIMIT, pow, answerOf, makeDeck, check, lesson, guessLine, readGuess, question, readout, countLine, TEXT,
} from './pass-thousand';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const AGAIN_MS = 400;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const focusQuiet = (el) => { if (el && el.isConnected) { try { el.focus({ preventScroll: true }); } catch (e) {} } };
const nb = (s) => String(s).replace(/ /g, ' ');

function topLimit() {
  try { const tb = document.querySelector('.mp-topbar'); return (tb ? Math.max(0, tb.getBoundingClientRect().bottom) : 0) + 12; } catch (e) { return 70; }
}
function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - topLimit());
  if (over > 0) window.scrollBy({ top: over, behavior: fine() ? 'smooth' : 'instant' });
}

/* Hebrew with [[math]]: the math piece stays on one line with "ב-" / "ל-" / "מ-" / "ו-" before it and the
   punctuation after it */
function Glued({ text }) {
  const seg = String(text).split(/(\[\[.*?\]\])/);
  const out = [];
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s.startsWith('[[')) { out.push(s); continue; }
    const before = /(?:^|\s)((?:ב-|ל-|מ-|ו-)?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;?!]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    out.push(<span className="pbe-glue" key={i}>{pre}<M s={nb(s.slice(2, -2))} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

/* the chart: one bar per exponent 1…n; heights against max(bⁿ, 1000), the 1000 line moves with the scale */
function Chart({ b, n }) {
  const top = Math.max(pow(b, n), LIMIT) * 1.08;
  const pct = (v) => `${Math.max(0, (v / top) * 100)}%`;
  return (
    <div className="pbe-chart" aria-hidden="true">
      <div className="pbe-plot">
        <div className="pbe-line" style={{ bottom: pct(LIMIT) }}><span>1000</span></div>
        {Array.from({ length: NMAX }, (_, i) => i + 1).map((k) => (
          <div key={k} className={`pbe-col${k === n ? ' is-now' : ''}${k > n ? ' is-off' : ''}${pow(b, k) > LIMIT ? ' is-past' : ''}`}>
            <span className="pbe-bar" style={{ height: k > n ? '0%' : pct(pow(b, k)) }} />
          </div>
        ))}
      </div>
      <div className="pbe-axis" dir="ltr">
        {Array.from({ length: NMAX }, (_, i) => <span key={i} className={i + 1 === n ? 'is-now' : ''}>{i + 1}</span>)}
      </div>
    </div>
  );
}

let ideaShown = false;

export default function PassThousand() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [gIn, setGIn] = useState('');
  const [guess, setGuess] = useState(null);     // the locked guess (a number)
  const [note, setNote] = useState(null);       // a yellow note under the guess box
  const [n, setN] = useState(1);
  const [msg, setMsg] = useState(null);         // the ONE message of the step { text, seq }
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState('open'); // 'open' | 'done' | 'shown'
  const [win, setWin] = useState(false);
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const live = useRef(1);
  const winT = useRef(null);
  const wrap = useRef(null);
  const top = useRef(null);
  const gRef = useRef(null);
  const stepRef = useRef(null);
  const msgRef = useRef(null);
  const readRef = useRef(null);                 // the readout: kept on screen (the chart may scroll up)
  const end = useRef(null);
  const next = useRef(null);
  live.current = n;
  const N = answerOf(it.b);

  useEffect(() => { ideaShown = true; }, []);
  useEffect(() => () => clearTimeout(winT.current), []);

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.pbe-check, .pbe-show, .pbe-next');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const k = now();
      let block;
      if (t.classList.contains('pbe-check')) {
        const g = again.current;
        block = !!g && k - g.at < AGAIN_MS && g.v === live.current;
      } else if (t.classList.contains('pbe-show')) block = k - showAt.current < AGAIN_MS;
      else block = k - endAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  // the slider step opens: the whole step on screen (the keypad has closed)
  useEffect(() => {
    if (guess === null) return undefined;
    const t = setTimeout(() => bringUp(stepRef.current, null), 260);
    return () => clearTimeout(t);
  }, [guess]);

  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, readRef.current), 160);
    return () => clearTimeout(t);
  }, [msg]);

  // the end: the step must not sit under the top bar, then the closing card comes on screen
  useEffect(() => {
    if (status === 'open') return undefined;
    const t = setTimeout(() => {
      try {
        const st = stepRef.current;
        if (st && st.isConnected) {
          const limit = topLimit();
          const y = st.getBoundingClientRect().top;
          if (y < limit) window.scrollBy(0, y - limit);
        }
        bringUp(end.current, readRef.current);
        if (fine()) focusQuiet(next.current);
      } catch (e) {}
    }, 260);
    return () => clearTimeout(t);
  }, [status]);

  function takeGuess() {
    if (guess !== null) return;
    const r = readGuess(gIn);
    if (r.empty) {
      const el = gRef.current;
      if (el) { focusQuiet(el); el.classList.remove('mp-need'); void el.offsetWidth; el.classList.add('mp-need'); setTimeout(() => el.classList.remove('mp-need'), 1400); }
      return;
    }
    if (r.note) { setNote(r.note); return; }
    setNote(null);
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
    setGuess(r.v);
  }
  function move(k) {
    if (status !== 'open') return;
    setN(Math.min(NMAX, Math.max(1, k)));
  }
  function verify() {
    if (status !== 'open' || guess === null) return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === n) return;
    const r = check(it, n, tries);
    if (r.ok) {
      setMsg(null);
      endAt.current = now();
      setStatus('done');
      clearTimeout(winT.current);
      winT.current = setTimeout(() => { setWin(true); setCount((c) => c + 1); }, 120);
      return;
    }
    again.current = { at: now(), v: n };
    if (tries + 1 === 3) showAt.current = now();
    setTries((c) => c + 1);
    seq.current += 1;
    setMsg({ text: r.msg, seq: seq.current });
  }
  function show() {
    if (status !== 'open' || now() - showAt.current < AGAIN_MS) return;
    setMsg(null);
    setN(N);
    endAt.current = now();
    setStatus('shown');
  }
  function fresh() {
    if (status !== 'open' && now() - endAt.current < AGAIN_MS) return;
    clearTimeout(winT.current);
    setIt(deck.current());
    setRound((c) => c + 1);
    setGIn(''); setGuess(null); setNote(null); setN(1);
    setMsg(null); setTries(0); setStatus('open'); setWin(false);
    again.current = null; showAt.current = -1e9;
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine()) focusQuiet(gRef.current);
      } catch (e) {}
    }, 80);
  }

  const open = status === 'open';
  const state = status === 'shown' ? 'shown' : status === 'done' ? (win ? 'done' : 'wait') : 'open';
  const closing = guess !== null ? `${lesson(it)} ${guessLine(it, guess)}` : lesson(it);

  return (
    <div className="pbe" ref={wrap}>
      <div className="card pbe-card" ref={top}>
        <div className="pbe-top">
          <span className="card-t pbe-tag">{TEXT.title}</span>
          {count > 0 && <span className="pbe-count">{countLine(count)}</span>}
        </div>
        <p className="pbe-intro">{TEXT.intro}</p>
        <div className="pbe-body" key={round}>
          <p className="pbe-q"><Glued text={question(it)} /></p>

          {guess === null ? (
            <div className="pbe-guess" data-kp-scope="">
              <div className="pbe-grow">
                <span className="pbe-gl">{TEXT.guessLabel}:</span>
                <span className="pbe-gx" dir="ltr">
                  <M s={nb('n =')} />
                  <input
                    {...BOX} ref={gRef} value={gIn} maxLength={2} className="pbe-in"
                    onChange={(x) => { setGIn(x.target.value); if (note) setNote(null); }}
                    onKeyDown={(x) => { if (x.key === 'Enter') { x.preventDefault(); if (!x.repeat) takeGuess(); } }}
                    aria-label={TEXT.guessAria} data-kp-mode="num"
                  />
                </span>
              </div>
              <div className="center">
                <button type="button" className="btn bp pbe-gok" data-kp-ok="" onClick={takeGuess}>{TEXT.guessGo}</button>
              </div>
              {note && <div className="feedback-warn pbe-warn">{note}</div>}
            </div>
          ) : (
            <p className="pbe-chip"><span>{TEXT.guessLabel}:</span> <M s={nb(`n = ${guess}`)} /></p>
          )}

          {guess !== null && (
            <div ref={stepRef} className={`step-card pbe-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' pbe-was-shown' : ''}`}>
              <div className="step-label">{TEXT.label}</div>
              <Chart b={it.b} n={n} />
              <p ref={readRef} className={`pbe-read${pow(it.b, n) > LIMIT ? ' is-past' : ''}`} aria-live="polite"><M s={nb(readout(it, n))} /></p>
              <div className="pbe-slide" dir="ltr">
                <button type="button" className="btn pbe-step-btn" onClick={() => move(n - 1)} disabled={!open || n <= 1} aria-label={TEXT.less}>−</button>
                <input
                  type="range" min={1} max={NMAX} step={1} value={n} disabled={!open} className="pbe-range"
                  onChange={(x) => move(Number(x.target.value))} aria-label={TEXT.slider} aria-valuetext={`n = ${n}`}
                />
                <button type="button" className="btn pbe-step-btn" onClick={() => move(n + 1)} disabled={!open || n >= NMAX} aria-label={TEXT.more}>+</button>
              </div>
              {open && (
                <div className={`pbe-go${tries >= 3 ? ' has-show' : ''}`}>
                  <button type="button" className="btn bp pbe-check" onClick={verify}>{TEXT.check}</button>
                  {tries >= 3 && <button type="button" className="btn pbe-show" onClick={show}>{TEXT.show}</button>}
                </div>
              )}
              {open && msg && <div key={msg.seq} ref={msgRef} className="fb err pbe-fb"><Glued text={msg.text} /></div>}
              {status === 'done' && <p className="pbe-done"><span className="pbe-tick" aria-hidden="true">✓</span><M s={nb(`n = ${N}`)} /></p>}
            </div>
          )}
        </div>
      </div>

      {state === 'done' && (
        <div className="banner pbe-banner" ref={end}>
          <p className="pbe-lesson"><Glued text={closing} /></p>
          <button type="button" className="btn bp pbe-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="card pbe-end" ref={end}>
          <p className="pbe-lesson"><Glued text={closing} /></p>
          <div className="center"><button type="button" className="btn bp pbe-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {state === 'open' && (
        <div className="center pbe-skip">
          <button type="button" className="btn pbe-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
