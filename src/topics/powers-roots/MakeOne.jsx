'use client';
/* "השלימו כך שייצא 1" (qtypes pr-3-5-b): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ה. חזקה אפס"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-5-b).
   ONE step-card (its fixed .step-label names the stats rows): a fraction of powers of one letter with ONE exponent
   missing (a box raised where it goes) and "= 1". Site keypad (data-kp-scope, data-kp-ok on "בדיקה").
   Right → the solved line (x^(7+3−10) = x^0 = 1), the step turns "done", the banner 120ms later. Wrong → a NEW
   "fb err" with the total exponent the typed number gives (counted). Not a whole number → "feedback-warn".
   3 counted tries → "הצגת התשובה" (not counted). Double-tap / held-Enter guards as BackCheck.jsx.
   Logic: ./make-one.js. Styles: src/styles/qt-pr-3-5-b.css (classes pz1-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-3-5-b.css';
import { M } from '../new/rich';
import { makeDeck, check, parts, aria, solvedLine, lesson, countLine, TEXT } from './make-one';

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
    out.push(<span className="pz1-glue" key={i}>{pre}<M s={s.slice(2, -2)} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

/* the solved line: one piece per "=", so it wraps only before an "=" */
function Chain({ s }) {
  return (
    <span className="pz1-chain" dir="ltr">
      {s.split(' = ').map((p, i) => <M key={i} s={(i ? `= ${p}` : p).replace(/ /g, '\u00a0')} />)}
    </span>
  );
}

export default function MakeOne() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [card, setCard] = useState(() => deck.current());
  const [vals, setVals] = useState(['']);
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
      const t = e.target && e.target.closest && e.target.closest('.pz1-check, .pz1-show, .pz1-next');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('pz1-check')) {
        const g = again.current;
        block = !!g && n - g.at < AGAIN_MS && g.v === live.current.join('|');
      } else if (t.classList.contains('pz1-show')) block = n - showAt.current < AGAIN_MS;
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
    const r = check(it, v, vals[0]);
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
    setVals(['']); setBad(false); setMsg(null); setTries(0); setStatus('open'); setWin(false);
    again.current = null; showAt.current = -1e9;
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine()) focusQuiet(top.current && top.current.querySelector('.pz1-in'));
      } catch (e) {}
    }, 80);
  }
  const onKey = (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) verify(); } };
  const box = (i) => ( // i = the base shown under the box
    <span className="pz1-pow">
      <M s={i} className="pz1-b" />
      <input {...BOX} ref={in1} value={vals[0]} className={`pz1-in${bad ? ' bad' : ''}`}
        onChange={(e) => edit(0, e.target.value)} onKeyDown={onKey} aria-label={TEXT.box} data-kp-mode="num" />
    </span>
  );
  const P = parts(it, v);
  const side = (list) => list.map((p, n) => {
    if (p.box) return <React.Fragment key={n}>{box(p.box)}</React.Fragment>;
    if (p.open) return <M key={n} s="(" className="pz1-par" />;
    if (p.close) return <M key={n} s={`)^${p.close}`} className="pz1-par" />;
    return <M key={n} s={p.m} className="pz1-par" />;
  });
  const open = status === 'open';
  const state = open ? 'open' : status === 'shown' ? 'shown' : win ? 'done' : 'wait';

  return (
    <div className="pz1" ref={wrap}>
      <div className="card pz1-card" ref={top}>
        <div className="pz1-top">
          <span className="card-t pz1-tag">{TEXT.title}</span>
          {count > 0 && <span className="pz1-count">{countLine(count)}</span>}
        </div>
        <p className="pz1-intro"><Glued text={TEXT.intro} /></p>
        <div className="pz1-body" key={card.key}>
          <div className={`step-card pz1-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' pz1-was-shown' : ''}`}>
            <div className="step-label pz1-label">{TEXT.label}</div>
            {open ? (
              <div className="pz1-ask" data-kp-scope="">
                <div className="pz1-rows" ref={rows} role="group" aria-label={aria(it, v)}>
                  <div className="pz1-row" dir="ltr">
                    <span className="nw-fr pz1-fr">
                      <span>{side(P.num)}</span>
                      <span>{side(P.den)}</span>
                    </span>
                    <span className="pz1-eq">=</span>
                    <M s="1" />
                  </div>
                </div>
                <div className="pz1-go">
                  <button type="button" className="btn bp pz1-check" data-kp-ok="" onClick={verify}>{TEXT.check}</button>
                  {tries >= 3 && <button type="button" className="btn pz1-show" onClick={show}>{TEXT.show}</button>}
                </div>
                {msg && (
                  <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err pz1-fb' : 'feedback-warn pz1-warn'}>
                    <Glued text={msg.text} />
                  </div>
                )}
              </div>
            ) : (
              <div className={status === 'done' ? 'pz1-solved' : 'pz1-solved is-shown'}>
                <p className="pz1-line"><Chain s={solvedLine(it, v)} /></p>
              </div>
            )}
          </div>
        </div>
      </div>

      {state === 'done' && (
        <div className="banner pz1-banner" ref={end}>
          <p className="pz1-lesson">{TEXT.win} <Glued text={lesson(v)} /></p>
          <button type="button" className="btn bp pz1-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="card pz1-end" ref={end}>
          <p className="pz1-lesson"><Glued text={lesson(v)} /></p>
          <div className="center"><button type="button" className="btn bp pz1-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {state === 'open' && (
        <div className="center pz1-skip"><button type="button" className="btn pz1-other" onClick={fresh}>{TEXT.other}</button></div>
      )}
    </div>
  );
}
