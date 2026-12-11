'use client';
/* "שני מאזניים" (qtypes sy-1-2-d): a chip of tab "תרגול נוסף" in the topic "מערכת משוואות"
   (src/components/MoreTab.jsx; link /topics/systems?sub=תרגול נוסף&type=sy-1-2-d).
   Two balanced scales; pan ב is inside pan א plus k more of one fruit.
   שלב 1: take out of א exactly what is on ב (tap a fruit, or drag it to the tray, a copy of ב). Then tap א's
          weight: the weight of ב comes off it into the tray and the balance is level again. It cannot be done
          wrong, so it never sends an answer (class sbl-set, not done).
   שלב 2: type how many grams are left (the subtraction of the two equations).
   שלב 3: the weight of one of each fruit (k = 1: the left fruit is step 2's answer, shown and locked).
   The card counts only without "הצגת התשובה" in steps 2 and 3.
   Logic: ./two-balances.js. Styles: src/styles/qt-sy-1-2-d.css (classes sbl-*). Pictures: public/topics/systems/fruit/.
   Every balance is drawn left-to-right like its equation: fruit on the LEFT pan, the weight on the RIGHT pan.
   Feedback uses the site's shared classes (.fb.err, .feedback-warn, .step-card.done, .banner) so mp-runtime plays
   the sounds and counts the answers; each step's line is its fixed .step-label (the stats name the step from it). */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import '@/styles/qt-sy-1-2-d.css';
import { Rich, M } from '../new/rich';
import {
  makeDeck, pairOf, cnt, eqStr, doLine, weightLine, fullMsg, WHY, subLine, leftEq, ariaPan, legend, ask2, check2,
  check3, prefilled, answer, link, steps, pile, LOOK, FRUIT, VARS,
} from './two-balances';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => { try { return document.documentElement.classList.contains('kp-open'); } catch (e) { return false; } };
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const IMG = (n) => `/topics/systems/fruit/${n}.webp`;

/* the drawing: viewBox 0 18 300 196; pivot (150, 34); fruit pan centre x 60, weight pan x 240; things stand on y 163 */
const VY = 18, VH = 196, FX = 60, WX = 240, BASE = 163, TILT = 6;
const at = (x, y) => ({ left: `${(x / 300) * 100}%`, top: `${((y - VY) / VH) * 100}%` });
const lift90 = (t) => 90 * Math.sin((t * Math.PI) / 180);

function Frame({ tilt }) {
  const dy = lift90(tilt);
  const pan = (cx, d) => (
    <g className="sbl-pg" style={{ transform: `translateY(${d}px)` }}>
      <path d={`M${cx} 36 L${cx - 52} 158 M${cx} 36 L${cx + 52} 158 M${cx} 36 L${cx} 152`} stroke="#8d897f" strokeWidth="1.1" strokeDasharray="2.2 1.4" fill="none" opacity=".9" />
      <circle cx={cx} cy="36" r="2.6" fill="#5d5a54" />
      <path d={`M${cx - 60} 159 Q${cx} 186 ${cx + 60} 159 Z`} fill="url(#sbl-dish)" />
      <ellipse cx={cx} cy="159" rx="60" ry="5.5" fill="url(#sbl-rim)" />
      <ellipse cx={cx} cy="159.6" rx="55" ry="3.6" fill="#cfcabd" />
    </g>
  );
  return (
    <svg viewBox={`0 ${VY} 300 ${VH}`} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sbl-col" x1="0" x2="1"><stop offset="0" stopColor="#4b4a47" /><stop offset=".35" stopColor="#8c8a85" /><stop offset=".55" stopColor="#5d5c58" /><stop offset="1" stopColor="#3a3936" /></linearGradient>
        <linearGradient id="sbl-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7b7975" /><stop offset=".3" stopColor="#55534f" /><stop offset="1" stopColor="#363532" /></linearGradient>
        <linearGradient id="sbl-dish" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9c4b7" /><stop offset=".5" stopColor="#a9a396" /><stop offset="1" stopColor="#7f7a6f" /></linearGradient>
        <linearGradient id="sbl-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2efe8" /><stop offset="1" stopColor="#b8b2a5" /></linearGradient>
        <linearGradient id="sbl-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5f3b" /><stop offset="1" stopColor="#4a3020" /></linearGradient>
        <radialGradient id="sbl-brass" cx=".35" cy=".35" r=".75"><stop offset="0" stopColor="#f6e3a6" /><stop offset=".55" stopColor="#c39a45" /><stop offset="1" stopColor="#7d5b1e" /></radialGradient>
        <filter id="sbl-blur" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      <ellipse cx="150" cy="209" rx="70" ry="4" fill="#000" opacity=".16" filter="url(#sbl-blur)" />
      <path d="M110 192 H190 Q197 192 198 199 L199 205 Q199 208 196 208 H104 Q101 208 101 205 L102 199 Q103 192 110 192 Z" fill="url(#sbl-wood)" />
      <rect x="106" y="192.5" width="88" height="1" rx=".5" fill="#c79a6c" opacity=".7" />
      <rect x="139" y="185" width="22" height="9" rx="3" fill="#3f3e3b" />
      <rect x="146" y="38" width="8" height="150" rx="2" fill="url(#sbl-col)" />
      {pan(FX, -dy)}
      {pan(WX, dy)}
      <g className="sbl-beam" style={{ transform: `rotate(${tilt}deg)` }}>
        <rect x="26" y="30.5" width="248" height="7" rx="3.5" fill="url(#sbl-beam)" />
        <rect x="30" y="31.2" width="240" height=".9" rx=".45" fill="#fff" opacity=".45" />
      </g>
      <circle cx="150" cy="34" r="6.5" fill="url(#sbl-brass)" stroke="#6b4e1b" strokeWidth=".8" />
    </svg>
  );
}

