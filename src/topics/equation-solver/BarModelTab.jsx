'use client';
/* "מודל פסים לסיפור" (qtypes es-5-2-d): a chip of tab "תרגול נוסף" in chapter "5. שאלות מילוליות"
   (mounted by ./ChapterHost.jsx; link ?ch=5. שאלות מילוליות&sub=תרגול נוסף&type=bar-model).
   A story of 2–3 people (multiples of the smallest amount) and their sum, in three notebook steps:
   1 "בונים את הפסים": drag the tray piece onto a person's row (or tap the row's +; − takes one off). One scale
     for all rows, so equal pieces line up. "בדיקה" checks the counts.
   2 "מסמנים את הסכום": drag the total onto the brace of all the rows, or tap it (a row = that row only: wrong).
   3 "כמה שווה פס אחד?": the number.
   A step that passes turns .step-card.done (one ok); a wrong try shows fb err (one bad), a format problem
   feedback-warn (not a try); step 3 right draws the banner. 3 wrong tries in step 1 or 3 → "הצגת הפתרון".
   Logic: ./barModel.js. Styles: src/styles/qt-es-5-2-d.css (classes bmd-*). Brief: design/qtypes-build/
   _night-build/brief-es-5-2-d.md. */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { M, Rich } from '../new/rich';
import { deck as makeDeck, checkBars, checkSum, checkUnit, TAG, ASK, LABELS, MAXBARS } from './barModel';
import '@/styles/qt-es-5-2-d.css';

const GUARD_MS = 350;
const MOVE = 6;        // px before a press on a tray piece becomes a drag
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => { try { return document.documentElement.classList.contains('kp-open'); } catch (e) { return false; } };
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const BOX = { type: 'text', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };

