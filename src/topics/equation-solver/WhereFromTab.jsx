'use client';
/* "מאיפה הגיע כל חלק?" (qtypes es-5-2-f): a chip of tab "תרגול נוסף" in chapter "5. שאלות מילוליות"
   (mounted by ./ChapterHost.jsx; link ?ch=5. שאלות מילוליות&sub=תרגול נוסף&type=where-from).
   Step 1 "מאיפה הגיע כל חלק?": a story with marked phrases (pills) and its equation under it, each part a chip.
   Drag a chip onto a pill (../powers-roots/drag-place.js) or tap a chip, then a pill; a tap on a filled pill takes
   its part back. The chips stay in the equation (it must stay readable); a placed part colours its pill.
   "בדיקה" with every part placed = one check: all right → .step-card.done (one ok); else the right parts lock, the
   wrong pills turn red and a SHORT fb err is counted (mp-runtime skips added nodes with more than 40 elements), with
   the reasons in a card under it. Not all placed → feedback-warn (not a try); the same places again → not a new try.
   Step 2 "פותרים את המשוואה": type x, or solve step by step first (SolveInSteps, board #193); right → a short banner (the win) + the solution card beside it.
   3 wrong tries in a step → "הצגת התשובה" (end card, not counted).
   Logic: ./whereFrom.js. Styles: src/styles/qt-es-5-2-f.css (classes wf-*). Brief: design/qtypes-build/
   _night-build/brief-es-5-2-f.md. */
import React, { useEffect, useRef, useState } from 'react';
import { M, Rich } from '../new/rich';
import { useDragPlace, moveTo } from '../powers-roots/drag-place';
import { deck as makeDeck, checkPlaces, checkX, win, TAG, ASK, LABELS, TEXT } from './whereFrom';
import SolveInSteps from '@/components/eqbox/SolveInSteps';
import { answerBox, stepHead } from '@/components/eqbox/solve-steps';
import '@/styles/qt-es-5-2-f.css';