/** A fruit picture placed on a pan (centre x, bottom y in drawing units). */
const fruitStyle = (img, p) => ({ ...at(p.x, p.y), '--z': LOOK[img][0], '--foot': LOOK[img][1] });

/** The iron weight with its number on the face. */
function Weight({ face, small }) {
  return (
    <span className={`sbl-wt${small ? ' is-small' : ''}`}>
      <img src={IMG('weight')} width="320" height="320" alt="" draggable={false} />
      <span className="sbl-face" dir="ltr">{face}</span>
    </span>
  );
}

function Steps({ list }) {
  return (
    <div className="nw-sol sbl-sol">
      <div className="nw-sol-t">דרך הפתרון</div>
      <ol className="nw-steps">{list.map((t, i) => <li key={i}><span><Rich text={t} /></span></li>)}</ol>
    </div>
  );
}

function Tick() {
  return (
    <svg className="sbl-tick" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}

/** The fruit of a pan in pile order: the fruit that stays (L) at the bottom, the other on top. */
const items = (c, counts, pre) => {
  const out = []; let n = 0;
  for (const kind of [c.L, c.O]) for (let i = 0; i < counts[kind]; i++) out.push({ id: `${pre}${n++}`, kind });
  return out;
};
/** The tray's places: a copy of ב, in the pair's order. */
const slotsOf = (c) => [0, 1].flatMap((kind) => Array.from({ length: c.cntB[kind] }, (_, i) => ({ key: `${kind}-${i}`, kind })));

export default function Balances() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [card, setCard] = useState(() => deck.current());
  const P = pairOf(card);
  const allA = useRef(null);
  if (!allA.current || allA.current.card !== card) allA.current = { card, list: items(card, card.cntA, 'a') };
  const listA = allA.current.list;

  /* step 1 */
  const [onPan, setOnPan] = useState(() => listA.map((f) => f.id)); // ids still on א
  const [tray, setTray] = useState({});                               // slot key → fruit id
  const [wOff, setWOff] = useState(false);                            // the weight of ב is off א (step 1 over)
  const [warn, setWarn] = useState(null);                             // { text, n }
  const [pulse, setPulse] = useState(0);
  const [shake, setShake] = useState(null);                           // { id, n }
  const [hide, setHide] = useState(null);                             // id hidden while dragged ('W' = the weight)
  const [ghost, setGhost] = useState(null);                           // the picture under the finger
  /* step 2 */
  const [v2, setV2] = useState('');
  const [msg2, setMsg2] = useState(null);
  const [tries2, setTries2] = useState(0);
  const [won2, setWon2] = useState(false);
  const [shown2, setShown2] = useState(false);
  /* step 3 */
  const fresh3 = (c) => { const v = ['', '']; if (prefilled(c)) v[c.L] = String(c.left); return v; };
  const lock3 = (c) => { const l = [false, false]; if (prefilled(c)) l[c.L] = true; return l; };
  const [v3, setV3] = useState(() => fresh3(card));
  const [lk3, setLk3] = useState(() => lock3(card));
  const [msg3, setMsg3] = useState(null);
  const [tries3, setTries3] = useState(0);
  const [won3, setWon3] = useState(false);
  const [shown3, setShown3] = useState(false);
  const [count, setCount] = useState(0);
  const [far, setFar] = useState(false);                              // step 2 is open but below the screen (phones)

  const top = useRef(null);
  const scaleA = useRef(null);
  const trayRef = useRef(null);
  const step2 = useRef(null);
  const step3 = useRef(null);
  const box2 = useRef(null);
  const box3 = [useRef(null), useRef(null)];
  const end = useRef(null);
  const warnRef = useRef(null);
  const whyRef = useRef(null);
  const fruitEls = useRef({});
  const slotEls = useRef({});
  const wtA = useRef(null);
  const wtTray = useRef(null);
  const ghostEl = useRef(null);
  const drag = useRef(null);
  const fly = useRef(null);        // FLIP: { el: () => element, from: rect }

  const slots = slotsOf(card);
  const inTray = new Set(Object.values(tray).filter(Boolean));
  const fullKind = (kind) => slots.filter((s) => s.kind === kind).every((s) => tray[s.key]);
  const allOut = slots.every((s) => tray[s.key]);
  const anyOut = slots.some((s) => tray[s.key]);
  const set1 = wOff;
  const step2Open = set1;
  const step3Open = won2 || shown2;
  const over = won3 || shown3;
  const solved = won2 && won3 && !shown2 && !shown3;
  const tiltA = !wOff && anyOut ? TILT : 0;

  /* ── FLIP: a picture flies from where it was to where it is now ── */
  useLayoutEffect(() => {
    const f = fly.current;
    if (!f) return;
    fly.current = null;
    const el = f.el();
    if (!el || still() || !el.animate) return;
    const to = el.getBoundingClientRect();
    if (!to.width) return;
    const dx = f.from.left + f.from.width / 2 - (to.left + to.width / 2);
    const dy = f.from.top + f.from.height / 2 - (to.top + to.height / 2);
    const s = f.from.width / to.width;
    el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${s})` }, { transform: 'none' }],
      { duration: 320, easing: 'cubic-bezier(.2, .8, .2, 1)' });
  });

  /* ── step 1 ── */
  const sayWarn = (text) => setWarn((old) => ({ text, n: (old ? old.n : 0) + 1 }));
  const topOf = (kind, ids = onPan) => { const l = listA.filter((f) => f.kind === kind && ids.includes(f.id)); return l.length ? l[l.length - 1].id : null; };
  /** Take a fruit of this kind off א into the tray. from = where the picture is now (viewport rect). */
  function takeOut(kind, from, id) {
    if (wOff) return false;
    const pick = id || topOf(kind);
    if (!pick) return false;
    if (fullKind(kind)) {
      sayWarn(fullMsg(card, kind));
      if (!id) setShake((old) => ({ id: pick, n: (old ? old.n : 0) + 1 }));
      return false;
    }
    const slot = slots.find((s) => s.kind === kind && !tray[s.key]);
    setOnPan((ids) => ids.filter((x) => x !== pick));
    setTray((t) => ({ ...t, [slot.key]: pick }));
    if (warn) setWarn(null);
    if (from) fly.current = { el: () => slotEls.current[slot.key], from };
    return true;
  }
  function putBack(key) {
    if (wOff) return;
    const id = tray[key];
    if (!id) return;
    const el = slotEls.current[key];
    const from = el ? el.getBoundingClientRect() : null;
    setTray((t) => ({ ...t, [key]: null }));
    setOnPan((ids) => listA.map((f) => f.id).filter((x) => x === id || ids.includes(x)));
    if (warn) setWarn(null);
    if (from) fly.current = { el: () => fruitEls.current[id], from };
  }
  function weightOff(from) {
    if (wOff) return;
    if (!allOut) { setPulse((n) => n + 1); return; }
    setWOff(true); setWarn(null);
    if (from) fly.current = { el: () => wtTray.current, from };
  }

  // the warning: into view when it is below the screen (no keypad in step 1)
  useEffect(() => {
    if (!warn) return;
    try {
      const el = warnRef.current;
      if (el && el.getBoundingClientRect().bottom > innerHeight) el.scrollIntoView({ block: 'nearest', behavior: fine() ? 'smooth' : 'auto' });
    } catch (e) {}
  }, [warn]);

  /* pointer: one handler for the fruit pan of א (and the weight). A tap takes the fruit nearest the finger
     (≤ 30px from its centre) — of that kind, the top one; a drag of 6px or more carries the touched one. */
  function nearest(x, y) {
    let best = null, bd = 30;
    for (const f of listA) {
      if (!onPan.includes(f.id)) continue;
      const el = fruitEls.current[f.id];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y);
      if (d <= bd) { bd = d; best = { f, el, r }; }
    }
    return best;
  }
  const onWeight = (x, y) => { const el = wtA.current; if (!el) return false; const r = el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };
  function hitAt(x, y) {
    if (wOff) return null;
    if (onWeight(x, y)) return { type: 'w', el: wtA.current, r: wtA.current.getBoundingClientRect() };
    const n = nearest(x, y);
    return n ? { type: 'f', ...n } : null;
  }
  function down(e) {
    if (e.button > 0 || drag.current) return;
    const h = hitAt(e.clientX, e.clientY);
    if (!h) return;
    if (e.pointerType === 'mouse') e.preventDefault();
    drag.current = { pid: e.pointerId, h, sx: e.clientX, sy: e.clientY, on: false };
    try { e.target.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function move(e) {
    const d = drag.current;
    if (!d || d.pid !== e.pointerId) return;
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    if (!d.on) {
      if (Math.hypot(dx, dy) < 6) return;
      if (d.h.type === 'w' && !allOut) return;              // the weight moves only after the fruit
      d.on = true;
      const r = d.h.r;
      setHide(d.h.type === 'w' ? 'W' : d.h.f.id);
      setGhost({ src: d.h.type === 'w' ? null : IMG(P.f[d.h.f.kind].img), face: d.h.type === 'w' ? String(card.WB) : null, x: r.left, y: r.top, w: r.width, h: r.height });
    }
    const g = ghostEl.current;
    if (g) g.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  }
  const overTray = (x, y) => { const t = trayRef.current; if (!t) return false; const r = t.getBoundingClientRect(); return x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 12 && y <= r.bottom + 12; };
  function up(e) {
    const d = drag.current;
    if (!d || d.pid !== e.pointerId) return;
    drag.current = null;
    if (!d.on) {                                            // a tap
      if (d.h.type === 'w') weightOff(d.h.r);
      else { const id = topOf(d.h.f.kind); const el = id && fruitEls.current[id]; takeOut(d.h.f.kind, el ? el.getBoundingClientRect() : d.h.r); }
      return;
    }
    const g = ghostEl.current, from = g ? g.getBoundingClientRect() : d.h.r;
    let done = false;
    if (overTray(e.clientX, e.clientY)) done = d.h.type === 'w' ? (weightOff(from), true) : takeOut(d.h.f.kind, from, d.h.f.id);
    if (done || !g || still() || !g.animate) { setGhost(null); setHide(null); return; }
    // not over the tray (or that kind is full): it flies back
    const back = g.animate([{ transform: g.style.transform }, { transform: 'translate3d(0, 0, 0)' }], { duration: 220, easing: 'ease-out' });
    back.onfinish = () => { setGhost(null); setHide(null); };
  }
  function cancel() { drag.current = null; setGhost(null); setHide(null); }

  // iPhone: a finger that starts ON a fruit (or the weight) must not scroll the page; anywhere else it scrolls
  const hitRef = useRef(hitAt);
  hitRef.current = hitAt;
  useEffect(() => {
    const el = scaleA.current;
    if (!el) return undefined;
    const stop = (e) => { const t = e.touches && e.touches[0]; if (t && hitRef.current(t.clientX, t.clientY)) e.preventDefault(); };
    el.addEventListener('touchstart', stop, { passive: false });
    return () => el.removeEventListener('touchstart', stop);
  }, [card.key]);

  /* ── steps 2 and 3 ── */
  // keypad open: the message (and "הצגת התשובה") end above the keypad, the step's first box stays ≥ 70px from the top.
  // Instant (Keypad.jsx: no smooth scroll on iPhone). Keypad closed: a message below the screen comes into view.
  function lift(stepRef, boxRef) {
    setTimeout(() => {
      try {
        const c = stepRef.current;
        if (!c) return;
        const k = document.querySelector('.kp');
        if (!k || !kpOpen()) {
          const m = c.querySelector('.sbl-fb, .sbl-warn');
          if (m && m.getBoundingClientRect().bottom > innerHeight) m.scrollIntoView({ block: 'nearest', behavior: fine() ? 'smooth' : 'auto' });
          return;
        }
        const last = c.querySelector('.sbl-fb, .sbl-warn') || c.querySelector('.sbl-actions');
        if (!last) return;
        const overBy = last.getBoundingClientRect().bottom + 12 - k.getBoundingClientRect().top;
        const room = boxRef && boxRef.current ? boxRef.current.getBoundingClientRect().top - 70 : overBy;
        // too low: up (never the box above 70); the box above 70 and room under the message: back down to it
        const by = room < 0 && overBy < 0 ? Math.max(room, overBy) : Math.min(overBy, room);
        if (by > 0 || (room < 0 && by < 0)) window.scrollBy(0, by);
      } catch (e) {}
    }, 60);
  }
  // a step opens: if it starts below the screen, the page moves up to it, but never past `keep` (step 2 keeps
  // "why" and the level balance א in view, as Multipliers.jsx); a computer gets the cursor in its box
  function opened(stepRef, boxEl, keep) {
    setTimeout(() => {
      try {
        const el = stepRef.current;
        const k = keep && keep.current;
        if (k && k.getBoundingClientRect().top < 64) {         // "why" was born under the top bar: bring it down
          window.scrollBy({ top: k.getBoundingClientRect().top - 76, behavior: fine() ? 'smooth' : 'auto' });
        } else if (el && el.getBoundingClientRect().top > innerHeight - 140) {
          const by = Math.min(el.getBoundingClientRect().top, k ? k.getBoundingClientRect().top : Infinity) - 76;
          if (by > 0) window.scrollBy({ top: by, behavior: fine() ? 'smooth' : 'auto' });
        }
        const b = boxEl();
        if (fine() && b) b.focus({ preventScroll: true });
      } catch (e) {}
    }, 160);
  }
  useEffect(() => { if (step2Open) opened(step2, () => box2.current, whyRef); }, [step2Open, card.key]); // eslint-disable-line react-hooks/exhaustive-deps
  // step 2 opens below the screen on a phone (א and "why" stay in view): a floating button leads to it
  useEffect(() => {
    if (!step2Open || step3Open) { setFar(false); return undefined; }
    const see = () => { try { const el = step2.current; setFar(!!el && el.getBoundingClientRect().top > innerHeight - 90); } catch (e) {} };
    const t = setTimeout(see, 420);
    window.addEventListener('scroll', see, { passive: true });
    return () => { clearTimeout(t); window.removeEventListener('scroll', see); };
  }, [step2Open, step3Open, card.key]);
  function toStep2() {
    try {
      const el = step2.current;
      if (el) window.scrollBy({ top: el.getBoundingClientRect().top - 76, behavior: fine() ? 'smooth' : 'auto' });
    } catch (e) {}
  }
  useEffect(() => {
    if (step3Open) opened(step3, () => (prefilled(card) ? box3[card.O].current : box3[0].current));
  }, [step3Open, card.key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!over) return undefined;
    const t = setTimeout(() => { try { end.current && end.current.scrollIntoView({ block: 'nearest', behavior: fine() ? 'smooth' : 'auto' }); } catch (e) {} }, 60);
    return () => clearTimeout(t);
  }, [over]);

  const say = (setter) => (kind, text) => setter((old) => ({ kind, text, n: (old ? old.n : 0) + 1 }));
  const say2 = say(setMsg2), say3 = say(setMsg3);
  const focusBox = (el) => { if (el && (fine() || kpOpen()) && !el.readOnly) { try { el.focus({ preventScroll: true }); } catch (e) {} } };

  function verify2() {
    if (won2 || shown2) return;
    const r = check2(card, v2);
    if (r.empty) { if (msg2) setMsg2(null); return; }
    if (r.warn) { say2('warn', r.msg); focusBox(box2.current); lift(step2, box2); return; }
    if (r.ok) { setMsg2(null); setWon2(true); return; }
    setTries2((n) => n + 1);
    say2('err', r.msg);
    if (fine() && box2.current) setTimeout(() => { try { box2.current.focus({ preventScroll: true }); box2.current.select(); } catch (e) {} }, 0);
    lift(step2, box2);
  }
  function reveal2() {
    setV2(String(card.left)); setShown2(true); setMsg2(null);
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
  }
  const firstOpen = () => (lk3[0] ? box3[1] : box3[0]);
  function verify3() {
    if (over) return;
    const r = check3(card, v3);
    if (r.empty) { if (msg3) setMsg3(null); return; }
    if (r.warn) { say3('warn', r.msg); focusBox(box3[r.at].current); lift(step3, firstOpen()); return; }
    if (r.ok) {
      setMsg3(null); setLk3([true, true]); setWon3(true);
      if (won2 && !shown2) setCount((n) => n + 1);
      return;
    }
    setTries3((n) => n + 1);
    const lock = [lk3[0] || r.lock[0], lk3[1] || r.lock[1]];
    setLk3(lock);
    say3('err', r.msg);
    if (fine() || kpOpen()) {                               // the keypad stays on the box that is still open
      const j = lock[0] ? 1 : 0, el = box3[j].current;
      setTimeout(() => { try { el && el.focus({ preventScroll: true }); el && el.select(); } catch (e) {} }, 0);
    }
    lift(step3, lock[0] ? box3[1] : box3[0]);
  }
  function reveal3() {
    setV3(card.w.map(String)); setShown3(true); setMsg3(null);
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
  }
  function type3(j, v) {
    setV3((old) => old.map((x, i) => (i === j ? v : x)));
    if (msg3 && msg3.kind === 'warn') setMsg3(null);
  }

  function fresh() {
    const c = deck.current();
    setCard(c);
    allA.current = { card: c, list: items(c, c.cntA, 'a') };
    setOnPan(allA.current.list.map((f) => f.id)); setTray({}); setWOff(false); setWarn(null); setShake(null); setHide(null); setGhost(null);
    drag.current = null; fly.current = null;
    setV2(''); setMsg2(null); setTries2(0); setWon2(false); setShown2(false);
    setV3(fresh3(c)); setLk3(lock3(c)); setMsg3(null); setTries3(0); setWon3(false); setShown3(false);
    // the new card comes up to just under the top bar (never to the page top)
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (!p) return;
        const y = p.getBoundingClientRect().top + window.scrollY - 68;
        window.scrollTo({ top: Math.max(0, y), behavior: fine() ? 'smooth' : 'auto' });
      } catch (e) {}
    }, 80);
  }

  /* ── drawing ── */
  const label = (n, text, done) => (
    <div className="step-label sbl-label">
      <span className="sbl-sn">{done ? <Tick /> : null}שלב {n}:</span> {text}
    </div>
  );
  const panA = listA.filter((f) => onPan.includes(f.id));
  const posA = pile(panA.map((f) => P.f[f.kind].img), FX, BASE);
  const listB = items(card, card.cntB, 'b');
  const posB = pile(listB.map((f) => P.f[f.kind].img), FX, BASE);
  const dyA = lift90(tiltA);
  const faceA = !wOff ? String(card.WA) : step3Open ? String(card.left) : '?';
  const tagA = wOff && !step3Open ? <><M s={`${card.WA} - ${card.WB}`} /> גרם</> : 'גרם';
  const [leg1, leg2] = legend(card);

  const scale = (who) => {
    const isA = who === 'A';
    const dy = isA ? dyA : 0;
    const panStyle = (d) => ({ transform: `translateY(${(d / VH) * 100}%)` });
    return (
      <div className="sbl-scale" dir="ltr" ref={isA ? scaleA : null}>
        <Frame tilt={isA ? tiltA : 0} />
        <div className="sbl-load">
          {/* the fruit pan (left) */}
          <div className={`sbl-pan sbl-fp${isA && !wOff ? ' is-live' : ''}`} style={panStyle(-dy)}
            {...(isA ? { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: cancel } : {})}>
            {isA && !wOff && <span className="sbl-hit" aria-hidden="true" />}
            {isA
              ? panA.map((f, i) => {
                const img = P.f[f.kind].img;
                return (
                  <button
                    key={shake && shake.id === f.id ? `${f.id}-s${shake.n}` : f.id} type="button" ref={(el) => { fruitEls.current[f.id] = el; }}
                    className={`sbl-fruit${hide === f.id ? ' is-hidden' : ''}${shake && shake.id === f.id ? ' is-shake' : ''}`}
                    style={fruitStyle(img, posA[i])} disabled={wOff} tabIndex={wOff ? -1 : 0}
                    aria-label={`להוציא ${P.f[f.kind].one} ממאזניים א`}
                    onClick={(e) => { if (e.detail === 0) takeOut(f.kind, e.currentTarget.getBoundingClientRect()); }}
                  >
                    <img src={IMG(img)} width="192" height="192" alt="" draggable={false} />
                  </button>
                );
              })
              : listB.map((f, i) => {
                const img = P.f[f.kind].img;
                return (
                  <img key={f.id} className="sbl-fruit sbl-still" src={IMG(img)} width="192" height="192" alt="" draggable={false}
                    style={fruitStyle(img, posB[i])} onClick={() => { if (!wOff) setPulse((n) => n + 1); }} />
                );
              })}
          </div>
          {/* the weight pan (right) */}
          <div className="sbl-pan sbl-wp" style={panStyle(dy)}>
            {isA ? (
              <button type="button" ref={wtA} className={`sbl-wbtn${hide === 'W' ? ' is-hidden' : ''}${allOut && !wOff ? ' is-ready' : ''}`}
                style={at(WX, BASE)} disabled={wOff} tabIndex={wOff ? -1 : 0}
                aria-label={`להוציא ${card.WB} גרם מהמשקולת של מאזניים א`}
                onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}
                onClick={(e) => { if (e.detail === 0) weightOff(e.currentTarget.getBoundingClientRect()); }}>
                <Weight face={faceA} small={wOff} />
              </button>
            ) : (
              <span className="sbl-wbtn" style={at(WX, BASE)}><Weight face={String(card.WB)} /></span>
            )}
            <span className="sbl-tag" style={at(WX, 177)}>{isA ? tagA : 'גרם'}</span>
          </div>
        </div>
      </div>
    );
  };

  const step1Class = `step-card sbl-step sbl-s1${set1 ? ' sbl-set' : ''}`;
  const step2Class = `step-card sbl-step${won2 ? ' done' : shown2 ? ' sbl-shown' : ''}`;
  const step3Class = `step-card sbl-step${won3 ? ' done' : shown3 ? ' sbl-shown' : ''}`;
  const fL = P.f[card.L];

  return (
    <>
      <div className="card nw-card sbl-card" ref={top}>
        <div className="nw-top">
          <span className="card-t nw-tag">שני מאזניים</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask sbl-ask">שני המאזניים מאוזנים. כמה שוקל כל פרי?</p>
        <p className="sbl-key">
          <span className="sbl-kp"><img src={IMG(P.f[0].img)} width="192" height="192" alt="" draggable={false} /><span><Rich text={leg1} /></span></span>
          {' '}
          <span className="sbl-kp"><img src={IMG(P.f[1].img)} width="192" height="192" alt="" draggable={false} /><span><Rich text={leg2} /></span></span>
        </p>
      </div>

      <div className="sbl-steps" key={card.key}>
        <div className={step1Class}>
          {label(1, 'מוציאים', set1)}
          {!set1 && (
            <p className={`sbl-do${pulse ? ' is-pulse' : ''}`} key={`do${pulse}`} aria-live="polite">
              <Rich text={allOut ? weightLine(card) : doLine(card)} />
            </p>
          )}
          {set1 && <p className="sbl-why" ref={whyRef}><Rich text={WHY} /></p>}
          <div className="sbl-stage">
            <figure className="sbl-bal sbl-a" aria-label={ariaPan('מאזניים א', P, card.cntA, card.WA, true)}>
              <figcaption className="sbl-name">מאזניים א</figcaption>
              {scale('A')}
              <div className="sbl-eq"><M s={eqStr(card.cntA, card.WA)} /></div>
              {set1 && <div className="sbl-eq sbl-eq2"><M s={subLine(card)} /></div>}
              {step3Open && <div className="sbl-eq sbl-eq3"><M s={leftEq(card)} /></div>}
              <span className="sbl-sr" aria-live="polite">{tiltA ? 'מאזניים א נוטים' : 'מאזניים א מאוזנים'}</span>
            </figure>

            <div className="sbl-trayw">
              <div className={`sbl-tray${set1 ? ' is-set' : ''}`} ref={trayRef}>
                <div className="sbl-tray-t">המגש</div>
                <div className="sbl-tray-in" dir="ltr">
                  <div className="sbl-tray-f">
                    {slots.map((s) => {
                      const id = tray[s.key], f = P.f[s.kind];
                      return id ? (
                        <button key={s.key} type="button" className="sbl-slot is-full" ref={(el) => { slotEls.current[s.key] = el; }}
                          disabled={wOff} aria-label={`להחזיר ${f.one} למאזניים א`} onClick={() => putBack(s.key)}>
                          <img src={IMG(f.img)} width="192" height="192" alt="" draggable={false} style={{ '--z': LOOK[f.img][0] }} />
                        </button>
                      ) : (
                        <span key={s.key} className="sbl-slot" aria-hidden="true">
                          <img src={IMG(f.img)} width="192" height="192" alt="" draggable={false} style={{ '--z': LOOK[f.img][0] }} />
                        </span>
                      );
                    })}
                  </div>
                  <div className={`sbl-tray-w${wOff ? ' is-full' : ''}`} ref={wtTray} aria-hidden={!wOff}>
                    <Weight face={String(card.WB)} />
                  </div>
                </div>
              </div>
              <div className="sbl-live">
                {warn && <div key={warn.n} ref={warnRef} className="feedback-warn sbl-warn"><Rich text={warn.text} /></div>}
              </div>
            </div>

            <figure className="sbl-bal sbl-b" aria-label={ariaPan('מאזניים ב', P, card.cntB, card.WB, true)}>
              <figcaption className="sbl-name">מאזניים ב</figcaption>
              {scale('B')}
              <div className="sbl-eq"><M s={eqStr(card.cntB, card.WB)} /></div>
            </figure>
          </div>
        </div>

        {step2Open && (
          <div className={step2Class} ref={step2}>
            {label(2, 'כמה נשאר?', won2)}
            <p className="sbl-q"><Rich text={ask2(card)} /></p>
            <div className="sbl-scope" data-kp-scope="">
              <div className="sbl-row1" dir="ltr">
                <span className="nw-grp sbl-grp" dir="ltr">
                  <input {...BOX} ref={box2} value={v2} maxLength={4}
                    className={`nw-in sbl-in${won2 ? ' ok' : ''}`} readOnly={won2 || shown2}
                    onChange={(e) => { setV2(e.target.value); if (msg2 && msg2.kind === 'warn') setMsg2(null); }}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); verify2(); } }}
                    aria-label="כמה גרם נשארו" data-kp-mode="num" />
                  <span className="sbl-unit">גרם</span>
                </span>
              </div>
              {!won2 && !shown2 && (
                <div className="sbl-actions">
                  <button type="button" className="btn bp sbl-check" data-kp-ok="" onClick={verify2}>בדיקה</button>
                  {tries2 >= 3 && <button type="button" className="btn sbl-show" onClick={reveal2}>הצגת התשובה</button>}
                </div>
              )}
            </div>
            {msg2 && !won2 && !shown2 && (
              <div key={msg2.n} className={msg2.kind === 'err' ? 'fb err sbl-fb' : 'feedback-warn sbl-warn'}><Rich text={msg2.text} /></div>
            )}
          </div>
        )}

        {step3Open && (
          <div className={step3Class} ref={step3}>
            {label(3, 'כמה שוקל כל פרי?', won3)}
            {prefilled(card) && <p className="sbl-q"><Rich text={`את המשקל של ${cnt(fL, 1)} מצאנו בשלב 2. נשאר למצוא את המשקל של ${cnt(P.f[card.O], 1)}.`} /></p>}
            <div className="sbl-scope" data-kp-scope="">
              <div className="sbl-rows">
                {[0, 1].map((j) => {
                  const f = P.f[j], locked = lk3[j] || over;
                  return (
                    <div className="sbl-r" key={j}>
                      <span className="sbl-rl"><img src={IMG(f.img)} width="192" height="192" alt="" draggable={false} />{cnt(f, 1)}</span>
                      <span className="nw-grp sbl-grp" dir="ltr">
                        <M s={`${VARS[j]} =`} />
                        <input {...BOX} ref={box3[j]} value={v3[j]} maxLength={4}
                          className={`nw-in sbl-in${lk3[j] || won3 ? ' ok' : ''}`} readOnly={locked}
                          onChange={(e) => type3(j, e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); verify3(); } }}
                          aria-label={`המשקל של ${cnt(f, 1)}`} data-kp-mode="num" />
                        <span className="sbl-unit">גרם</span>
                      </span>
                    </div>
                  );
                })}
              </div>
              {!over && (
                <div className="sbl-actions">
                  <button type="button" className="btn bp sbl-check" data-kp-ok="" onClick={verify3}>בדיקה</button>
                  {tries3 >= 3 && <button type="button" className="btn sbl-show" onClick={reveal3}>הצגת התשובה</button>}
                </div>
              )}
            </div>
            {msg3 && !over && (
              <div key={msg3.n} className={msg3.kind === 'err' ? 'fb err sbl-fb' : 'feedback-warn sbl-warn'}><Rich text={msg3.text} /></div>
            )}
          </div>
        )}
      </div>

      {/* The banner holds only its line; the rest sits in its own block right under it (mp-runtime skips a new
          block with more than 40 elements, so a banner born with the steps inside would never send "win"). */}
      {solved && (
        <div className="banner nw-banner sbl-banner" ref={end}>
          <div className="sbl-win"><Rich text={`כל הכבוד! ${answer(card)}`} /></div>
        </div>
      )}
      {over && (
        <div className={`card ${solved ? 'sbl-after' : 'sbl-end'}`} ref={solved ? null : end}>
          {!solved && won3 && <div className="sbl-end-t">פתרתם נכון. את התשובה של שלב 2 ראיתם בעזרה, ולכן התרגיל לא נספר.</div>}
          <p className="sbl-link"><Rich text={link(card)} /></p>
          {/* the steps end with the answer, so after "הצגת התשובה" it is not written twice (as sy-1-1-c) */}
          <Steps list={steps(card)} />
          <div className="center sbl-go"><button type="button" className="btn bp" onClick={fresh}>תרגיל חדש</button></div>
        </div>
      )}
      {!over && (
        <div className="center nw-skip sbl-skip">
          <button type="button" className="btn nw-other" onClick={fresh}>תרגיל אחר</button>
        </div>
      )}

      {/* phones: step 2 opens below the screen; a floating button (no layout shift) leads to it until it is in view */}
      {set1 && far && typeof document !== 'undefined' && createPortal(
        <button type="button" className="sbl-next" onClick={toStep2}>
          ממשיכים לשלב 2
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
        </button>,
        document.getElementById('root') || document.body,
      )}
      {ghost && typeof document !== 'undefined' && createPortal(
        <div className="sbl-ghost" ref={ghostEl} aria-hidden="true" style={{ left: ghost.x, top: ghost.y, width: ghost.w, height: ghost.h }}>
          {ghost.src ? <img src={ghost.src} width="192" height="192" alt="" draggable={false} /> : <Weight face={ghost.face} />}
        </div>,
        document.getElementById('root') || document.body,
      )}
    </>
  );
}
