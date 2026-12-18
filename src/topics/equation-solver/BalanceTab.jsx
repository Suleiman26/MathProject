'use client';
/* "מאזניים חיים" (qtypes es-4-2-d): a chip of tab "תרגול נוסף" in chapter "4. פתרון משוואות"
   (mounted by ./ChapterHost.jsx ChapterMore; link ?ch=4. פתרון משוואות&sub=תרגול נוסף&type=balance).
   A balance with closed bags (x kg each) and 1 kg weights on both pans, drawn left-to-right like the equation.
   Step 1 "מורידים מהמאזניים": tap the bags or the weights of a pan (one goes to the table under it), or drag one off
   the pan; "ביטול" puts the last one back. The beam tilts by the true weights. "בדיקה" = one check.
   Step 2 "כמה שוקלת שקית אחת?": the number.
   A step that passes turns .step-card.done (one ok); a wrong try shows a short fb err (one bad), a format problem or
   "not finished yet" feedback-warn (not a try); step 2 right draws a short banner (the win) and a solution card
   beside it (not a feedback class: the counted element stays small). 3 wrong tries in a step → "הצגת הפתרון".
   Logic: ./balance.js. Styles: src/styles/qt-es-4-2-d.css (classes bal-*). Brief: design/qtypes-build/
   _night-build/brief-es-4-2-d.md. */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { M, Rich } from '../new/rich';
import { deck as makeDeck, checkPans, checkBag, solution, win, line, tilt, weight, TAG, ASK, GOAL, LABELS } from './balance';
import '@/styles/qt-es-4-2-d.css';

