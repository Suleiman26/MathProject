'use client';
/* "מקבצים וסוגרים" (qtypes pr-1-1-d): a chip of tab "תרגול נוסף" in chapter "1. הבנת חזקות"
   (src/components/MoreTab.jsx via ./more.jsx Ch1More; link ?ch=1. הבנת חזקות&sub=תרגול נוסף&type=pr-1-1-d).
   A row of mixed factors (2 · 5 · 2 · 2 · 5 · 2). The idea says "drag"; the house rule makes it TAP-TO-PLACE:
   a tap on a factor moves it into the tray ("הקבוצה"), a tap there sends it back. "סגירה לחזקה" closes the tray
   into a power: the base is written, the student types the exponent (site keypad: the boxes and "בדיקה" sit in
   one data-kp-scope, so ✓ presses this "בדיקה"). × on a closed power opens it back into the row.
   ONE step-card (its fixed .step-label names the stats rows) with ONE message slot. Right: the boxes give way to
   the solved line, the step-card turns "done" (an "ok" row), the banner follows 120ms later ("win").
   "הצגת התשובה" (after 3 wrong tries) shows the writing and sends nothing.
   Boxes carry .rp-ok: mp-runtime then leaves their colour to this page, which reds only the box the message names.
   Double taps: "בדיקה" twice within 400ms after a wrong try with nothing changed = ONE try (a window capture
   listener: mp-runtime listens on the document in the capture phase); "הצגת התשובה" / "תרגיל חדש" ignore taps
   for 400ms after they appear. Held Enter = one check.
   Logic: ./group-close.js. Styles: src/styles/qt-pr-1-1-d.css (classes pbg-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-1-1-d.css';
import { M } from '../new/rich';
import { makeDeck, closeTray, check, closedMath, lesson, rowMath, countLine, TEXT } from './group-close';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const AGAIN_MS = 400;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => typeof document !== 'undefined' && document.documentElement.classList.contains('kp-open');
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const nb = (s) => String(s).replace(/ /g, ' ');
const focusQuiet = (el) => { if (el && el.isConnected) { try { el.focus({ preventScroll: true }); } catch (e) {} } };

function topLimit() {
  try {
    if (kpOpen() && window.matchMedia('(max-height: 700px)').matches) return 8;
    const tb = document.querySelector('.mp-topbar');
    return (tb ? Math.max(0, tb.getBoundingClientRect().bottom) : 0) + 12;
  } catch (e) { return 70; }
}
/* keypad open: the lowest of `els` that fits above it, `keep` never under the top limit (as MissingExp.jsx) */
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

