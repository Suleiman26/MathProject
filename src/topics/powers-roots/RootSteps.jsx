'use client';
/* The shared screen of the typed chapter-4 types of tab "תרגול נוסף" in "4. שורשים" (qtypes pr-4-1-a ExactRoots,
   pr-4-2-g IntoRoot, pr-4-3-b CoefRoots; mounted by ./more.jsx Ch4More). It is ./PowSteps.jsx (chapter 3) with
   root pieces. Each type's logic file builds the cards (shape: ./root-typed.js). One step-card per step, shown one
   after the other (the fixed .step-label names every stats row of that step). In the open step the answer row IS
   the question (LTR, big): fixed math, number boxes, boxes UNDER a root bar (the shared <Root row>) and a stacked
   fraction of two boxes; site keypad (data-kp-scope, data-kp-ok). Right → the solved chain, the step turns "done",
   the next step opens (or, after the last, the banner 120ms later). Wrong → a NEW "fb err" (counted). Not a number →
   "feedback-warn" (not counted). 3 counted tries in a step → "הצגת התשובה" (the step shows its chain, not counted;
   the card then ends with an end card, not a banner).
   Double taps: "בדיקה" ignores the same answer for 400ms; "הצגת התשובה", "תרגיל חדש" and "תרגיל אחר" ignore taps
   for 400ms after they appear (window capture listener: mp-runtime listens on the document in the capture phase).
   Held Enter = one check. key per card and per step (WebKit stale DOM). Styles: src/styles/qt-pr-4-typed.css (prt-*).
   Batch pr-m2 (pr-4-3-c) added the optional prop Fig: a component ({ card, text, at }) drawn in the question box
   instead of card.q (`at` = the open step's index). Types without Fig are unchanged. */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-4-typed.css';
