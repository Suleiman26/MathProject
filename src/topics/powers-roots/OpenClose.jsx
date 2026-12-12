'use client';
/* "פותחים ובודקים" (qtypes pr-2-1-d): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות"
   (src/components/MoreTab.jsx via ./more.jsx Ch2More;
   link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-1-d).
   Three products of powers. A tap opens a power into repeated multiplication (5³ → 5 · 5 · 5, its chips in a
   soft pill); when every power of a row is open, the student closes it to one power (= □^□, base box and a
   raised exponent box) or taps "אי אפשר לסגור". Rows can be done in any order.
   Each row is a step-card (its fixed label "תרגיל א/ב/ג" names it in the stats) with ONE message slot inside.
   The wrapper is NOT the class "card": when a row is solved its step-card holds no box, and mp-runtime would
   climb to the nearest .card and paint every filled box there green (another row's half-typed answer).
   The boxes and "בדיקה" share .poc-ans (data-kp-scope), so the site keypad's ✓ presses this row's "בדיקה" and
   a tap on "אי אפשר לסגור" / "הצגת התשובה" keeps the keypad open.
   Logic: ./open-close.js. Styles: src/styles/qt-pr-2-1-d.css (classes poc-*). Feedback uses the site's shared
   classes (.fb.err, .feedback-warn, .step-card.done, .banner) so mp-runtime plays the sounds and counts. */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-2-1-d.css';
import { M } from '../new/rich';
import {
  makeDeck, check, checkCant, closes, closedLine, CANT_DONE, summary, countLine, TEXT, powAria, groupAria, pw,
} from './open-close';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => typeof document !== 'undefined' && document.documentElement.classList.contains('kp-open');
const focusQuiet = (el) => { if (el && el.isConnected) { try { el.focus({ preventScroll: true }); } catch (e) {} } };

/* the highest a kept element may sit: under the top bar (+12), or 8px when the top bar slides away with the
   keypad (phones ≤ 700px high, keypad.css) */
function topLimit() {
  try {
    if (kpOpen() && window.matchMedia('(max-height: 700px)').matches) return 8;
    const tb = document.querySelector('.mp-topbar');
    return (tb ? Math.max(0, tb.getBoundingClientRect().bottom) : 0) + 12;
  } catch (e) { return 70; }
}

/* With the site keypad open: scroll (instant, as the keypad does: an animated scroll makes iPhone Safari send
   taps to old places) so the lowest of `els` that can fit sits above the keypad while `keep` (the row's chips,
   which the student counts) stays below the top limit. `els` go lowest first ("הצגת התשובה", the message,
   the buttons): when not everything fits, "הצגת התשובה" goes under the keypad first; the chips always stay. */
function keepAboveKeypad(els, keep) {
  const r = document.documentElement;
  if (!r.classList.contains('kp-open')) return;
  const kp = parseFloat(getComputedStyle(r).getPropertyValue('--kp-h')) || 0;
  const bottom = window.innerHeight - kp - 12;
  const room = keep && keep.isConnected ? keep.getBoundingClientRect().top - topLimit() : Infinity;
  let d = null;
  for (const el of els) {
    if (!el || !el.isConnected) continue;
    const over = el.getBoundingClientRect().bottom - bottom; // > 0: scroll down this much
    if (over <= room) { d = over > 0 ? over : Math.min(0, room); break; }
  }
  if (d === null) d = room === Infinity ? 0 : room;
  if (Math.abs(d) >= 1) window.scrollBy(0, d);
}

/* no keypad: bring el fully on screen (an answer area or a note born below the screen, the closing card),
   keeping `keep` at least 70px from the top */
function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - 70);
  if (over > 0) window.scrollBy({ top: over, behavior: fine() ? 'smooth' : 'instant' });
}

/* Hebrew with [[math]]: a math piece stays on one line with the "ב-" / "וב-" / "כ-" / "מ-" / "ש-" / "ל-"
   before it and the punctuation after it, so no line starts with a comma or ends with a lone prefix.
   The closing line's "א ו-ג." also stays in one piece (iPhone Safari breaks a line after the "-"). */
