'use client';
/* "בודקים בכפל" (qtypes pr-3-4-g): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ד. חילוק"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-4-g).
   ONE step-card (its fixed .step-label names the stats rows): the division as a fraction x^a / x^b = x^□ and,
   under it, the check x^□ · x^b = x^a. Two boxes (site keypad: data-kp-scope, data-kp-ok on "בדיקה").
   Right (both = a − b) → the rows become the solved lines, the step turns "done", the banner 120ms later.
   Wrong → a NEW "fb err" (key per try, counted). Not a whole number → "feedback-warn" (not counted).
   3 counted tries → "הצגת התשובה" (not counted, end card). Double taps: "בדיקה" twice within 400ms with the
   same values = one try; "הצגת התשובה" / "תרגיל חדש" ignore taps for 400ms after they appear (window capture
   listener: mp-runtime listens on the document in the capture phase). Held Enter = one check.
   Logic: ./back-check.js. Styles: src/styles/qt-pr-3-4-g.css (classes pbk-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-3-4-g.css';
import { M } from '../new/rich';
import { makeDeck, check, pw, aria, solvedDiv, solvedMul, lesson, countLine, TEXT } from './back-check';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false, maxLength: 3 };
const AGAIN_MS = 400;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => typeof document !== 'undefined' && document.documentElement.classList.contains('kp-open');
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const focusQuiet = (el) => { if (el && el.isConnected) { try { el.focus({ preventScroll: true }); } catch (e) {} } };

function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  let bottom = window.innerHeight - 12;
  if (kpOpen()) bottom -= parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kp-h')) || 0;
  let over = el.getBoundingClientRect().bottom - bottom;
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - 70);
  if (over > 0) window.scrollBy({ top: over, behavior: fine() && !kpOpen() ? 'smooth' : 'instant' });
}

function Glued({ text }) {
  const seg = String(text).split(/(\[\[.*?\]\])/);
  const out = [];
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s.startsWith('[[')) { out.push(s); continue; }
    const before = /(?:^|\s)((?:ו-|ב-|ל-|מ-|כ-)?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;?)]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    out.push(<span className="pbk-glue" key={i}>{pre}<M s={s.slice(2, -2)} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

export default function BackCheck() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [card, setCard] = useState(() => deck.current());
  const [vals, setVals] = useState(['', '']);
  const [bad, setBad] = useState(false);
  const [msg, setMsg] = useState(null);         // { kind: 'err' | 'warn', text, seq }
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState('open'); // 'open' | 'done' | 'shown'
  const [win, setWin] = useState(false);
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const live = useRef(vals);
  const winT = useRef(null);
  const wrap = useRef(null);
  const top = useRef(null);
  const rows = useRef(null);
  const in1 = useRef(null);
  const msgRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  live.current = vals;
  const { it, v } = card;

  useEffect(() => () => clearTimeout(winT.current), []);
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.pbk-check, .pbk-show, .pbk-next');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('pbk-check')) {
        const g = again.current;
        block = !!g && n - g.at < AGAIN_MS && g.v === live.current.join('|');
      } else if (t.classList.contains('pbk-show')) block = n - showAt.current < AGAIN_MS;
      else block = n - endAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, rows.current), 160);
    return () => clearTimeout(t);
  }, [msg]);
  useEffect(() => {
    if (status === 'open') return undefined;
    const t = setTimeout(() => { bringUp(end.current, top.current); if (fine()) focusQuiet(next.current); }, 260);
    return () => clearTimeout(t);
  }, [status]);

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }
  function verify() {
    if (status !== 'open') return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === vals.join('|')) return;
    const r = check(it, v, vals[0], vals[1]);
    if (r.empty) { if (msg) setMsg(null); return; }
    if (r.note) { say('warn', r.note); return; }
    if (r.ok) {
      setMsg(null); setBad(false);
      endAt.current = now();
      setStatus('done');
      clearTimeout(winT.current);
      winT.current = setTimeout(() => { setWin(true); setCount((n) => n + 1); }, 120);
      return;
    }
    again.current = { at: now(), v: vals.join('|') };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    setBad(true);
    say('err', r.msg);
  }
  function edit(i, val) {
    setVals((a) => { const n = a.slice(); n[i] = val; return n; });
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
    if (status !== 'open' && now() - endAt.current < AGAIN_MS) return;
    clearTimeout(winT.current);
    setCard(deck.current());
    setVals(['', '']); setBad(false); setMsg(null); setTries(0); setStatus('open'); setWin(false);
    again.current = null; showAt.current = -1e9;
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine()) focusQuiet(top.current && top.current.querySelector('.pbk-in'));
      } catch (e) {}
    }, 80);
  }
  const onKey = (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) verify(); } };
  const box = (i) => (
    <span className="pbk-pow">
      <M s={v} className="pbk-b" />
      <input {...BOX} ref={i === 0 ? in1 : undefined} value={vals[i]} className={`pbk-in${bad ? ' bad' : ''}`}
        onChange={(e) => edit(i, e.target.value)} onKeyDown={onKey} aria-label={i === 0 ? TEXT.box1 : TEXT.box2} data-kp-mode="num" />
    </span>
  );
  const open = status === 'open';
  const state = open ? 'open' : status === 'shown' ? 'shown' : win ? 'done' : 'wait';

  return (
    <div className="pbk" ref={wrap}>
      <div className="card pbk-card" ref={top}>
        <div className="pbk-top">
          <span className="card-t pbk-tag">{TEXT.title}</span>
          {count > 0 && <span className="pbk-count">{countLine(count)}</span>}
        </div>
        <p className="pbk-intro">{TEXT.intro}</p>
        <div className="pbk-body" key={card.key}>
          <div className={`step-card pbk-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' pbk-was-shown' : ''}`}>
            <div className="step-label pbk-label">{TEXT.label}</div>
            {open ? (
              <div className="pbk-ask" data-kp-scope="">
                <div className="pbk-rows" ref={rows} role="group" aria-label={aria(it, v)}>
                  <div className="pbk-row" dir="ltr">
                    <M s={`{${pw(v, it.a)}|${pw(v, it.b)}}`} className="pbk-fr" />
                    <span className="pbk-eq">=</span>
                    {box(0)}
                  </div>
                  <div className="pbk-sub">{TEXT.checkRow}</div>
                  <div className="pbk-row pbk-row2" dir="ltr">
                    {box(1)}
                    <span className="pbk-eq">·</span>
                    <M s={pw(v, it.b)} />
                    <span className="pbk-eq">=</span>
                    <M s={pw(v, it.a)} />
                  </div>
                </div>
                <div className="pbk-go">
                  <button type="button" className="btn bp pbk-check" data-kp-ok="" onClick={verify}>{TEXT.check}</button>
                  {tries >= 3 && <button type="button" className="btn pbk-show" onClick={show}>{TEXT.show}</button>}
                </div>
                {msg && (
                  <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err pbk-fb' : 'feedback-warn pbk-warn'}>
                    <Glued text={msg.text} />
                  </div>
                )}
              </div>
            ) : (
              <div className={status === 'done' ? 'pbk-solved' : 'pbk-solved is-shown'}>
                <p className="pbk-line"><M s={solvedDiv(it, v).replace(/ /g, ' ')} /></p>
                <div className="pbk-sub">{TEXT.checkRow}</div>
                <p className="pbk-line"><M s={solvedMul(it, v).replace(/ /g, ' ')} /></p>
              </div>
            )}
          </div>
        </div>
      </div>

      {state === 'done' && (
        <div className="banner pbk-banner" ref={end}>
          <p className="pbk-lesson">{TEXT.win} {lesson()}</p>
          <button type="button" className="btn bp pbk-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="card pbk-end" ref={end}>
          <p className="pbk-lesson">{lesson()}</p>
          <div className="center"><button type="button" className="btn bp pbk-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {state === 'open' && (
        <div className="center pbk-skip"><button type="button" className="btn pbk-other" onClick={fresh}>{TEXT.other}</button></div>
      )}
    </div>
  );
}