/* Hebrew with [[math]]: a math piece stays on one line with the "ו-" / "ב-" before it and the punctuation after it */
function Glued({ text }) {
  const seg = String(text).split(/(\[\[.*?\]\])/);
  const out = [];
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s.startsWith('[[')) { out.push(s); continue; }
    const before = /(?:^|\s)((?:ו-|ב-|ל-|מ-)?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;?]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    out.push(<span className="pbg-glue" key={i}>{pre}<M s={nb(s.slice(2, -2))} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

function Solved({ it, counts, cls, lineRef }) {
  return (
    <p className={cls} ref={lineRef}>
      {cls === 'pbg-done' && <span className="pbg-tick" aria-hidden="true">✓</span>}
      <span className="pbg-chain" dir="ltr"><M s={nb(rowMath(it.row))} /><M s={nb(`= ${closedMath(counts)}`)} /></span>
    </p>
  );
}

let ideaShown = false;

export default function GroupClose() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [tray, setTray] = useState([]);          // tile indices in the tray, in the order placed
  const [pows, setPows] = useState([]);          // closed powers [{ id, b, tiles, v }]
  const [badId, setBadId] = useState(null);      // the power whose box the message names
  const [msg, setMsg] = useState(null);          // the ONE message { kind: 'err' | 'warn', text, seq }
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState('open');  // 'open' | 'done' | 'shown'
  const [win, setWin] = useState(false);
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const pid = useRef(0);
  const again = useRef(null);                    // { at, v } of the last counted wrong try
  const showAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const live = useRef('');
  const winT = useRef(null);
  const wrap = useRef(null);
  const top = useRef(null);
  const outRef = useRef(null);
  const goRef = useRef(null);
  const msgRef = useRef(null);
  const lineRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  const boxes = useRef({});

  const used = new Set([...tray, ...pows.flatMap((p) => p.tiles)]);
  const left = it.row.length - pows.reduce((n, p) => n + p.tiles.length, 0);
  live.current = JSON.stringify([left, pows.map((p) => [p.b, p.tiles.length, p.v])]);

  useEffect(() => { ideaShown = true; }, []);
  useEffect(() => () => clearTimeout(winT.current), []);

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.pbg-check, .pbg-show, .pbg-next');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('pbg-check')) {
        const g = again.current;
        block = !!g && n - g.at < AGAIN_MS && g.v === live.current;
      } else if (t.classList.contains('pbg-show')) block = n - showAt.current < AGAIN_MS;
      else block = n - endAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => {
      if (kpOpen()) keepAboveKeypad([msgRef.current, goRef.current], outRef.current);
      else bringUp(msgRef.current, outRef.current);
    }, 160);
    return () => clearTimeout(t);
  }, [msg]);

  // the end: the solved line never under the top bar, then the closing card on screen
  useEffect(() => {
    if (status === 'open') return undefined;
    const t = setTimeout(() => {
      try {
        const line = lineRef.current;
        if (line && line.isConnected) {
          const tb = document.querySelector('.mp-topbar');
          const limit = (tb ? tb.getBoundingClientRect().height : 0) + 12;
          const y = line.getBoundingClientRect().top;
          if (y < limit) window.scrollBy(0, y - limit);
        }
        bringUp(end.current, line);
        if (fine()) focusQuiet(next.current);
      } catch (e) {}
    }, 260);
    return () => clearTimeout(t);
  }, [status]);

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }
  function changed() { if (msg) setMsg(null); setBadId(null); } // the message spoke about what was on screen

  function toTray(i) {
    if (status !== 'open' || used.has(i)) return;
    setTray((t) => [...t, i]); changed();
  }
  function toRow(i) {
    if (status !== 'open') return;
    setTray((t) => t.filter((x) => x !== i)); changed();
  }
  function close() {
    if (status !== 'open' || !tray.length) return;
    const r = closeTray(tray.map((i) => it.row[i]));
    if (r.warn) { setBadId(null); say('warn', r.warn); return; }
    pid.current += 1;
    const id = pid.current;
    setPows((p) => [...p, { id, b: it.row[tray[0]], tiles: tray.slice(), v: '' }]);
    setTray([]); changed();
    if (fine()) setTimeout(() => focusQuiet(boxes.current[id]), 30);
  }
  function openPow(id) {
    if (status !== 'open') return;
    setPows((p) => p.filter((x) => x.id !== id)); changed();
  }
  function edit(id, v) {
    setPows((p) => p.map((x) => (x.id === id ? { ...x, v } : x)));
    if (badId === id) setBadId(null);
    if (msg && msg.kind === 'warn') setMsg(null);
  }

  function verify() {
    if (status !== 'open') return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === live.current) return;
    const r = check(it, left, pows.map((p) => ({ b: p.b, n: p.tiles.length, v: p.v })));
    if (r.empty) { if (msg) setMsg(null); return; } // the page itself points at the empty boxes
    if (r.warn) { setBadId(null); say('warn', r.warn); return; }
    if (r.ok) {
      setMsg(null); setBadId(null);
      endAt.current = now();
      setStatus('done');
      clearTimeout(winT.current);
      winT.current = setTimeout(() => { setWin(true); setCount((n) => n + 1); }, 120);
      return;
    }
    again.current = { at: now(), v: live.current };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    const bid = r.bad >= 0 ? pows[r.bad].id : null;
    const el = bid !== null ? boxes.current[bid] : null;
    if (el && badId === bid) { el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); }
    setBadId(bid);
    say('err', r.err);
    if (fine() && el) { try { el.focus({ preventScroll: true }); el.select(); } catch (e) {} }
  }
  function show() {
    if (status !== 'open' || now() - showAt.current < AGAIN_MS) return;
    setMsg(null); setBadId(null);
    endAt.current = now();
    setStatus('shown');
  }
  function fresh() {
    if (status !== 'open' && now() - endAt.current < AGAIN_MS) return;
    clearTimeout(winT.current);
    setIt(deck.current());
    setRound((n) => n + 1);
    setTray([]); setPows([]); setBadId(null); setMsg(null); setTries(0); setStatus('open'); setWin(false);
    again.current = null; showAt.current = -1e9; boxes.current = {};
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  const open = status === 'open';
  const order = status === 'done' ? pows.map((p) => [p.b, p.tiles.length]) : it.counts;
  const state = status === 'open' ? 'open' : status === 'shown' ? 'shown' : win ? 'done' : 'wait';

  return (
    <div className="pbg" ref={wrap}>
      <div className="card pbg-card" ref={top}>
        <div className="pbg-top">
          <span className="card-t pbg-tag">{TEXT.title}</span>
          {count > 0 && <span className="pbg-count">{countLine(count)}</span>}
        </div>
        <p className="pbg-intro">{TEXT.intro}</p>
        <div className="pbg-body" key={round}>
          <p className="pbg-goal">{TEXT.goal} <M s={nb(rowMath(it.row))} /></p>
          <div className={`step-card pbg-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' pbg-was-shown' : ''}`}>
            <div className="step-label pbg-label">{TEXT.label}</div>
            {open && (
              <>
                <div className="pbg-zone">
                  <div className="pbg-cap">{TEXT.row}</div>
                  <div className="pbg-tiles" dir="ltr">
                    {it.row.map((b, i) => (used.has(i)
                      ? <span key={i} className="pbg-ghost" aria-hidden="true" />
                      : <button key={i} type="button" className="pbg-tile" aria-label={TEXT.tileAria(b)} onClick={() => toTray(i)}>{b}</button>))}
                  </div>
                </div>
                <div className={`pbg-zone pbg-tray${tray.length ? ' has' : ''}`}>
                  <div className="pbg-cap">{TEXT.tray}</div>
                  {tray.length ? (
                    <div className="pbg-tiles" dir="ltr">
                      {tray.map((i) => <button key={i} type="button" className="pbg-tile is-in" aria-label={TEXT.tileAria(it.row[i])} onClick={() => toRow(i)}>{it.row[i]}</button>)}
                    </div>
                  ) : <p className="pbg-hint">{TEXT.trayEmpty}</p>}
                  <button type="button" className="btn pbg-close" disabled={!tray.length} onClick={close}>{TEXT.close}</button>
                </div>
                <div className="pbg-ask" data-kp-scope="">
                  <div className="pbg-zone pbg-out" ref={outRef}>
                    <div className="pbg-cap">{TEXT.out}</div>
                    {pows.length ? (
                      <div className="pbg-pows" dir="ltr">
                        {pows.map((p, k) => (
                          <span className="pbg-pw" key={p.id}>
                            {k > 0 && <span className="pbg-dot" aria-hidden="true">·</span>}
                            <span className="pbg-pow">
                              <button type="button" className="pbg-x" aria-label={TEXT.openAria(p.b)} onClick={() => openPow(p.id)}>
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
                              </button>
                              <span className="pbg-b" aria-hidden="true">{p.b}</span>
                              <input
                                {...BOX} ref={(el) => { if (el) boxes.current[p.id] = el; }} value={p.v} maxLength={2}
                                className={`pbg-in rp-ok${badId === p.id ? ' bad' : ''}`}
                                onChange={(x) => edit(p.id, x.target.value)}
                                onKeyDown={(x) => { if (x.key === 'Enter') { x.preventDefault(); if (!x.repeat) verify(); } }}
                                aria-label={TEXT.expAria(p.b)} data-kp-mode="num"
                              />
                            </span>
                          </span>
                        ))}
                      </div>
                    ) : <p className="pbg-hint">{TEXT.outEmpty}</p>}
                  </div>
                  <div className={`pbg-go${tries >= 3 ? ' has-show' : ''}`} ref={goRef}>
                    <button type="button" className="btn bp pbg-check" data-kp-ok="" onClick={verify}>{TEXT.check}</button>
                    {tries >= 3 && <button type="button" className="btn pbg-show" onClick={show}>{TEXT.show}</button>}
                  </div>
                  {msg && (
                    <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err pbg-fb' : 'feedback-warn pbg-warn'}>
                      <Glued text={msg.text} />
                    </div>
                  )}
                </div>
              </>
            )}
            {status === 'done' && <Solved it={it} counts={order} cls="pbg-done" lineRef={lineRef} />}
            {status === 'shown' && <Solved it={it} counts={order} cls="pbg-shown" lineRef={lineRef} />}
          </div>
        </div>
      </div>

      {state === 'done' && (
        <div className="banner pbg-banner" ref={end}>
          <p className="pbg-lesson">{TEXT.win} <Glued text={lesson(order)} /></p>
          <button type="button" className="btn bp pbg-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="card pbg-end" ref={end}>
          <p className="pbg-lesson"><Glued text={lesson(order)} /></p>
          <div className="center"><button type="button" className="btn bp pbg-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {state === 'open' && (
        <div className="center pbg-skip">
          <button type="button" className="btn pbg-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