const GUARD_MS = 400;
const COLORS = ['var(--a-600)', '#7457d6', '#c27410', '#cf3f6b'];
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => { try { return document.documentElement.classList.contains('kp-open'); } catch (e) { return false; } };
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const BOX = { type: 'text', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const plain = (s) => String(s).replace(/\[\[|\]\]/g, '').replace(/\*/g, '·');

export default function WhereFromTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [ex, setEx] = useState(() => deck.current());
  const n = ex.parts.length;
  const [at, setAt] = useState(() => Array(n).fill(null));
  const [sel, setSel] = useState(0);
  const [lock, setLock] = useState(() => Array(n).fill(false));
  const [bad, setBad] = useState(() => Array(n).fill(false));
  const [step, setStep] = useState(1);
  const [xv, setXv] = useState('');
  const [msg, setMsg] = useState(null);           // { kind: 'err' | 'warn', text, lines, n }
  const [tries, setTries] = useState(0);
  const [won, setWon] = useState(false);
  const [shown, setShown] = useState(false);
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const wrap = useRef(null);
  const cardRef = useRef(null);
  const stepRefs = useRef({});
  const box = useRef(null);
  const lastAct = useRef(0);
  const lastBad = useRef('');
  const over = won || shown;
  const open = step === 1 && !over;

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.wf-go, .wf-new, .wf-other, .wf-show');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      if (performance.now() - lastAct.current < GUARD_MS) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  const say = (kind, text, lines) => setMsg({ kind, text, lines, n: ++seq.current });
  const clearWarn = () => { if (msg && msg.kind === 'warn') setMsg(null); };
  function lift(which = step) {
    setTimeout(() => {
      try {
        const st = stepRefs.current[which];
        if (!st) return;
        const end = st.querySelector('.wf-why') || st.querySelector('.wf-act') || st.querySelector('.fb, .feedback-warn') || st;
        const k = document.querySelector('.kp');
        if (k && kpOpen()) {
          const below = end.getBoundingClientRect().bottom + 12 - k.getBoundingClientRect().top;
          const room = (answerBox(st) || st).getBoundingClientRect().top - 70;
          const by = Math.min(below, room);
          if (by > 0) window.scrollBy(0, by);
          return;
        }
        const tb = document.querySelector('.mp-topbar');
        const bar = (tb ? tb.getBoundingClientRect().height : 0) + 8;
        const by = Math.min(end.getBoundingClientRect().bottom - (window.innerHeight - 8), stepHead(st).getBoundingClientRect().top - bar);
        if (by > 1) window.scrollBy({ top: by, behavior: still() ? 'auto' : 'smooth' });
      } catch (e) {}
    }, 70);
  }
  function showEnd() {
    setTimeout(() => {
      try {
        const el = wrap.current && (wrap.current.querySelector('.wf-sol') || wrap.current.querySelector('.wf-new'));
        if (!el) return;
        const by = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
        if (by > 1) window.scrollBy(0, by);
      } catch (e) {}
    }, 120);
  }
  const blur = () => { try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {} };
  const focusBox = () => setTimeout(() => { try { const el = box.current; if (el && !el.readOnly) el.focus({ preventScroll: true }); } catch (e) {} }, 0);

  /** the next part still without a phrase after `from` (cyclic) */
  const free = (a, from) => { for (let d = 1; d <= n; d++) { const j = (from + d + n) % n; if (a[j] === null && !lock[j]) return j; } return null; };
  function place(i, p) {
    if (!open || lock[i]) return;
    if (p !== null) { const o = at.indexOf(p); if (o >= 0 && lock[o]) return; }
    const nx = moveTo(at, i, p);
    setAt(nx);
    setBad((b) => b.map((x, k) => (nx[k] !== at[k] ? false : x)));
    clearWarn();
    setSel(p === null ? i : free(nx, i));
  }
  const drag = useDragPlace({ wrap, can: (i) => open && !lock[i], onDrop: (i, t) => place(i, t === 'pile' ? null : Number(t)) });

  function tapChip(i) {
    if (!drag.tapped() || !open || lock[i]) return;
    setSel(i);
    clearWarn();
  }
  function tapPill(j) {
    if (!open) return;
    const o = at.indexOf(j);
    if (o >= 0 && lock[o]) return;
    if (sel !== null && sel !== o) { place(sel, j); return; }
    if (o >= 0) { place(o, null); return; }
    say('warn', TEXT.pickFirst);
  }

  function verify1() {
    const key = at.join('|');
    const r = checkPlaces(ex, at);
    // the same places as the last wrong check: its message as a yellow note, not a new try
    if (lastBad.current === key) { say('warn', r.msg, r.lines); lift(1); return; }
    if (r.format) { say('warn', r.msg); setSel(free(at, -1)); lift(1); return; }
    setLock(lock.map((x, k) => x || r.right[k]));
    if (r.ok) {
      setStep(2); setMsg(null); setSel(null); setTries(0); lastBad.current = '';
      if (fine() || kpOpen()) focusBox();
      lift(2);
      return;
    }
    lastBad.current = key;
    setTries((t) => t + 1);
    setBad(r.right.map((x) => !x));
    setSel(null);
    say('err', r.msg, r.lines);
    lift(1);
  }
  function verify2() {
    const r = checkX(xv, ex);
    if (r.ok) { setMsg(null); setWon(true); setCount((c) => c + 1); blur(); showEnd(); return; }
    // the same wrong answer again: its message as a yellow note, not a new try (the runtime counts a red one again)
    if (r.format || lastBad.current === xv.trim()) say('warn', r.msg);
    else { lastBad.current = xv.trim(); setTries((t) => t + 1); say('err', r.msg); }
    if (fine() || kpOpen()) focusBox();
    lift(2);
  }
  function verify(s) {
    if (over || s !== step) return;
    lastAct.current = performance.now();
    if (s === 1) verify1(); else verify2();
  }
  function reveal() {
    lastAct.current = performance.now();
    setAt(ex.parts.map((p) => p.ph)); setLock(Array(n).fill(true)); setBad(Array(n).fill(false)); setSel(null);
    setShown(true); setMsg(null); blur(); showEnd();
  }
  function fresh() {
    lastAct.current = performance.now();
    const nx = deck.current();
    const m = nx.parts.length;
    setEx(nx); setAt(Array(m).fill(null)); setSel(0); setLock(Array(m).fill(false)); setBad(Array(m).fill(false));
    setStep(1); setXv(''); setMsg(null); setTries(0); setWon(false); setShown(false); lastBad.current = '';
    setTimeout(() => {
      try {
        const p = wrap.current && wrap.current.closest('[role="tabpanel"]');
        if (!p) return;
        const y = Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68);
        if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  const ghost = drag.ghost;
  const showBtn = tries >= 3 && <button type="button" className="btn nw-show wf-show" onClick={reveal}>הצגת התשובה</button>;
  const setRef = (s) => (el) => { stepRefs.current[s] = el; };
  const msgOf = (s) => {
    if (!msg || step !== s || over) return null;
    const cls = msg.kind === 'warn' ? 'feedback-warn nw-warn wf-msg' : 'fb err wf-msg';
    if (msg.lines) {
      /* the counted message stays short; the reasons (math) sit in the card right under it */
      return (
        <React.Fragment key={`e${msg.n}`}>
          <div className={cls}>{msg.text}</div>
          <ul className="wf-why">{msg.lines.map((ln, k) => <li key={k}><Rich text={ln} /></li>)}</ul>
        </React.Fragment>
      );
    }
    return <div key={`e${msg.n}`} className={cls}><Rich text={msg.text} /></div>;
  };

  const pill = (j) => {
    const i = at.indexOf(j);
    const st = i < 0 ? '' : lock[i] ? ' is-ok' : bad[i] ? ' is-bad' : ' is-full';
    return (
      <button type="button" key={`p${j}`} data-drop={j} disabled={!open && i < 0}
        className={`wf-ph${st}${ghost && ghost.over === String(j) ? ' is-over' : ''}${open && sel !== null && i < 0 ? ' is-waiting' : ''}`}
        style={i >= 0 ? { '--wf-c': COLORS[i] } : undefined}
        aria-label={`${plain(ex.phrases[j])}${i >= 0 ? `: ${plain(ex.parts[i].s)}` : ''}`}
        onClick={() => tapPill(j)}>
        {i >= 0 && <span className="wf-tag" dir="ltr"><M s={ex.parts[i].s} /></span>}
        <span className="wf-ph-t"><Rich text={ex.phrases[j]} /></span>
        {st === ' is-ok' && <span className="wf-mark" aria-hidden="true">✓</span>}
        {st === ' is-bad' && <span className="wf-mark" aria-hidden="true">✕</span>}
      </button>
    );
  };
  /* the story: a punctuation mark right after a pill stays on its line (never starts the next one) */
  const storyNodes = () => {
    const out = [];
    const st = ex.story;
    for (let k = 0; k < st.length; k++) {
      const s = st[k];
      if (typeof s === 'string') { out.push(<React.Fragment key={k}>{s}</React.Fragment>); continue; }
      const nx = st[k + 1];
      const m = typeof nx === 'string' ? /^[.,:]/.exec(nx) : null;
      if (!m) { out.push(pill(s.p)); continue; }
      out.push(<span key={`g${k}`} className="wf-glue">{pill(s.p)}{m[0]}</span>);
      out.push(<React.Fragment key={`r${k}`}>{nx.slice(1)}</React.Fragment>);
      k += 1;
    }
    return out;
  };
  const chip = (i) => (
    <button type="button" key={`c${i}`} data-item={i}
      className={`wf-chip${at[i] !== null ? ' is-placed' : ''}${lock[i] ? ' is-ok' : ''}${bad[i] ? ' is-bad' : ''}${open && sel === i ? ' is-sel' : ''}${ghost && ghost.item === i ? ' is-lifted' : ''}`}
      style={{ '--wf-c': COLORS[i] }} disabled={!open || lock[i]}
      aria-pressed={open && !lock[i] ? sel === i : undefined} aria-label={`חלק של המשוואה: ${plain(ex.parts[i].s)}`}
      onClick={() => tapChip(i)} {...drag.props(i)}>
      <M s={ex.parts[i].s} />
    </button>
  );
  const equation = (live) => (
    <div className={`wf-eq${live ? ' wf-eq-live' : ''}${ghost && ghost.over === 'pile' ? ' is-over' : ''}`} data-drop={live ? 'pile' : undefined} dir="ltr">
      {ex.tokens.map((t, k) => (typeof t === 'number'
        ? (live ? chip(t) : <span key={k} className="wf-part" style={{ '--wf-c': COLORS[t] }}><M s={ex.parts[t].s} /></span>)
        : <span key={k} className="wf-op"><M s={t.trim()} /></span>))}
    </div>
  );

  return (
    <div className="wf" ref={wrap} onKeyDown={(e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }}>
      <div className={`card nw-card wf-card${over ? ' wf-over' : ''}${ghost ? ' wf-dragging' : ''}`} ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">{TAG}</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask">{ASK}</p>

        <div className={`step-card wf-step${step > 1 ? ' done' : ''}`} key={`s1-${ex.n}`} ref={setRef(1)}>
          <span className="step-label wf-lbl">{LABELS[1]}</span>
          <div className="wf-story">
            <p>{storyNodes()}</p>
          </div>
          {open && <p className="wf-eqlbl">המשוואה: {sel !== null ? 'בחרו את המילים של החלק המסומן, או גררו אותו' : 'לחצו על חלק כדי לבחור אותו'}</p>}
          {equation(true)}
          {msgOf(1)}
          {open && (
            <div className="action-row wf-act">
              <button type="button" className="btn bp wf-go" onClick={() => verify(1)}>בדיקה</button>
              {showBtn}
            </div>
          )}
        </div>

        {step >= 2 && (
          <div className={`step-card wf-step wf-in${won ? ' wf-won' : ''}`} key={`s2-${ex.n}`} ref={setRef(2)} data-kp-scope="">
            <span className="step-label wf-lbl">{LABELS[2]}</span>
            {equation(false)}
            <SolveInSteps key={`${ex.n}-sis`} equation={ex.eq} standard={ex.eq} locked={over} onSolved={(v) => { setXv(v); setMsg(null); }} />
            <div className="wf-xrow" dir="ltr">
              <span className="wf-xl"><M s="x =" /></span>
              <input {...BOX} key={`${ex.n}-x`} ref={box} dir="ltr" inputMode="decimal"
                className={`nw-wk-in wf-x${won ? ' wf-good' : ''}`} value={xv} readOnly={over} maxLength={7}
                aria-label="הפתרון x" data-kp-mode="num"
                onChange={(e) => { setXv(e.target.value); if (msg && msg.kind === 'warn') setMsg(null); }}
                onKeyDown={(e) => { if (e.key !== 'Enter') return; e.preventDefault(); if (e.repeat) return; verify(2); }} />
            </div>
            {msgOf(2)}
            {!over && (
              <div className="action-row wf-act">
                <button type="button" className="btn bp wf-go" data-kp-ok="" onClick={() => verify(2)}>בדיקה</button>
                {showBtn}
              </div>
            )}
          </div>
        )}
      </div>

      {ghost && (
        <div className="wf-ghost" style={{ left: ghost.x, top: ghost.y, '--wf-c': COLORS[ghost.item] }} aria-hidden="true" dir="ltr">
          <M s={ex.parts[ghost.item].s} />
        </div>
      )}

      {won && (
        <div className="banner nw-banner wf-win">
          <p className="wf-win-t"><Rich text={win(ex)} /></p>
          <button type="button" className="btn bp wf-new" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {over && (
        <div className="card wf-sol">
          <p className="wf-mean">{ex.meaning}</p>
          <ol>{ex.solve.map((s, i) => <li key={i}><Rich text={s} /></li>)}</ol>
        </div>
      )}
      {shown && <div className="center nw-go"><button type="button" className="btn bp nw-new wf-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button type="button" className="btn nw-other wf-other" onClick={fresh}>תרגיל אחר</button></div>}
    </div>
  );
}