const pair = (s) => s.split(/([אבג] ו-[אבג][.,]?)/).map((p, i) => (i % 2 ? <span className="poc-glue" key={i}>{p}</span> : p));
function Glued({ text }) {
  const seg = String(text).split(/(\[\[.*?\]\])/);
  const out = [];
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s.startsWith('[[')) { out.push(s); continue; }
    const before = /(?:^|\s)((?:וב-|ב-|כ-|מ-|ש-|ו-|ל-|\()?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;?)]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    out.push(<span className="poc-glue" key={i}>{pre}<M s={s.slice(2, -2)} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{pair(x)}</React.Fragment> : x));
}

/* a solved / shown line: one piece per "=", so it wraps only before an "=" (and stays left to right) */
function Chain({ s }) {
  return (
    <span className="poc-chain" dir="ltr">
      {s.split(' = ').map((p, i) => <M key={i} s={i ? `= ${p}` : p} />)}
    </span>
  );
}

function Row({ f, idx, status, onRight, onShow }) {
  const [open, setOpen] = useState(() => f.map(([, e]) => e === 1)); // a bare factor is open from the start
  const [base, setBase] = useState('');
  const [exp, setExp] = useState('');
  const [mark, setMark] = useState({ base: '', exp: '' }); // 'ok' | 'bad' on a box until the student types in it
  const [msg, setMsg] = useState(null);                   // { kind: 'err' | 'warn', text, seq }
  const [tries, setTries] = useState(0);
  const [cantBad, setCantBad] = useState(false);
  const seq = useRef(0);
  const lastBox = useRef(null);                           // 'base' | 'exp': the box the student was in last
  const rowRef = useRef(null);
  const exRef = useRef(null);
  const ansRef = useRef(null);
  const baseRef = useRef(null);
  const expRef = useRef(null);
  const goRef = useRef(null);
  const msgRef = useRef(null);
  const showRef = useRef(null);
  const tapped = useRef(false);
  const live = status === 'open';
  const allOpen = open.every(Boolean);
  const first = f[0][0];
  const tone = (b) => (b === first ? 't1' : 't2');

  const lift = () => keepAboveKeypad([showRef.current, msgRef.current, goRef.current], exRef.current);

  // the answer area appears once every power is open: on a computer the cursor goes into the base box; the
  // area comes into view (on touch nothing is focused: the keypad must not pop up by itself)
  useEffect(() => {
    if (!allOpen || !tapped.current || !live) return undefined;
    if (fine()) focusQuiet(baseRef.current);
    const t = setTimeout(() => {
      if (kpOpen()) lift();
      else bringUp(ansRef.current, exRef.current);
    }, 160);
    return () => clearTimeout(t);
  }, [allOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // a message (and "הצגת התשובה" once it shows) must not hide under the site keypad or below the screen
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => {
      if (kpOpen()) lift();
      else bringUp(showRef.current || msgRef.current, exRef.current);
    }, 160); // after the keypad's own scroll
    return () => clearTimeout(t);
  }, [msg]); // eslint-disable-line react-hooks/exhaustive-deps

  function openPow(i) {
    tapped.current = true;
    setOpen((o) => o.map((x, k) => x || k === i));
    // keyboard: on to the next closed power of this row (the last one hands over to the base box)
    if (fine()) setTimeout(() => { const nx = rowRef.current && rowRef.current.querySelector('.poc-pow'); if (nx) focusQuiet(nx); }, 0);
  }

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }
  function focusBox(which) {
    const el = which === 'base' ? baseRef.current : expRef.current;
    if (fine() || kpOpen()) focusQuiet(el);
  }

  function verify() {
    if (!live) return;
    const r = check(f, base, exp);
    if (r.empty) {
      if (msg) setMsg(null); // an old red line must not make the page count this press as a wrong answer
      return;                // the page itself points at the empty box (mp-runtime)
    }
    if (r.oneEmpty) {
      // the keypad's ✓ (or Enter) right after the first box: on to the empty box, no note
      const filled = r.oneEmpty === 'base' ? 'exp' : 'base';
      if (lastBox.current === filled) { if (msg) setMsg(null); focusBox(r.oneEmpty); return; }
      say('warn', r.note);
      return;
    }
    if (r.note) { say('warn', r.note); return; }
    if (r.ok) { setMsg(null); onRight(idx); return; }
    setMark(r.mark);
    setTries((n) => n + 1);
    say('err', r.text);
  }
  function cant() {
    if (!live || cantBad) return;
    const r = checkCant(f);
    if (r.ok) { setMsg(null); onRight(idx); return; }
    // the boxes are emptied first: a half-typed answer would be painted red by the page
    setBase(''); setExp(''); setMark({ base: '', exp: '' });
    setCantBad(true);
    setTries((n) => n + 1);
    say('err', r.text);
    if (fine()) setTimeout(() => focusQuiet(baseRef.current), 0);
  }
  function edit(which, v) {
    if (which === 'base') setBase(v); else setExp(v);
    if (mark[which]) setMark((m) => ({ ...m, [which]: '' }));
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function onKey(which, e) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (which === 'base' && !exp.trim() && base.trim()) { focusQuiet(expRef.current); return; }
    verify();
  }
  function onBoxFocus(which) {
    lastBox.current = which;
    if (!fine()) setTimeout(() => { if (kpOpen()) lift(); }, 320); // after the keypad's own scroll
  }

  const done = status === 'done';
  const closeLine = closes(f) ? <Chain s={closedLine(f)} /> : <span className="poc-cantline">{CANT_DONE}</span>;
  return (
    <div
      ref={rowRef}
      className={`step-card poc-row${done ? ' done' : ''}${status === 'shown' ? ' poc-was-shown' : ''}`}
    >
      <div className="step-label poc-label">{TEXT.labels[idx]}</div>
      <div className="poc-ex" dir="ltr" ref={exRef}>
        {f.map(([b, e], i) => (
          <span className="poc-unit" key={i}>
            {i > 0 && <span className="poc-dot" aria-hidden="true">·</span>}
            {e === 1 && <span className={`poc-f ${tone(b)}`}>{b}</span>}
            {e > 1 && open[i] && (
              <span className={`poc-grp ${tone(b)}${done && closes(f) ? ' is-closed' : ''}`} role="img" aria-label={groupAria(b, e)}>
                {Array.from({ length: e }, (_, k) => (
                  <React.Fragment key={k}>
                    {k > 0 && <span className="poc-in-dot" aria-hidden="true">·</span>}
                    <span className="poc-f" style={{ '--i': k }} aria-hidden="true">{b}</span>
                  </React.Fragment>
                ))}
              </span>
            )}
            {e > 1 && !open[i] && (
              <button type="button" className="poc-pow" aria-label={powAria(b, e)} onClick={() => openPow(i)} disabled={!live}>
                <M s={pw(b, e)} />
              </button>
            )}
          </span>
        ))}
      </div>
      {live && !allOpen && <p className="poc-hint">{TEXT.hint}</p>}
      {live && allOpen && (
        <div className="poc-ans" data-kp-scope="" ref={ansRef}>
          <div className="poc-close" dir="ltr">
            <span className="poc-eq" aria-hidden="true">=</span>
            <span className="poc-pw">
              <input
                {...BOX} ref={baseRef} value={base} maxLength={3}
                className={`poc-in poc-b${mark.base ? ` ${mark.base}` : ''}`}
                onChange={(x) => edit('base', x.target.value)}
                onKeyDown={(x) => onKey('base', x)}
                onFocus={() => onBoxFocus('base')}
                aria-label={TEXT.ariaBase} data-kp-mode="num"
              />
              <input
                {...BOX} ref={expRef} value={exp} maxLength={3}
                className={`poc-in poc-e${mark.exp ? ` ${mark.exp}` : ''}`}
                onChange={(x) => edit('exp', x.target.value)}
                onKeyDown={(x) => onKey('exp', x)}
                onFocus={() => onBoxFocus('exp')}
                aria-label={TEXT.ariaExp} data-kp-mode="num"
              />
            </span>
          </div>
          <div className="poc-go" ref={goRef}>
            <button type="button" className="btn bp poc-check" data-kp-ok="" onClick={verify}>{TEXT.check}</button>
            <button
              type="button" className={`btn poc-cant${cantBad ? ' is-wrong' : ''}`} onClick={cant} disabled={cantBad}
            >{TEXT.cant}</button>
          </div>
          {msg && (
            <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err poc-fb' : 'feedback-warn poc-warn'}>
              <Glued text={msg.text} />
            </div>
          )}
          {tries >= 3 && (
            <div className="poc-showrow">
              <button type="button" ref={showRef} className="btn poc-show" onClick={() => onShow(idx)}>{TEXT.show}</button>
            </div>
          )}
        </div>
      )}
      {done && <p className="poc-done"><span className="poc-tick" aria-hidden="true">✓</span>{closeLine}</p>}
      {status === 'shown' && <p className="poc-shown">{closeLine}</p>}
    </div>
  );
}