const GUARD_MS = 350;
const MOVE = 6;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => { try { return document.documentElement.classList.contains('kp-open'); } catch (e) { return false; } };
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const BOX = { type: 'text', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const SIDE = { L: 'השמאלית', R: 'הימנית' };

/* a closed paper bag; `label` = "x", or its weight after the win */
function Bag({ label = 'x', mini = false }) {
  return (
    <svg className={`bal-bag${mini ? ' bal-mini' : ''}`} viewBox="0 0 24 28" aria-hidden="true">
      <path className="bal-bag-top" d="M7.2 1.8c1.6 1.5 7.9 1.5 9.6 0l-.9 4.4H8.1z" />
      <path className="bal-bag-body" d="M8.2 6.2h7.6c4.6 3.2 6.7 9.2 5.6 15.4-.6 3.6-4.3 5.2-9.4 5.2S3.2 25.2 2.6 21.6C1.5 15.4 3.6 9.4 8.2 6.2z" />
      <path className="bal-bag-shine" d="M6.6 11.5c-1.6 2.6-2 6-1.4 8.6" />
      <rect className="bal-bag-tie" x="7.4" y="5.2" width="9.2" height="2.2" rx="1.1" />
      {!mini && <text className="bal-bag-t" x="12" y="20.4" textAnchor="middle">{label}</text>}
    </svg>
  );
}
/* a 1 kg iron weight */
function Weight({ mini = false }) {
  return (
    <svg className={`bal-w${mini ? ' bal-mini' : ''}`} viewBox="0 0 22 18" aria-hidden="true">
      <path className="bal-w-ring" d="M7.6 6.2c0-4.2 6.8-4.2 6.8 0" />
      <path className="bal-w-body" d="M5.4 5.4h11.2c.6 0 1 .4 1.1.9l2 9.6c.1.7-.4 1.3-1.1 1.3H3.4c-.7 0-1.2-.6-1.1-1.3l2-9.6c.1-.5.5-.9 1.1-.9z" />
      <path className="bal-w-shine" d="M6.3 7.4 5 14" />
      {!mini && <text className="bal-w-t" x="11" y="14.6" textAnchor="middle">1</text>}
    </svg>
  );
}

export default function BalanceTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [pans, setPans] = useState(() => ({ L: { ...ex.L }, R: { ...ex.R } }));
  const [hist, setHist] = useState([]);          // [{ s: 'L' | 'R', k: 'b' | 'w' }] in the order taken off
  const [step, setStep] = useState(1);
  const [res, setRes] = useState(null);           // step 1 result: { k, m, done }
  const [uv, setUv] = useState('');
  const [msg, setMsg] = useState(null);           // { kind: 'err' | 'warn', text, n }
  const [tries, setTries] = useState(0);
  const [won, setWon] = useState(false);
  const [shown, setShown] = useState(false);
  const [count, setCount] = useState(0);
  const [drag, setDrag] = useState(null);         // { s, k, x, y, off }
  const [half, setHalf] = useState(70);           // px from the middle to a pan's hook
  const seq = useRef(0);
  const cardRef = useRef(null);
  const scaleRef = useRef(null);
  const stepRefs = useRef({});
  const box = useRef(null);
  const lastAct = useRef(0);
  const lastBad = useRef('');                     // the pans at the last wrong check: the same pans = not a new try
  const press = useRef(null);
  const justDragged = useRef(false);
  const over = won || shown;
  const state = `${pans.L.b},${pans.L.w}|${pans.R.b},${pans.R.w}`;

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.bal-go, .bal-new, .bal-other, .bal-show');
      if (!t || !cardRef.current || !cardRef.current.parentNode.contains(t)) return;
      if (performance.now() - lastAct.current < GUARD_MS) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  useLayoutEffect(() => {
    const el = scaleRef.current;
    if (!el) return undefined;
    const fit = () => setHalf(el.offsetWidth * 0.28);
    fit();
    let ro = null;
    try { ro = new ResizeObserver(fit); ro.observe(el); } catch (e) { window.addEventListener('resize', fit); }
    return () => { if (ro) ro.disconnect(); else window.removeEventListener('resize', fit); };
  }, []);

  const say = (kind, text) => setMsg({ kind, text, n: ++seq.current });
  function lift(which = step) {
    setTimeout(() => {
      try {
        const st = stepRefs.current[which];
        if (!st) return;
        const end = st.querySelector('.bal-act') || st.querySelector('.fb, .feedback-warn') || st;
        const k = document.querySelector('.kp');
        if (k && kpOpen()) {
          const below = end.getBoundingClientRect().bottom + 12 - k.getBoundingClientRect().top;
          const inp = st.querySelector('input');
          const room = (inp ? inp.getBoundingClientRect().top : st.getBoundingClientRect().top) - 70;
          const by = Math.min(below, room);
          if (by > 0) window.scrollBy(0, by);
          return;
        }
        const tb = document.querySelector('.mp-topbar');
        const bar = (tb ? tb.getBoundingClientRect().height : 0) + 8;
        const by = Math.min(end.getBoundingClientRect().bottom - (window.innerHeight - 8), st.getBoundingClientRect().top - bar);
        if (by > 1) window.scrollBy({ top: by, behavior: still() ? 'auto' : 'smooth' });
      } catch (e) {}
    }, 70);
  }
  function showEnd() {
    setTimeout(() => {
      try {
        const root = cardRef.current && cardRef.current.parentNode;
        const el = root && (root.querySelector('.bal-sol') || root.querySelector('.bal-new'));
        if (!el) return;
        const by = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
        if (by > 1) window.scrollBy(0, by);
      } catch (e) {}
    }, 120);
  }
  const blur = () => { try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {} };
  const focusBox = () => setTimeout(() => { try { const el = box.current; if (el && !el.readOnly) el.focus({ preventScroll: true }); } catch (e) {} }, 0);

  /* step 1: take one thing off a pan / put the last one back */
  function take(s, k) {
    if (over || step !== 1 || !pans[s][k]) return;
    setPans((p) => ({ ...p, [s]: { ...p[s], [k]: p[s][k] - 1 } }));
    setHist((h) => [...h, { s, k }]);
    if (msg) setMsg(null);
  }
  function undo() {
    if (over || step !== 1 || !hist.length) return;
    const last = hist[hist.length - 1];
    setPans((p) => ({ ...p, [last.s]: { ...p[last.s], [last.k]: p[last.s][last.k] + 1 } }));
    setHist((h) => h.slice(0, -1));
    if (msg) setMsg(null);
  }
  function verify1() {
    const r = checkPans(pans, ex);
    if (r.ok) { setRes(r); setStep(2); setMsg(null); setTries(0); lastBad.current = ''; if (fine() || kpOpen()) focusBox(); lift(2); return; }
    if (r.format) { say('warn', r.msg); lift(1); return; }
    if (lastBad.current === state) { lift(1); return; } // the same pans as the last wrong check: not a new try
    lastBad.current = state;
    setTries((n) => n + 1);
    say('err', r.msg);
    lift(1);
  }
  /* step 2: one bag */
  function verify2() {
    const r = checkBag(uv, { ...ex, k: res.k, m: res.m });
    if (r.ok) { setMsg(null); setWon(true); setCount((n) => n + 1); blur(); showEnd(); return; }
    if (r.format) say('warn', r.msg);
    else if (lastBad.current !== uv.trim()) { lastBad.current = uv.trim(); setTries((n) => n + 1); say('err', r.msg); }
    if (fine() || kpOpen()) focusBox();
    lift(2);
  }
  function verify(s) {
    if (over || s !== step) return;
    lastAct.current = performance.now();
    if (s === 1) verify1(); else verify2();
  }

  /* dragging one item off a pan: pointer events, so mouse and touch alike */
  const panAt = (x, y) => {
    const el = document.elementFromPoint(x, y);
    const p = el && el.closest ? el.closest('[data-pan]') : null;
    return p && cardRef.current && cardRef.current.contains(p) ? p.getAttribute('data-pan') : null;
  };
  function onDown(e, s, k) {
    if (over || step !== 1) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) {}
    press.current = { s, k, id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false };
  }
  function onMove(e) {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    if (!p.moved && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < MOVE) return;
    p.moved = true;
    e.preventDefault();
    setDrag({ s: p.s, k: p.k, x: e.clientX, y: e.clientY, off: panAt(e.clientX, e.clientY) !== p.s });
  }
  function onUp(e) {
    const p = press.current;
    press.current = null;
    setDrag(null);
    if (!p || p.id !== e.pointerId || !p.moved) return;
    justDragged.current = true;
    setTimeout(() => { justDragged.current = false; }, 0);
    if (panAt(e.clientX, e.clientY) !== p.s) take(p.s, p.k);
  }
  const grp = (s, k) => ({
    onPointerDown: (e) => onDown(e, s, k), onPointerMove: onMove, onPointerUp: onUp,
    onPointerCancel: () => { press.current = null; setDrag(null); },
    onClick: () => { if (justDragged.current) { justDragged.current = false; return; } take(s, k); },
  });

  function reveal() {
    lastAct.current = performance.now();
    const H = ex.heavy === 'L' ? 'L' : 'R', S = H === 'L' ? 'R' : 'L';
    setPans({ [H]: { b: ex.k, w: 0 }, [S]: { b: 0, w: ex.m } });
    setShown(true); setMsg(null); blur(); showEnd();
  }
  function fresh() {
    lastAct.current = performance.now();
    const nx = deck.current();
    setEx(nx); setPans({ L: { ...nx.L }, R: { ...nx.R } }); setHist([]); setStep(1); setRes(null); setUv('');
    setMsg(null); setTries(0); setWon(false); setShown(false); setDrag(null); lastBad.current = '';
    setTimeout(() => {
      try {
        const p = cardRef.current && cardRef.current.closest('[role="tabpanel"]');
        if (!p) return;
        const y = Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68);
        if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  /* the beam: heavier pan down (3°…11°), the pans hang straight */
  const t = tilt(pans.L, pans.R, ex.x);
  const diff = Math.abs(weight(pans.L, ex.x) - weight(pans.R, ex.x));
  const deg = t === 0 ? 0 : -t * Math.min(11, 3 + 1.2 * diff);
  const dy = half * Math.sin((deg * Math.PI) / 180);
  const tipped = t !== 0;
  const working = step === 1 && !over;
  const gone = (s) => hist.filter((h) => h.s === s);

  const msgOf = (s) => (msg && step === s && !over
    ? <div key={msg.n} className={msg.kind === 'err' ? 'fb err bal-msg' : 'feedback-warn nw-warn bal-msg'}><Rich text={msg.text} /></div>
    : null);
  const showBtn = tries >= 3 && <button type="button" className="btn nw-show bal-show" onClick={reveal}>הצגת הפתרון</button>;
  const setRef = (s) => (el) => { stepRefs.current[s] = el; };

  const pan = (s) => {
    const p = pans[s];
    const label = won || shown ? String(ex.x) : 'x';
    return (
      <div className={`bal-pan bal-pan-${s}`} data-pan={s} style={{ transform: `translateY(${s === 'L' ? -dy : dy}px)` }}>
        <svg className="bal-strings" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M50 0 L5 100 M50 0 L95 100" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="bal-hook" aria-hidden="true" />
        <div className="bal-load">
          {p.b > 0 && (
            <button type="button" className="bal-grp bal-bags" disabled={!working} {...grp(s, 'b')}
              aria-label={`${p.b === 1 ? 'שקית אחת' : `${p.b} שקיות`} בכף ${SIDE[s]}: להוריד שקית`}>
              {Array.from({ length: p.b }, (_, i) => <Bag key={i} label={label} />)}
            </button>
          )}
          {p.w > 0 && (
            <button type="button" className="bal-grp bal-ws" disabled={!working} {...grp(s, 'w')}
              aria-label={`${p.w === 1 ? 'משקולת אחת' : `${p.w} משקולות`} בכף ${SIDE[s]}: להוריד משקולת`}>
              {Array.from({ length: p.w }, (_, i) => <Weight key={i} />)}
            </button>
          )}
        </div>
        <span className="bal-dish" aria-hidden="true" />
      </div>
    );
  };

  return (
    <>
      <div className={`card nw-card bal-card${over ? ' bal-over' : ''}${drag ? ' bal-dragging' : ''}`} ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">{TAG}</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask"><Rich text={ASK} /></p>

        <div className={`step-card bal-step${step > 1 ? ' done' : ''}`} key={`s1-${ex.n}`} ref={setRef(1)}>
          <span className="step-label bal-lbl">{LABELS[1]}</span>
          <div className={`bal-scale${tipped ? ' bal-tipped' : ''}${drag && drag.off ? ' bal-out' : ''}`} ref={scaleRef} dir="ltr"
            role="group" aria-label={`מאזניים: ${line(pans.L, pans.R, ex.x).replace('!=', 'לא שווה ל')}`}>
            <span className="bal-post" aria-hidden="true" />
            <span className="bal-foot" aria-hidden="true" />
            <span className="bal-beam" style={{ transform: `translateX(-50%) rotate(${deg}deg)` }} aria-hidden="true" />
            <span className="bal-pivot" aria-hidden="true" />
            {pan('L')}
            {pan('R')}
            {['L', 'R'].map((s) => (
              <span key={s} className={`bal-table bal-table-${s}`} aria-hidden="true">
                {['b', 'w'].map((k) => {
                  const n = gone(s).filter((h) => h.k === k).length;
                  return n > 0 && <span key={`${k}${n}`} className="bal-fell">{k === 'b' ? <Bag mini /> : <Weight mini />}<b>{`×${n}`}</b></span>;
                })}
              </span>
            ))}
          </div>
          <p className={`bal-line${tipped ? ' bal-line-tip' : ''}`}><M s={line(pans.L, pans.R, ex.x)} /></p>
          {working && !tipped && !msg && <p className="bal-goal">{GOAL}</p>}
          {working && tipped && !msg && <p className="bal-hint">המאזניים נטו: הורידו את אותו הדבר גם מהכף השנייה, או לחצו על ביטול</p>}
          {step > 1 && res && <p className="bal-said"><Rich text={res.done} /></p>}
          {msgOf(1)}
          {working && (
            <div className="action-row bal-act">
              <button type="button" className="btn bp bal-go" onClick={() => verify(1)}>בדיקה</button>
              <button type="button" className="btn bal-undo" onClick={undo} disabled={!hist.length}>
                <span aria-hidden="true">↶</span> ביטול
              </button>
              {showBtn}
            </div>
          )}
        </div>

        {step >= 2 && res && (
          <div className={`step-card bal-step bal-in${won ? ' bal-won' : ''}`} key={`s2-${ex.n}`} ref={setRef(2)} data-kp-scope="">
            <span className="step-label bal-lbl">{LABELS[2]}</span>
            <p className="bal-ask"><Rich text={res.k === 1
              ? `שקית אחת מאוזנת מול [[${res.m}]] משקולות של [[1]] ק״ג. כמה היא שוקלת?`
              : `[[${res.k}]] שקיות שוקלות כמו [[${res.m}]] משקולות של [[1]] ק״ג. כמה שוקלת שקית אחת?`} /></p>
            <div className="bal-urow">
              <span className="bal-ul">שקית אחת =</span>
              <input {...BOX} key={`${ex.n}-u`} ref={box} dir="ltr" inputMode="decimal"
                className={`nw-wk-in bal-u${won ? ' bal-good' : ''}`} value={uv} readOnly={over} maxLength={6}
                aria-label="כמה ק״ג שוקלת שקית אחת" data-kp-mode="num"
                onChange={(e) => { setUv(e.target.value); if (msg && msg.kind === 'warn') setMsg(null); }}
                onKeyDown={(e) => { if (e.key !== 'Enter') return; e.preventDefault(); if (e.repeat) return; verify(2); }} />
              <span className="bal-ul">ק״ג</span>
            </div>
            {msgOf(2)}
            {!over && (
              <div className="action-row bal-act">
                <button type="button" className="btn bp bal-go" data-kp-ok="" onClick={() => verify(2)}>בדיקה</button>
                {showBtn}
              </div>
            )}
          </div>
        )}
      </div>

      {drag && typeof document !== 'undefined' && createPortal(
        <span className={`bal-ghost${drag.off ? ' bal-ghost-off' : ''}`} style={{ transform: `translate(${drag.x}px, ${drag.y}px)` }} aria-hidden="true">
          {drag.k === 'b' ? <Bag /> : <Weight />}
        </span>, document.body,
      )}

      {won && (
        <div className="banner nw-banner bal-win">
          <p className="bal-win-t"><Rich text={win(ex)} /></p>
          <button type="button" className="btn bp bal-new" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {over && (
        <div className="card bal-sol">
          <span className="bal-sol-t">{shown ? 'הפתרון' : 'איך פותרים'}</span>
          <ol>{solution(ex).map((s, i) => <li key={i}><Rich text={s} /></li>)}</ol>
        </div>
      )}
      {shown && <div className="center nw-go"><button type="button" className="btn bp nw-new bal-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button type="button" className="btn nw-other bal-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
