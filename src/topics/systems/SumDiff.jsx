'use client';
/* "יחד ובהפרש בפסים" (qtypes sy-1-2-f): a chip of tab "תרגול נוסף" in the topic "מערכת משוואות"
   (src/components/MoreTab.jsx; link /topics/systems?sub=תרגול נוסף&type=sy-1-2-f).
   A story with a sum and a difference, drawn as two bars true to scale (the look of "פסים לסיפור", bars.css).
   שלב 1: tap the bar that must be longer: the difference piece grows on it.
   שלב 2: tap the difference piece to take it out (Sulaiman's "drag it out", tap-to-place by the house rule); type the
          sum of the two equal bars that are left.
   שלב 3: type the two amounts (the small one is checked first and stays green when right).
   Each step is a step-card with its fixed .step-label (the stats name the step from it); ONE message slot, shown in
   the open step. After 3 wrong tries in step 2 or 3: "הצגת התשובה" (the card is not counted).
   Double taps: "בדיקה" twice within 400ms after a wrong try with the same values = ONE try (a window capture
   listener: mp-runtime listens on the document in the capture phase), the same for a wrong bar tapped twice;
   "הצגת התשובה" / "תרגיל חדש" ignore taps for 400ms after they appear. Held Enter = one check.
   Logic: ./sum-diff.js. Styles: src/styles/qt-sy-1-2-f.css (classes syf-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-sy-1-2-f.css';
import { M } from '../new/rich';
import { makeDeck, checkBar, checkRest, checkBoth, why, countLine, TEXT } from './sum-diff';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const AGAIN_MS = 400;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => { try { return document.documentElement.classList.contains('kp-open'); } catch (e) { return false; } };
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const nb = (s) => String(s).replace(/ /g, ' ');
const focusQuiet = (el, select) => { if (!el || !el.isConnected) return; try { el.focus({ preventScroll: true }); if (select) el.select(); } catch (e) {} };

/* Hebrew with [[math]]: a math piece stays on one line with the punctuation after it */
function Glued({ text }) {
  const seg = String(text).split(/(\[\[.*?\]\])/);
  const out = [];
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s.startsWith('[[')) { out.push(s); continue; }
    const after = /^[,.:;?]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    out.push(<span className="syf-glue" key={i}><M s={nb(s.slice(2, -2))} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

function topLimit() {
  try {
    if (kpOpen() && window.matchMedia('(max-height: 700px)').matches) return 8;
    const tb = document.querySelector('.mp-topbar');
    return (tb ? Math.max(0, tb.getBoundingClientRect().bottom) : 0) + 12;
  } catch (e) { return 70; }
}
/* keypad open: the lowest of `els` that can fit ends above the keypad, `keep` (the boxes) stays under the top limit */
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
function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - 70);
  if (over > 0) window.scrollBy({ top: over, behavior: fine() ? 'smooth' : 'instant' });
}

const Tick = () => <svg className="syf-tick" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;