import { Root } from '@/components/Root';
import { M } from '../new/rich';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false, maxLength: 6 };
const AGAIN_MS = 400;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => typeof document !== 'undefined' && document.documentElement.classList.contains('kp-open');
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const focusQuiet = (el) => { if (el && el.isConnected) { try { el.focus({ preventScroll: true }); } catch (e) {} } };
const nb = (s) => String(s).replace(/ /g, ' ');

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
    const before = /(?:^|\s)((?:ו-|ב-|ל-|מ-|כ-|\()?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;?)]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    const math = s.slice(2, -2);
    const parts = math.replace(/\u00a0/g, ' ').split(' = ');
    // a long chain "a = b = c" may wrap, but only before an "=" (each piece stays whole, left to right)
    if (parts.length > 2) {
      out.push(
        <span className="prt-glue prt-chainx" dir="ltr" key={i}>
          {parts.map((p, j) => <M key={j} s={nb(j ? `= ${p}` : `${pre}${p}`)} />)}{post && <span>{post}</span>}
        </span>,
      );
      continue;
    }
    out.push(<span className="prt-glue" key={i}>{pre}<M s={math} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

/* the solved line: one piece per "=", so it wraps only before an "=" */
function Chain({ s }) {
  return (
    <span className="prt-chain" dir="ltr">
      {s.split(' = ').map((p, i) => <M key={i} s={nb(i ? `= ${p}` : p)} />)}
    </span>
  );
}

export default function RootSteps({ mod, id, Fig }) {
  const { makeDeck, TEXT, countLine } = mod;
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [card, setCard] = useState(() => deck.current());
  const [ends, setEnds] = useState([]);           // closed steps, in order: 'done' | 'shown'
  const [vals, setVals] = useState([]);
  const [bad, setBad] = useState(false);
  const [msg, setMsg] = useState(null);           // { kind: 'err' | 'warn', text, seq }
  const [tries, setTries] = useState(0);
  const [win, setWin] = useState(false);
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const freshAt = useRef(-1e9);
  const live = useRef(vals);
  const winT = useRef(null);
  const wrap = useRef(null);
  const top = useRef(null);
  const rows = useRef(null);
  const stepRef = useRef(null);
  const msgRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  live.current = vals;

  const steps = card.steps;
  const at = ends.length;                          // the open step (= steps.length when the card is over)
  const over = at === steps.length;
  const perfect = over && ends.every((e) => e === 'done');
  const state = !over ? 'open' : !perfect ? 'shown' : win ? 'done' : 'wait';

  useEffect(() => () => clearTimeout(winT.current), []);
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.prt-check, .prt-show, .prt-next, .prt-other');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('prt-check')) {
        const g = again.current;
        block = !!g && n - g.at < AGAIN_MS && g.v === live.current.join('|');
      } else if (t.classList.contains('prt-show')) block = n - showAt.current < AGAIN_MS;
      else if (t.classList.contains('prt-other')) block = n - freshAt.current < AGAIN_MS;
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
  // a step closed: the next step (or the end) comes into view, the exercise kept under the top bar
  useEffect(() => {
    if (!at) return undefined;
    const t = setTimeout(() => {
      if (over) { bringUp(end.current, top.current); if (fine()) focusQuiet(next.current); return; }
      bringUp(stepRef.current, top.current);
      if (fine()) focusQuiet(stepRef.current && stepRef.current.querySelector('.prt-in'));
    }, over ? 260 : 120);
    return () => clearTimeout(t);
  }, [at]); // eslint-disable-line react-hooks/exhaustive-deps

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }
  function close(how) {
    const all = [...ends, how];
    endAt.current = now();
    setEnds(all);
    setVals([]); setBad(false); setMsg(null); setTries(0);
    again.current = null; showAt.current = -1e9;
    if (all.length === steps.length && all.every((e) => e === 'done')) {
      clearTimeout(winT.current);
      winT.current = setTimeout(() => { setWin(true); setCount((n) => n + 1); }, 120);
    }
  }
  function verify() {
    if (over) return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === vals.join('|')) return;
    const r = steps[at].check(vals, tries);
    if (r.empty) { if (msg) setMsg(null); return; }
    if (r.note) { say('warn', r.note); return; }
    if (r.ok) { close('done'); return; }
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
    if (over || now() - showAt.current < AGAIN_MS) return;
    close('shown');
  }
  function fresh() {
    if (over && now() - endAt.current < AGAIN_MS) return;
    clearTimeout(winT.current);
    setCard(deck.current());
    setEnds([]); setVals([]); setBad(false); setMsg(null); setTries(0); setWin(false);
    again.current = null; showAt.current = -1e9; freshAt.current = now();
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine()) focusQuiet(top.current && top.current.querySelector('.prt-in'));
      } catch (e) {}
    }, 80);
  }
  const onKey = (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) verify(); } };

  /* one answer row: { t:'m', s } fixed math | { t:'in', aria, wide } a box | { t:'frac', aria:[top, bottom] } two
     boxes, one over the other | { t:'root', parts:[…] } the parts under one root bar */
  function Row({ row }) {
    let k = -1;
    const box = (p, extra = '') => {
      k += 1;
      const i = k;
      return (
        <input {...BOX} key={`b${i}`} value={vals[i] || ''} className={`prt-in${p.wide ? ' prt-wide' : ''}${extra}${bad ? ' bad' : ''}`}
          inputMode={p.dec ? 'decimal' : undefined} onChange={(e) => edit(i, e.target.value)} onKeyDown={onKey}
          aria-label={p.aria} data-kp-mode="num" />
      );
    };
    const piece = (p, j) => {
      if (p.t === 'm') return <M key={j} s={nb(p.s)} className="prt-fix" />;
      if (p.t === 'in') return box(p);
      if (p.t === 'frac') {
        return (
          <span key={j} className="prt-frac">
            {box({ aria: p.aria[0] }, ' prt-num')}
            <span className="prt-bar" aria-hidden="true" />
            {box({ aria: p.aria[1] }, ' prt-den')}
          </span>
        );
      }
      if (p.t === 'root') return <Root key={j} row className="prt-rad">{p.parts.map(piece)}</Root>;
      return null;
    };
    return <div className="prt-row" dir="ltr">{row.map(piece)}</div>;
  }

  return (
    <div className={`prt prt--${id}`} ref={wrap}>
      <div className="card prt-card" ref={top}>
        <div className="prt-top">
          <span className="card-t prt-tag">{TEXT.title}</span>
          {count > 0 && <span className="prt-count">{countLine(count)}</span>}
        </div>
        <p className="prt-intro">{TEXT.intro}</p>
        <div className="prt-body" key={card.key}>
          {Fig ? (
            <div className="eq-box prt-q prt-q-fig" role="img" aria-label={card.qAria}><Fig card={card} text={TEXT} at={at} /></div>
          ) : card.q && <div className="eq-box prt-q" role="img" aria-label={card.qAria}><M s={nb(card.q)} /></div>}
          {steps.map((s, i) => {
            if (i > at) return null;
            const open = i === at;
            const how = ends[i];
            return (
              <div key={`${card.key}|${i}`} ref={open ? stepRef : undefined}
                className={`step-card prt-step${how === 'done' ? ' done' : ''}${how === 'shown' ? ' prt-was-shown' : ''}`}>
                <div className="step-label prt-label">{s.label}</div>
                {s.ask && <p className="prt-ask"><Glued text={s.ask} /></p>}
                {open ? (
                  <div className="prt-open" data-kp-scope="">
                    <div className="prt-rows" ref={rows}>{Row({ row: s.row })}</div>
                    <div className="prt-go">
                      <button type="button" className="btn bp prt-check" data-kp-ok="" onClick={verify}>{TEXT.check}</button>
                      {tries >= 3 && <button type="button" className="btn prt-show" onClick={show}>{TEXT.show}</button>}
                    </div>
                    {msg && (
                      <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err prt-fb' : 'feedback-warn prt-warn'}>
                        <Glued text={msg.text} />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className={how === 'done' ? 'prt-solved' : 'prt-solved is-shown'}>
                    <p className="prt-line"><Chain s={s.solved} /></p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {state === 'done' && (
        <div className="banner prt-banner" ref={end}>
          <p className="prt-lesson">{TEXT.win} <Glued text={card.lesson} /></p>
          <button type="button" className="btn bp prt-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="card prt-end" ref={end}>
          <p className="prt-lesson"><Glued text={card.lesson} /></p>
          <div className="center"><button type="button" className="btn bp prt-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {state === 'open' && (
        <div className="center prt-skip"><button type="button" className="btn prt-other" onClick={fresh}>{TEXT.other}</button></div>
      )}
    </div>
  );
}