/* the big brace "{" over all the rows: tip to the left (toward its label), arms to the bars */
function Brace({ h }) {
  const H = Math.max(40, h), m = H / 2, w = 16;
  const d = `M${w},1.5 C9,1.5 8,3 8,10 L8,${m - 8} C8,${m - 2} 5,${m} 1.5,${m} C5,${m} 8,${m + 2} 8,${m + 8} L8,${H - 10} C8,${H - 3} 9,${H - 1.5} ${w},${H - 1.5}`;
  return (
    <svg className="bmd-brace-svg" width={w} height={H} viewBox={`0 0 ${w} ${H}`} aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Pieces({ n, u, showU }) {
  return Array.from({ length: n }, (_, i) => (
    <span key={i} className="bmd-piece">
      {showU && <span className="bmd-pu" dir="ltr">{u}</span>}
    </span>
  ));
}

export default function BarModelTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [step, setStep] = useState(1);
  const [counts, setCounts] = useState(() => ex.rows.map(() => 0));
  const [bad, setBad] = useState([]);           // rows marked wrong by the last check
  const [placed, setPlaced] = useState(null);   // where the total sits: 'all' once right
  const [uv, setUv] = useState('');
  const [msg, setMsg] = useState(null);         // { kind: 'err' | 'warn', text, n }
  const [hint, setHint] = useState('');
  const [tries, setTries] = useState(0);
  const [won, setWon] = useState(false);
  const [shown, setShown] = useState(false);
  const [count, setCount] = useState(0);
  const [drag, setDrag] = useState(null);       // { kind: 'bar' | 'sum', x, y, over }
  const [braceH, setBraceH] = useState(80);
  const seq = useRef(0);
  const cardRef = useRef(null);
  const rowsRef = useRef(null);
  const stepRefs = useRef({});
  const boxes = useRef({});
  const lastAct = useRef(0);
  const press = useRef(null);                   // { kind, id, x0, y0, moved }
  const over = won || shown;

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.bmd-add, .bmd-sub, .bmd-go, .bmd-new, .bmd-other, .bmd-show, .bmd-row.bmd-drop, .bmd-all');
      if (!t || !cardRef.current || !cardRef.current.parentNode.contains(t)) return;
      if (performance.now() - lastAct.current < GUARD_MS && !t.matches('.bmd-add, .bmd-sub')) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  // the brace is as tall as the rows
  useLayoutEffect(() => {
    const el = rowsRef.current;
    if (!el) return undefined;
    const fit = () => setBraceH(el.offsetHeight - 8);
    fit();
    let ro = null;
    try { ro = new ResizeObserver(fit); ro.observe(el); } catch (e) { window.addEventListener('resize', fit); }
    return () => { if (ro) ro.disconnect(); else window.removeEventListener('resize', fit); };
  }, [ex.n]);

  const say = (kind, text) => setMsg({ kind, text, n: ++seq.current });
  function lift(which = step) {
    setTimeout(() => {
      try {
        const st = stepRefs.current[which];
        if (!st) return;
        const end = st.querySelector('.bmd-act') || st.querySelector('.fb, .feedback-warn') || st;
        const k = document.querySelector('.kp');
        if (k && kpOpen()) {
          const below = end.getBoundingClientRect().bottom + 12 - k.getBoundingClientRect().top;
          const box = st.querySelector('input');
          const room = (box ? box.getBoundingClientRect().top : st.getBoundingClientRect().top) - 70;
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
        const el = cardRef.current && (cardRef.current.parentNode.querySelector('.bmd-win .btn.bp') || cardRef.current.parentNode.querySelector('.bmd-new'));
        if (!el) return;
        const by = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
        if (by > 1) window.scrollBy(0, by);
      } catch (e) {}
    }, 120);
  }
  const blur = () => { try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {} };
  const focusU = () => setTimeout(() => { try { const el = boxes.current.u; if (el && !el.readOnly) el.focus({ preventScroll: true }); } catch (e) {} }, 0);

  function next(s) {
    setStep(s); setMsg(null); setHint(''); setTries(0); setBad([]);
    if (s === 3 && (fine() || kpOpen())) focusU();
    lift(s);
  }
  function wrong(text) { setTries((n) => n + 1); say('err', text); }

  /* step 1: the pieces */
  function add(i) {
    if (over || step !== 1) return;
    setCounts((c) => c.map((v, j) => (j === i ? Math.min(MAXBARS, v + 1) : v)));
    setBad((b) => b.map((v, j) => (j === i ? false : v)));
    setHint('');
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function sub(i) {
    if (over || step !== 1) return;
    setCounts((c) => c.map((v, j) => (j === i ? Math.max(0, v - 1) : v)));
    setBad((b) => b.map((v, j) => (j === i ? false : v)));
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function verify1() {
    const r = checkBars(counts, ex);
    if (r.ok) { next(2); return; }
    if (r.format) { say('warn', r.msg); lift(1); return; }
    setBad(r.bad || []);
    wrong(r.msg);
    lift(1);
  }
  /* step 2: the total */
  function put(target) {
    if (over || step !== 2) return;
    lastAct.current = performance.now();
    const r = checkSum(target, ex);
    if (r.ok) { setPlaced('all'); next(3); return; }
    say('err', r.msg);
    lift(2);
  }
  /* step 3: one piece */
  function verify3() {
    const r = checkUnit(uv, ex);
    if (r.ok) { setMsg(null); setWon(true); setCount((n) => n + 1); blur(); showEnd(); return; }
    if (r.format) say('warn', r.msg); else wrong(r.msg);
    if (fine() || kpOpen()) focusU();
    lift(3);
  }
  function verify(s) {
    if (over || s !== step) return;
    lastAct.current = performance.now();
    if (s === 1) verify1(); else if (s === 3) verify3();
  }

  /* dragging a tray piece (kind 'bar') or the total (kind 'sum'): pointer events, so mouse and touch alike */
  const targetAt = (x, y, kind) => {
    const el = document.elementFromPoint(x, y);
    if (!el || !cardRef.current || !cardRef.current.contains(el)) return null;
    if (kind === 'sum' && el.closest('.bmd-all')) return 'all';
    const row = el.closest('[data-bmd-row]');
    return row ? Number(row.getAttribute('data-bmd-row')) : null;
  };
  function onDown(e, kind) {
    if (over || (kind === 'bar' ? step !== 1 : step !== 2)) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) {}
    press.current = { kind, id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false };
  }
  function onMove(e) {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    if (!p.moved && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < MOVE) return;
    p.moved = true;
    e.preventDefault();
    setDrag({ kind: p.kind, x: e.clientX, y: e.clientY, over: targetAt(e.clientX, e.clientY, p.kind) });
  }
  function onUp(e) {
    const p = press.current;
    press.current = null;
    setDrag(null);
    if (!p || p.id !== e.pointerId) return;
    if (!p.moved) {
      // a tap on the tray piece: show how it works (no try)
      if (p.kind === 'bar') setHint('גררו את הפס אל השורה של אחת הדמויות, או לחצו על + בשורה שלה');
      else setHint('גררו את הסכום אל הסוגר המתאים, או לחצו על הסוגר עצמו');
      return;
    }
    const t = targetAt(e.clientX, e.clientY, p.kind);
    if (t == null) return;
    if (p.kind === 'bar') { if (typeof t === 'number') add(t); } else put(t);
  }
  const dragProps = (kind) => ({
    onPointerDown: (e) => onDown(e, kind), onPointerMove: onMove, onPointerUp: onUp,
    onPointerCancel: () => { press.current = null; setDrag(null); },
  });

  function reveal() {
    lastAct.current = performance.now();
    setCounts(ex.rows.map((p) => p.bars)); setPlaced('all');
    setShown(true); setMsg(null); setHint(''); setBad([]); blur(); showEnd();
  }
  function fresh() {
    lastAct.current = performance.now();
    const nx = deck.current();
    setEx(nx); setStep(1); setCounts(nx.rows.map(() => 0)); setBad([]); setPlaced(null); setUv('');
    setMsg(null); setHint(''); setTries(0); setWon(false); setShown(false); setDrag(null);
    setTimeout(() => {
      try {
        const p = cardRef.current && cardRef.current.closest('[role="tabpanel"]');
        if (!p) return;
        const y = Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68);
        if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  const msgOf = (s) => (msg && step === s && !over
    ? <div key={msg.n} className={msg.kind === 'err' ? 'fb err bmd-msg' : 'feedback-warn nw-warn bmd-msg'}><Rich text={msg.text} /></div>
    : null);
  const actOf = (s) => (step === s && !over ? (
    <div className="action-row bmd-act">
      <button type="button" className="btn bp bmd-go" data-kp-ok="" onClick={() => verify(s)}>בדיקה</button>
      {tries >= 3 && <button type="button" className="btn nw-show bmd-show" onClick={reveal}>הצגת הפתרון</button>}
    </div>
  ) : null);
  const setRef = (s) => (el) => { stepRefs.current[s] = el; };
  const building = step === 1 && !over;
  const summing = step === 2 && !over;
  const showSum = placed === 'all' || over;

  return (
    <>
      <div className={`card nw-card bmd-card${over ? ' bmd-over' : ''}${drag ? ' bmd-dragging' : ''}`} ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">{TAG}</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask">{ASK}</p>

        <div className="bmd-story" key={`st-${ex.n}`}><p><Rich text={ex.story} /></p></div>

        {/* steps 1–2 share the model: step 1 builds it, step 2 marks the total on it */}
        <div className={`step-card bmd-step${step > 1 ? ' done' : ''}`} key={`s1-${ex.n}`} ref={setRef(1)}>
          <span className="step-label bmd-lbl">{LABELS[1]}</span>
          {building && (
            <div className="bmd-tray">
              <span className="bmd-src" role="button" tabIndex={-1} aria-label="פס אחד: גררו אותו לשורה" {...dragProps('bar')}>
                <span className="bmd-piece bmd-piece-src" />
              </span>
              <span className="bmd-tray-t">פס אחד: גררו אותו לשורה של דמות</span>
            </div>
          )}

          <div className={`bmd-model${summing ? ' bmd-summing' : ''}`}>
            <div className="bmd-rows" ref={rowsRef}>
              {ex.rows.map((p, i) => {
                const n = counts[i];
                const isOver = drag && drag.over === i;
                const RowTag = summing ? 'button' : 'div';
                return (
                  <RowTag key={`${ex.n}-${i}`} data-bmd-row={i} type={summing ? 'button' : undefined}
                    className={`bmd-row${summing ? ' bmd-drop' : ''}${isOver ? ' bmd-hover' : ''}${bad[i] ? ' bmd-badrow' : ''}`}
                    onClick={summing ? () => put(i) : undefined}
                    aria-label={summing ? `הסכום על הפסים של ${p.n} בלבד` : undefined}>
                    <span className="bmd-head">
                      <span className="bmd-name">{p.n}</span>
                      {building && (
                        <span className="bmd-ctl">
                          <button type="button" className="bmd-sub" onClick={() => sub(i)} disabled={!n} aria-label={`להוריד פס מ${p.n}`}>−</button>
                          <button type="button" className="bmd-add" onClick={() => add(i)} disabled={n >= MAXBARS} aria-label={`להוסיף פס ל${p.n}`}>+</button>
                        </span>
                      )}
                    </span>
                    <span className="bmd-track" style={{ '--bmd-n': MAXBARS }}>
                      {n === 0 && building && <span className="bmd-empty">{isOver ? 'שחררו כאן' : 'גררו לכאן פס'}</span>}
                      <Pieces n={n} u={ex.u} showU={won || shown} />
                    </span>
                  </RowTag>
                );
              })}
            </div>
            {/* the brace of all the rows: a drop target in step 2, the total beside it after */}
            {summing ? (
              <button type="button" className={`bmd-all bmd-drop${drag && drag.over === 'all' ? ' bmd-hover' : ''}`} onClick={() => put('all')} aria-label="הסכום על כל הפסים יחד">
                <Brace h={braceH} />
              </button>
            ) : (
              <span className={`bmd-all${showSum ? ' bmd-set' : ' bmd-idle'}`} aria-hidden={!showSum}>
                <Brace h={braceH} />
                {showSum && <span className="bmd-total" dir="ltr">{ex.total}</span>}
              </span>
            )}
          </div>
          {hint && building && <p className="bmd-hint">{hint}</p>}
          {msgOf(1)}
          {actOf(1)}
        </div>

        {step >= 2 && (
          <div className={`step-card bmd-step bmd-in${step > 2 ? ' done' : ''}`} key={`s2-${ex.n}`} ref={setRef(2)}>
            <span className="step-label bmd-lbl">{LABELS[2]}</span>
            {summing && <p className="bmd-ask"><Rich text={ex.sumAsk} /></p>}
            {summing && (
              <div className="bmd-tray">
                <span className="bmd-src bmd-sumchip" role="button" tabIndex={-1} aria-label={`הסכום ${ex.total}: גררו אותו לסוגר`} {...dragProps('sum')} dir="ltr">{ex.total}</span>
                <span className="bmd-tray-t">גררו למעלה, אל הסוגר הנכון</span>
              </div>
            )}
            {!summing && <p className="bmd-ask bmd-said"><Rich text={`[[${ex.total}]] הוא הסכום של כל הפסים יחד`} /></p>}
            {hint && summing && <p className="bmd-hint">{hint}</p>}
            {msgOf(2)}
          </div>
        )}

        {step >= 3 && (
          <div className={`step-card bmd-step bmd-in${won ? ' bmd-won' : ''}`} key={`s3-${ex.n}`} ref={setRef(3)} data-kp-scope="">
            <span className="step-label bmd-lbl">{LABELS[3]}</span>
            <p className="bmd-ask"><Rich text={`כל הפסים יחד הם [[${ex.total}]], וכולם שווים. כמה שווה פס אחד?`} /></p>
            <div className="bmd-urow">
              <span className="bmd-ul">פס אחד =</span>
              <input {...BOX} key={`${ex.n}-u`} ref={(el) => { boxes.current.u = el; }} dir="ltr" inputMode="decimal"
                className={`nw-wk-in bmd-u${won ? ' bmd-good' : ''}`} value={uv} readOnly={over || step !== 3} maxLength={8}
                aria-label="כמה שווה פס אחד" data-kp-mode="num"
                onChange={(e) => { setUv(e.target.value); if (msg && msg.kind === 'warn') setMsg(null); }}
                onKeyDown={(e) => { if (e.key !== 'Enter') return; e.preventDefault(); if (e.repeat) return; verify(3); }} />
            </div>
            {msgOf(3)}
            {actOf(3)}
          </div>
        )}

        {shown && (
          <div className="bmd-shown">
            <p><Rich text={ex.win.replace('כל הכבוד! ', '')} /></p>
            <ul className="bmd-each">{ex.each.map((s, i) => <li key={i}><Rich text={s} /></li>)}</ul>
          </div>
        )}
      </div>

      {drag && typeof document !== 'undefined' && createPortal(
        <span className={`bmd-ghost${drag.kind === 'sum' ? ' bmd-ghost-sum' : ''}`} style={{ transform: `translate(${drag.x}px, ${drag.y}px)` }} aria-hidden="true" dir="ltr">
          {drag.kind === 'sum' ? ex.total : <span className="bmd-piece" />}
        </span>, document.body,
      )}

      {won && (
        <div className="banner nw-banner bmd-win">
          <Rich text={ex.win} />
          <ul className="bmd-each">{ex.each.map((s, i) => <li key={i}><Rich text={s} /></li>)}</ul>
          <p className="bmd-eq"><Rich text={ex.eq} /></p>
          <button type="button" className="btn bp bmd-new" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {shown && <div className="center nw-go"><button type="button" className="btn bp nw-new bmd-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button type="button" className="btn nw-other bmd-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