export default function SumDiff() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random);
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [step, setStep] = useState(1);          // the open step: 1, 2, 3; 4 = all done
  const [out, setOut] = useState(false);        // the difference piece was taken out
  const [rest, setRest] = useState('');
  const [vs, setVs] = useState('');
  const [vb, setVb] = useState('');
  const [lockS, setLockS] = useState(false);
  const [lockB, setLockB] = useState(false);
  const [bad, setBad] = useState(null);         // the red box: 'rest' | 'small' | 'big'
  const [msg, setMsg] = useState(null);         // the ONE message { kind, text, seq }
  const [tries, setTries] = useState(0);        // wrong tries in steps 2–3
  const [shown, setShown] = useState(false);
  const [win, setWin] = useState(false);
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const again = useRef(null);                   // { at, v } of the last counted wrong try (a check or a bar)
  const showAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const live = useRef('');
  const winT = useRef(null);
  const wrap = useRef(null);
  const top = useRef(null);
  const figRef = useRef(null);
  const s2 = useRef(null);
  const s3 = useRef(null);
  const restRef = useRef(null);
  const smallRef = useRef(null);
  const bigRef = useRef(null);
  const msgRef = useRef(null);
  const goRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  live.current = `${step}|${rest}|${vs}|${vb}`;
  const over = step === 4 || shown;

  useEffect(() => () => clearTimeout(winT.current), []);

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.syf-check, .syf-show, .syf-next, .syf-pick');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('syf-check')) {
        const g = again.current;
        block = !!g && n - g.at < AGAIN_MS && g.v === live.current;
      } else if (t.classList.contains('syf-pick')) {
        const g = again.current;
        block = !!g && n - g.at < AGAIN_MS && g.v === `bar|${t.dataset.role}`;
      } else if (t.classList.contains('syf-show')) block = n - showAt.current < AGAIN_MS;
      else block = n - endAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  // a message on screen: above the keypad when it is open (the boxes kept), else in view
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => {
      const keepEl = step === 2 ? restRef.current : step === 3 ? smallRef.current : figRef.current;
      if (kpOpen()) keepAboveKeypad([msgRef.current, goRef.current], keepEl);
      else bringUp(msgRef.current, keepEl);
    }, 160);
    return () => clearTimeout(t);
  }, [msg]); // eslint-disable-line react-hooks/exhaustive-deps

  // a new step opens: on screen (its label kept under the top bar); a computer (or an open keypad) moves to its box
  useEffect(() => {
    if (step < 2 || step > 3) return undefined;
    const t = setTimeout(() => {
      const card = step === 2 ? s2.current : s3.current;
      const box = step === 3 ? smallRef.current : null;
      if (box && (fine() || kpOpen())) focusQuiet(box);
      if (kpOpen()) keepAboveKeypad([goRef.current], card);
      else bringUp(card, figRef.current);
    }, 200);
    return () => clearTimeout(t);
  }, [step]);
  useEffect(() => {
    if (!out || step !== 2) return undefined;
    const t = setTimeout(() => { if (fine()) focusQuiet(restRef.current); bringUp(goRef.current, figRef.current); }, 320);
    return () => clearTimeout(t);
  }, [out, step]);

  // the end: the last step never under the top bar, then the closing card on screen (the step kept)
  useEffect(() => {
    if (!over) return undefined;
    const t = setTimeout(() => {
      try {
        const st = s3.current || s2.current;
        if (st && st.isConnected) {
          const tb = document.querySelector('.mp-topbar');
          const limit = (tb ? tb.getBoundingClientRect().height : 0) + 12;
          const y = st.getBoundingClientRect().top;
          if (y < limit) window.scrollBy(0, y - limit);
        }
        bringUp(end.current, st);
        if (fine()) focusQuiet(next.current);
      } catch (e) {}
    }, 300);
    return () => clearTimeout(t);
  }, [over]);

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }
  function wrong(text, box) {
    again.current = { at: now(), v: live.current };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    const el = box === 'rest' ? restRef.current : box === 'small' ? smallRef.current : box === 'big' ? bigRef.current : null;
    if (el && bad === box) { el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); }
    setBad(box);
    say('err', text);
    if (el && (fine() || kpOpen())) focusQuiet(el, fine()); // a box that just locked may be the keypad's: move on
  }

  function pick(role) {
    if (step !== 1) return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === `bar|${role}`) return;
    const r = checkBar(it, role);
    if (r.ok) { setMsg(null); setStep(2); again.current = null; return; }
    again.current = { at: now(), v: `bar|${role}` };
    say('err', r.err);
  }
  function takeOut() {
    if (step !== 2 || out) return;
    setOut(true);
  }
  function verify() {
    if (over) return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === live.current) return;
    if (step === 2) {
      const r = checkRest(it, rest);
      if (r.empty) { if (msg) setMsg(null); return; }
      if (r.warn) { say('warn', r.warn); return; }
      if (r.ok) { setMsg(null); setBad(null); setStep(3); return; }
      wrong(r.err, 'rest');
      return;
    }
    if (step === 3) {
      const r = checkBoth(it, vs, vb, lockS, lockB);
      if (r.empty) { if (msg) setMsg(null); return; }
      if (r.warn) { say('warn', r.warn); focusQuiet(r.at === 'small' ? smallRef.current : bigRef.current); return; }
      if (r.ok) {
        setMsg(null); setBad(null); setLockS(true); setLockB(true);
        // the boxes stay (read-only, green): let go of the focus so the keypad closes and the banner shows
        try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
        endAt.current = now();
        setStep(4);
        clearTimeout(winT.current);
        winT.current = setTimeout(() => { setWin(true); setCount((n) => n + 1); }, 120);
        return;
      }
      if (r.lock === 'small') setLockS(true);
      if (r.lock === 'big') setLockB(true);
      wrong(r.err, r.at);
    }
  }
  function edit(set, box, v) {
    set(v);
    if (bad === box) setBad(null);
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function show() {
    if (over || now() - showAt.current < AGAIN_MS) return;
    setOut(true); setRest(String(it.R)); setVs(String(it.s)); setVb(String(it.b)); setLockS(true); setLockB(true);
    setMsg(null); setBad(null);
    endAt.current = now();
    setShown(true);
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
  }
  function fresh() {
    if (over && now() - endAt.current < AGAIN_MS) return;
    clearTimeout(winT.current);
    setIt(deck.current());
    setRound((n) => n + 1);
    setStep(1); setOut(false); setRest(''); setVs(''); setVb(''); setLockS(false); setLockB(false); setBad(null);
    setMsg(null); setTries(0); setShown(false); setWin(false);
    again.current = null; showAt.current = -1e9;
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  const { st, s, D, b, S, R } = it;
  const built = step >= 2 || shown;
  const solved = step === 4 || shown;
  const unit = st.unit;
  const label = (n, text, done) => <div className="step-label syf-label">{done ? <Tick /> : null}{text}</div>;
  const msgEl = (n) => (msg && step === n && !over ? (
    <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err syf-fb' : 'feedback-warn syf-warn'}><Glued text={msg.text} /></div>
  ) : null);
  const go = (
    <div className={`syf-go${tries >= 3 ? ' has-show' : ''}`} ref={goRef}>
      <button type="button" className="btn bp syf-check" data-kp-ok="" onClick={verify}>{TEXT.check}</button>
      {tries >= 3 && <button type="button" className="btn syf-show" onClick={show}>{TEXT.show}</button>}
    </div>
  );
  const box = (ref, v, set, name, aria, lock) => (
    <input
      {...BOX} ref={ref} value={v} maxLength={4} readOnly={lock || over}
      className={`syf-in${bad === name ? ' bad' : ''}${lock || solved ? ' ok' : ''}`}
      onChange={(e) => edit(set, name, e.target.value)}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) verify(); } }}
      aria-label={aria} data-kp-mode="num"
    />
  );

  /* one bar: the equal piece (its value once solved), and on the long bar the difference piece */
  const bar = (role) => {
    const isBig = role === 'big';
    const name = isBig ? st.big : st.small;
    const pc = (
      <span className="syf-pc" style={{ width: `${(s / b) * 100}%` }}>
        <span className="syf-pv">{solved ? s : '?'}</span>
      </span>
    );
    const dp = isBig && built ? (
      step === 2 && !out && !shown
        ? <button type="button" className="syf-dp is-tap" style={{ width: `${(D / b) * 100}%` }} onClick={takeOut} aria-label={TEXT.ariaD(D)}><span className="syf-pv">{D}</span></button>
        : <span className={`syf-dp${out ? ' is-out' : ''}`} style={{ width: `${(D / b) * 100}%` }}><span className="syf-pv">{D}</span></span>
    ) : null;
    const inner = <><span className="syf-name">{name}</span><span className="syf-track">{pc}{dp}</span></>;
    return step === 1 && !shown
      ? <button type="button" key={role} className="syf-row syf-pick" data-role={role} onClick={() => pick(role)} aria-label={TEXT.aria1(name)}>{inner}</button>
      : <div key={role} className="syf-row">{inner}</div>;
  };
  const order = it.bigFirst ? ['big', 'small'] : ['small', 'big'];

  return (
    <div className="syf" ref={wrap}>
      <div className="card syf-card" ref={top}>
        <div className="syf-top">
          <span className="card-t syf-tag">{TEXT.title}</span>
          {count > 0 && <span className="syf-count">{countLine(count)}</span>}
        </div>
        <p className="syf-story">{st.text(S, D)}</p>
        <div className={`syf-fig${step === 1 && !shown ? ' is-pick' : ''}`} ref={figRef} key={`f${round}`}>
          {order.map(bar)}
          <p className={`syf-sum${out ? ' is-out' : ''}`}>
            {out ? (step >= 3 || shown ? TEXT.withoutN(R, unit) : TEXT.without(unit)) : TEXT.together(S, unit)}
          </p>
        </div>
      </div>

      <div className="syf-steps" key={`s${round}`}>
        <div className={`step-card syf-step${step >= 2 ? ' done' : ''}`}>
          {label(1, TEXT.l1, step >= 2)}
          <p className="syf-do">{built ? TEXT.done1 : TEXT.do1}</p>
          {msgEl(1)}
        </div>

        {built && (
          <div className={`step-card syf-step${step >= 3 && !(shown && step === 2) ? ' done' : ''}${shown && step === 2 ? ' syf-was-shown' : ''}`} ref={s2}>
            {label(2, TEXT.l2, step >= 3)}
            {!out ? <p className="syf-do syf-hint">{TEXT.do2}</p> : (
              <div className="syf-ask" data-kp-scope="">
                <div className="syf-line">
                  <span className="syf-q">{TEXT.ask2}</span>
                  <span className="syf-val" dir="ltr">{box(restRef, rest, setRest, 'rest', TEXT.ask2, step >= 3)}</span>
                  <span className="syf-u">{unit}</span>
                </div>
                {step === 2 && !over && go}
              </div>
            )}
            {msgEl(2)}
          </div>
        )}

        {(step >= 3 || shown) && (
          <div className={`step-card syf-step${step === 4 ? ' done' : ''}${shown && step !== 4 ? ' syf-was-shown' : ''}`} ref={s3}>
            {label(3, TEXT.l3, step === 4)}
            <p className="syf-do">{TEXT.do3}</p>
            <div className="syf-ask" data-kp-scope="">
              {[['small', smallRef, vs, setVs, lockS], ['big', bigRef, vb, setVb, lockB]].map(([role, ref, v, set, lk]) => (
                <div className="syf-line" key={role}>
                  <span className="syf-q">{role === 'small' ? st.small : st.big}:</span>
                  <span className="syf-val" dir="ltr">{box(ref, v, set, role, role === 'small' ? st.small : st.big, lk)}</span>
                  <span className="syf-u">{unit}</span>
                </div>
              ))}
              {step === 3 && !over && go}
            </div>
            {msgEl(3)}
          </div>
        )}
      </div>

      {step === 4 && win && !shown && (
        <div className="banner syf-banner" ref={end}>
          <p className="syf-lesson">{TEXT.win} {st.answer(s, b)}</p>
          <p className="syf-why">{why(it)}</p>
          <button type="button" className="btn bp syf-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {shown && (
        <div className="card syf-end" ref={end}>
          <p className="syf-lesson">{st.answer(s, b)}</p>
          <p className="syf-why">{why(it)}</p>
          <div className="center"><button type="button" className="btn bp syf-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {!over && (
        <div className="center syf-skip">
          <button type="button" className="btn syf-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