export default function OpenClose() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [card, setCard] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [res, setRes] = useState({});       // row → 'done' | 'shown'
  const [count, setCount] = useState(0);    // rows solved (not shown)
  const top = useRef(null);
  const end = useRef(null);
  const next = useRef(null);

  const finished = [0, 1, 2].every((i) => res[i]);
  const anyShown = Object.values(res).includes('shown');
  const state = !finished ? 'open' : anyShown ? 'shown' : 'done';

  // the end: the closing card on screen (the last row kept in view); on a computer the cursor waits on its button
  useEffect(() => {
    if (!finished) return undefined;
    const t = setTimeout(() => {
      const rows = top.current ? top.current.querySelectorAll('.poc-row') : [];
      bringUp(end.current, rows.length ? rows[rows.length - 1] : null);
      if (fine()) focusQuiet(next.current);
    }, 60);
    return () => clearTimeout(t);
  }, [finished]);

  // keyboard: after a finished row, on to the next unfinished row (its first closed power, or its base box)
  function moveOn(i, after) {
    if (!fine()) return; // on touch nothing is focused (the keypad must not pop up by itself)
    setTimeout(() => {
      for (let k = 1; k <= 2; k++) {
        const j = (i + k) % 3;
        if (after[j]) continue;
        const r = top.current && top.current.querySelectorAll('.poc-row')[j];
        const el = r && (r.querySelector('.poc-pow') || r.querySelector('.poc-in'));
        if (el) { focusQuiet(el); return; }
      }
    }, 60);
  }
  function right(i) {
    const after = { ...res, [i]: 'done' };
    setRes(after);
    setCount((n) => n + 1);
    moveOn(i, after);
  }
  function show(i) {
    const after = { ...res, [i]: 'shown' };
    setRes(after);
    moveOn(i, after);
  }
  function fresh() {
    setCard(deck.current());
    setRound((n) => n + 1);
    setRes({});
    // the new card just under the top bar (never the page top); on a computer the cursor on its first power
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine()) focusQuiet(top.current && top.current.querySelector('.poc-pow'));
      } catch (e) {}
    }, 80);
  }

  return (
    <div className="poc">
      <div className="poc-card" ref={top}>
        <div className="poc-top">
          <span className="card-t poc-tag">{TEXT.title}</span>
          {count > 0 && <span className="poc-count">{countLine(count)}</span>}
        </div>
        <p className="poc-intro">{TEXT.intro}</p>
        {card.map((f, i) => (
          <Row key={`${round}-${i}`} f={f} idx={i} status={res[i] || 'open'} onRight={right} onShow={show} />
        ))}
      </div>

      {state === 'done' && (
        <div className="banner poc-banner" ref={end}>
          <p className="poc-sum"><Glued text={summary(card)} /></p>
          <button type="button" className="btn bp" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="poc-end" ref={end}>
          <p className="poc-sum"><Glued text={summary(card)} /></p>
          <div className="center"><button type="button" className="btn bp" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {state === 'open' && (
        <div className="center poc-skip">
          <button type="button" className="btn poc-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
