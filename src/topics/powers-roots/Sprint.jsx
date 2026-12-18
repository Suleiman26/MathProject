'use client';
/* The "sprint" round (qtypes tool; used by pr-3-2-e ExpRule.jsx and pr-3-5-f OneOrNot.jsx): ten expressions one after
   another, the expression big on top, 2–3 big answer buttons under it, a calm clock that counts up (only while a
   question is open and on screen; never a countdown, never red) and a streak. Logic: ./sprint-core.js; the idea's
   cards and texts come from `mod` ({ deal, CHOICES, wrongText, reveal, TEXT: { title, intro, note?, label } }).
   Styles: src/styles/qt-sprint.css (classes spr-*).

   Stats (mp-runtime watches #root): ONE row per answered card, named by the step-card's fixed .step-label.
   - right: the button turns "correct" (ok row); the next card comes 650ms later (nothing counted).
   - wrong: the button turns "wrong" and a NEW small "fb err" line says why (one bad row; it stays far under the
     40-element limit of mp-runtime.js); the right button is outlined (spr-reveal, never "correct"); "הבא" moves on.
   - the 10th right answer of a perfect round also adds a "banner" in the SAME render: one row (a win, chapter ✓).
   - the end card has no feedback classes (not counted).
   Double taps: answer buttons are disabled outside the open question; new buttons ignore taps for 250ms,
   "הבא" / "סבב חדש" for 400ms (window capture listener: mp-runtime listens on the document in the capture phase).
   Keys on desktop: 1 / 2 / 3 pick a button (only while the round is on screen; the same 250ms guard as taps),
   held keys never answer twice. The streak pill shows from a streak of 1. */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import '@/styles/qt-sprint.css';
import { M } from '../new/rich';
import * as S from './sprint-core';

const RIGHT_MS = 650;   // the green tick stays this long
const WIN_MS = 1500;    // a perfect round: the "כל הכבוד" line stays this long before the end card
const FRESH_MS = 250;   // new answer buttons ignore taps this long
const AGAIN_MS = 400;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/* Hebrew with [[math]]: a math piece stays on one line with the "ו-" / "ב-" before it and the punctuation after it */
function Glued({ text }) {
  const seg = String(text).split(/(\[\[.*?\]\])/);
  const out = [];
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s.startsWith('[[')) { out.push(s); continue; }
    const before = /(?:^|\s)((?:ו-|ב-|ל-|מ-|ה-)?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;?)]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    out.push(<span className="spr-glue" key={i}>{pre}<M s={s.slice(2, -2)} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

function topLimit() {
  try { const tb = document.querySelector('.mp-topbar'); return (tb ? Math.max(0, tb.getBoundingClientRect().bottom) : 0) + 12; } catch (e) { return 70; }
}
/** bring el's bottom on screen without pushing `keep` under the top bar */
function bringUp(el, keep, gap = 16) {
  if (!el || !el.isConnected) return;
  const vv = window.visualViewport;
  const bottom = vv ? Math.min(window.innerHeight, vv.offsetTop + vv.height) : window.innerHeight;
  let over = el.getBoundingClientRect().bottom - (bottom - gap);
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - topLimit());
  if (over > 0) window.scrollBy({ top: over, behavior: fine() ? 'smooth' : 'instant' });
}

const Clock = () => (
  <svg className="spr-ico" viewBox="0 0 20 20" aria-hidden="true">
    <circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path d="M10 6.2V10l2.6 1.7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Tick = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export default function Sprint({ mod, id }) {
  const { CHOICES, TEXT } = mod;
  const [st, setSt] = useState(() => S.start(mod.deal()));
  const [round, setRound] = useState(0);
  const [, setTick] = useState(0);
  const stRef = useRef(st);
  stRef.current = st;
  const wrap = useRef(null);
  const top = useRef(null);
  const step = useRef(null);
  const stage = useRef(null);
  const after = useRef(null);
  const nextBtn = useRef(null);
  const endRef = useRef(null);
  const againBtn = useRef(null);
  const seen = useRef({ box: false, page: true });
  const shownAt = useRef(-1e9);
  const afterAt = useRef(-1e9);
  const timer = useRef(null);

  const onScreen = () => seen.current.box && seen.current.page;
  const update = useCallback((fn) => setSt((s) => { const n = fn(s); stRef.current = n; return n; }), []);
  const sync = useCallback(() => update((s) => (onScreen() ? S.resume(s, now()) : S.pause(s, now()))), [update]);

  // the clock runs only while the open question is on screen and the page is visible
  useEffect(() => {
    const el = step.current;
    let io = null;
    if (el && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver((es) => { seen.current.box = es.some((e) => e.isIntersecting); sync(); }, { threshold: 0.35 });
      io.observe(el);
    } else { seen.current.box = true; sync(); }
    const vis = () => { seen.current.page = document.visibilityState !== 'hidden'; sync(); };
    document.addEventListener('visibilitychange', vis);
    return () => { if (io) io.disconnect(); document.removeEventListener('visibilitychange', vis); };
  }, [round, sync]);

  // redraw the clock while it runs (a quiet text change; not a feedback node)
  useEffect(() => {
    if (st.phase !== 'ask' || st.runFrom == null) return undefined;
    const t = setInterval(() => setTick((k) => k + 1), 250);
    return () => clearInterval(t);
  }, [st.phase, st.runFrom]);

  useEffect(() => { shownAt.current = now(); }, [st.i, round]);
  useEffect(() => () => clearTimeout(timer.current), []);

  // taps that land on buttons which just appeared under the finger
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.spr-pick, .spr-next, .spr-again');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      const block = t.classList.contains('spr-pick') ? n - shownAt.current < FRESH_MS : n - afterAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  const goNext = useCallback(() => {
    clearTimeout(timer.current);
    update((s) => { const n = S.next(s, now()); return n.phase === 'ask' && !onScreen() ? S.pause(n, now()) : n; });
  }, [update]);

  const pickAt = useCallback((k) => {
    const s0 = stRef.current;
    if (s0.phase !== 'ask') return;
    const s1 = S.answer(s0, k, now());
    stRef.current = s1;
    setSt(s1);
    if (s1.phase === 'right') {
      const win = S.perfectNow(s1);
      timer.current = setTimeout(goNext, win ? WIN_MS : RIGHT_MS);
      // the "כל הכבוד" line: fully on screen (again after the confetti frame and the button pop settle)
      if (win) [60, 340].forEach((ms) => setTimeout(() => bringUp(after.current, step.current, 28), ms));
    } else {
      afterAt.current = now();
      setTimeout(() => {
        bringUp(after.current, step.current);
        if (fine() && nextBtn.current) { try { nextBtn.current.focus({ preventScroll: true }); } catch (e) {} }
      }, 60);
    }
  }, [goNext]);

  // keys 1 / 2 / 3 (desktop); held keys and typing elsewhere never answer
  useEffect(() => {
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const tg = e.target;
      if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) return;
      if (stRef.current.phase !== 'ask' || !onScreen()) return;
      const k = S.keyPick(e.key, CHOICES.length);
      if (k < 0) return;
      e.preventDefault();
      if (now() - shownAt.current < FRESH_MS) return; // same guard as a tap on buttons that just appeared
      pickAt(k);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [CHOICES.length, pickAt]);

  // the end card: on screen, its button focused on desktop
  useEffect(() => {
    if (st.phase !== 'end') return undefined;
    afterAt.current = now();
    const t = setTimeout(() => {
      bringUp(endRef.current, top.current);
      if (fine() && againBtn.current) { try { againBtn.current.focus({ preventScroll: true }); } catch (e) {} }
    }, 60);
    return () => clearTimeout(t);
  }, [st.phase]);

  function again() {
    clearTimeout(timer.current);
    const s = S.start(mod.deal());
    stRef.current = s;
    setSt(s);
    setRound((r) => r + 1);
    setTimeout(() => {
      try {
        const el = top.current;
        if (el) window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine() && el) el.focus({ preventScroll: true });
      } catch (e) {}
    }, 60);
  }
  const onKeyDown = (e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); };

  const card = st.cards[st.i];
  const last = st.picks[st.i];
  const n = st.cards.length;
  const t = now();
  const sum = st.phase === 'end' ? S.summary(st, t) : null;
  const perfectWin = st.phase === 'right' && S.perfectNow(st);

  const btnCls = (k) => {
    if (st.phase === 'ask' || !last) return '';
    if (k === last.pick) return last.ok ? ' correct' : ' wrong';
    if (!last.ok && k === card.answer) return ' spr-reveal';
    return ' spr-off';
  };

  return (
    <div className="spr" ref={wrap} onKeyDown={onKeyDown} data-type={id}>
      <div className="card spr-card" ref={top} tabIndex={-1}>
        <div className="spr-top"><span className="card-t spr-tag">{TEXT.title}</span></div>
        <p className="spr-intro">{TEXT.intro}</p>
        {TEXT.note && <p className="spr-note">{TEXT.note}</p>}

        {st.phase !== 'end' && (
          <div className={`step-card spr-step is-${st.phase}`} ref={step} key={`r${round}`}>
            <div className="step-label spr-label">{TEXT.label}</div>
            <div className="spr-hud">
              <div className="spr-prog" aria-label={`ביטוי ${st.i + 1} מתוך ${n}`}>
                <span className="spr-num" dir="ltr">{st.i + 1}/{n}</span>
                <span className="spr-segs" aria-hidden="true">
                  {st.cards.map((c, k) => {
                    const p = st.picks[k];
                    return <i key={k} className={p ? (p.ok ? 'is-ok' : 'is-miss') : k === st.i ? 'is-now' : ''} />;
                  })}
                </span>
              </div>
              <div className="spr-meta">
                {st.streak > 0 && <span className={`spr-streak${st.streak >= 2 ? ' is-on' : ''}`} key={`s${st.streak}`}>רצף {st.streak}</span>}
                <span className="spr-clock" aria-label="זמן"><Clock /><span dir="ltr">{S.clock(S.elapsed(st, t))}</span></span>
              </div>
            </div>

            <div className="spr-stage" ref={stage} key={`q${round}-${st.i}`}>
              <div className="spr-q" role="img" aria-label={card.math}><M s={card.math} /></div>
              {st.phase === 'right' && <span className="spr-tick"><Tick /></span>}
            </div>

            <div className={`spr-picks n${CHOICES.length}`} role="group" aria-label={TEXT.label} key={`p${round}-${st.i}`}>
              {CHOICES.map((c, k) => (
                <button key={k} type="button" className={`choice-btn spr-pick${btnCls(k)}`} disabled={st.phase !== 'ask'} onClick={() => pickAt(k)}>
                  <span className="spr-key" aria-hidden="true">{k + 1}</span>
                  <span className="spr-ch">{c}</span>
                </button>
              ))}
            </div>

            <div className="spr-after" ref={after}>
              {st.phase === 'wrong' && <div className="fb err spr-fb" key={`f${round}-${st.i}`}><Glued text={mod.wrongText(card)} /></div>}
              {st.phase === 'wrong' && (
                <div className="spr-go">
                  <button type="button" className="btn bp spr-next" ref={nextBtn} onClick={goNext}>הבא</button>
                </div>
              )}
              {perfectWin && <div className="banner spr-win">כל הכבוד! {n} מתוך {n}</div>}
            </div>
          </div>
        )}

        {sum && (
          <div className="spr-end" ref={endRef}>
            <div className="spr-res">
              <div className="spr-stat is-main">
                <span className="spr-v" dir="ltr">{sum.score}/{sum.of}</span>
                <span className="spr-k">תשובות נכונות</span>
              </div>
              <div className="spr-stat">
                <span className="spr-v" dir="ltr">{S.clock(sum.ms)}</span>
                <span className="spr-k">זמן</span>
              </div>
              <div className="spr-stat">
                <span className="spr-v" dir="ltr">{sum.best}</span>
                <span className="spr-k">הרצף הארוך</span>
              </div>
            </div>
            {sum.missed.length > 0 && (
              <div className="spr-missed">
                <p className="spr-mhead">הביטויים שטעיתם בהם</p>
                <ul className="spr-mlist">
                  {sum.missed.map((m, k) => (
                    <li key={k}>
                      <span className="spr-mq"><M s={mod.reveal(m.card)} /></span>
                      <span className="spr-mch">{CHOICES[m.card.answer]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="spr-go">
              <button type="button" className="btn bp spr-again" ref={againBtn} onClick={again}>סבב חדש</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
