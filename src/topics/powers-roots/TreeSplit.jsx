'use client';
/* "עץ מתפצל" (qtypes pr-1-1-e): a chip of tab "תרגול נוסף" in chapter "1. הבנת חזקות"
   (src/components/MoreTab.jsx via ./more.jsx Ch1More;
   link ?ch=1. הבנת חזקות&sub=תרגול נוסף&type=pr-1-1-e).
   A tree where every branch splits into the same number of branches. Two sliders (a range + − / + buttons, 44px):
   "לכמה ענפים מתפצל כל ענף?" (the base, 2–32) and "כמה פעמים מתפצלים?" (the exponent, 1–10); the tree is drawn again
   at once, with the live line "4³ = 64 עלים". The goal: the target number of leaves in three different ways.
   "בדיקה" checks the tree on screen: a new right way fills the next slot (no message), the third one ends the card.
   ONE step-card (its fixed .step-label names the stats rows) with ONE message slot inside it. The step-card turns
   "done" (an "ok" row), the banner follows 120ms later ("win"). "הצגת התשובה" fills the slots and sends nothing.
   Double taps: "בדיקה" twice within 400ms after a wrong try with the same sliders = ONE try (a window capture
   listener: mp-runtime listens on the document in the capture phase); "הצגת התשובה" and "תרגיל חדש" ignore taps
   for 400ms after they appear. Held Enter on a slider = one check. Nothing is typed, so no keypad.
   Logic: ./tree-split.js. Styles: src/styles/qt-pr-1-1-e.css (classes pbt-*). */
import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import '@/styles/qt-pr-1-1-e.css';
import { M } from '../new/rich';
import {
  BMIN, BMAX, KMIN, KMAX, makeDeck, check, leaves, liveLine, lesson, drawnLevels, pow, countLine, TEXT,
} from './tree-split';

const AGAIN_MS = 400;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const nb = (s) => String(s).replace(/ /g, ' ');
const keep = (e) => e.preventDefault(); // a tap on − / + never moves the focus

/* Hebrew with [[math]]: each math piece stays on one line with the "ל-" / "מ-" before it and the punctuation after it */
function Glued({ text }) {
  const seg = String(text).split(/(\[\[.*?\]\])/);
  const out = [];
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s.startsWith('[[')) { out.push(s); continue; }
    const after = /^[,.:;?]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    out.push(<span className="pbt-glue" key={i}><M s={nb(s.slice(2, -2))} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

/* no keypad here: bring el fully on screen, keeping `keep` at least 70px from the top */
function bringUp(el, keepEl) {
  if (!el || !el.isConnected) return;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
  if (keepEl && keepEl.isConnected) over = Math.min(over, keepEl.getBoundingClientRect().top - 70);
  if (over > 0) window.scrollBy({ top: over, behavior: fine() ? 'smooth' : 'instant' });
}

/* the tree, growing up from its trunk. Level i has a^i nodes, evenly spread (a parent sits over the middle of its
   children). Levels with more than 1024 nodes are not drawn (a fading top and a caption say so). */
const W = 320, H = 210, X0 = 10, SPAN = 300, ROOT = 204, TRUNK = 176;
function Tree({ a, k }) {
  const fid = useId().replace(/:/g, '');
  const pic = useMemo(() => {
    const L = drawnLevels(a, k);
    const more = L < k;
    const h = Math.min(58, (TRUNK - 14) / (L + (more ? 0.7 : 0)));
    const y = (i) => TRUNK - i * h;
    const xs = (i, j) => X0 + ((j + 0.5) * SPAN) / leaves(a, i);
    const levels = [];
    for (let i = 1; i <= L; i++) {
      const c = leaves(a, i), y0 = y(i - 1), y1 = y(i), ym = (y0 + y1) / 2;
      let d = '';
      for (let j = 0; j < c; j++) {
        const p = Math.floor(j / a), xp = i === 1 ? W / 2 : xs(i - 1, p), xc = xs(i, j);
        d += `M${xp.toFixed(1)} ${y0.toFixed(1)}C${xp.toFixed(1)} ${ym.toFixed(1)} ${xc.toFixed(1)} ${ym.toFixed(1)} ${xc.toFixed(1)} ${y1.toFixed(1)}`;
      }
      const w = Math.max(0.35, Math.min(6 * (1 - (i - 1) / (L + 1)), (SPAN / c) * 0.55));
      levels.push({ d, w });
    }
    const top = leaves(a, L);
    const dots = !more && top <= 128 ? Array.from({ length: top }, (_, j) => xs(L, j)) : null;
    return { L, more, levels, yTop: y(L), dots, r: Math.min(7, (SPAN / top) * 0.42), top };
  }, [a, k]);
  return (
    <svg className="pbt-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${fid}f`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="currentColor" stopOpacity=".45" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className="pbt-ground" d={`M${W / 2 - 46} ${ROOT}H${W / 2 + 46}`} />
      <path className="pbt-br" d={`M${W / 2} ${ROOT}V${TRUNK}`} strokeWidth="9" />
      {pic.levels.map((l, i) => <path key={i} className="pbt-br" d={l.d} strokeWidth={l.w.toFixed(2)} />)}
      {pic.more && <rect className="pbt-fade" x={X0} y={pic.yTop - 30} width={SPAN} height="30" fill={`url(#${fid}f)`} />}
      {pic.dots && pic.dots.map((x, j) => <circle key={j} className="pbt-leaf" cx={x.toFixed(1)} cy={pic.yTop.toFixed(1)} r={pic.r.toFixed(2)} />)}
      {!pic.more && !pic.dots && <rect className="pbt-canopy" x={X0} y={pic.yTop - 5} width={SPAN} height="9" rx="4.5" />}
    </svg>
  );
}

const MINUS = 'M6 12h12', PLUS = 'M12 6v12M6 12h12';
function Slider({ q, tag, v, min, max, set, off }) {
  const id = useId();
  const btn = (d, aria, path) => (
    <button type="button" className="pbt-sb" aria-label={aria} disabled={off || (d < 0 ? v <= min : v >= max)}
      onMouseDown={keep} onClick={() => set(Math.min(max, Math.max(min, v + d)))}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d={path} /></svg>
    </button>
  );
  return (
    <div className={`pbt-sl${off ? ' is-off' : ''}`}>
      <div className="pbt-sl-top">
        <label className="pbt-sl-q" htmlFor={id}>{q}</label>
        <span className="pbt-sl-tag">{tag}</span>
        <span className="pbt-sl-v" key={v}>{v}</span>
      </div>
      <div className="pbt-sl-row" dir="ltr">
        {btn(-1, `פחות (${q})`, MINUS)}
        <input id={id} type="range" className="pbt-range" min={min} max={max} step="1" value={v} disabled={off}
          style={{ '--fill': `${((v - min) / (max - min)) * 100}%` }}
          onChange={(e) => set(Number(e.target.value))} />
        {btn(1, `יותר (${q})`, PLUS)}
      </div>
    </div>
  );
}

let ideaShown = false;

export default function TreeSplit() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [a, setA] = useState(BMIN);
  const [k, setK] = useState(KMIN);
  const [found, setFound] = useState([]);
  const [msg, setMsg] = useState(null);         // the ONE message { kind: 'err' | 'warn', text, seq }
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState('open'); // 'open' | 'done' | 'shown'
  const [win, setWin] = useState(false);
  const [count, setCount] = useState(0);
  const [pop, setPop] = useState(-1);           // the slot that just filled
  const seq = useRef(0);
  const again = useRef(null);                   // { at, v } of the last counted wrong try
  const showAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const live = useRef('');
  const winT = useRef(null);
  const wrap = useRef(null);
  const top = useRef(null);
  const treeRef = useRef(null);
  const msgRef = useRef(null);
  const slotsRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  live.current = `${a}^${k}`;

  useEffect(() => { ideaShown = true; }, []);
  useEffect(() => () => clearTimeout(winT.current), []);

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.pbt-check, .pbt-show, .pbt-next');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('pbt-check')) {
        const g = again.current;
        block = !!g && n - g.at < AGAIN_MS && g.v === live.current;
      } else if (t.classList.contains('pbt-show')) block = n - showAt.current < AGAIN_MS;
      else block = n - endAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, treeRef.current), 60);
    return () => clearTimeout(t);
  }, [msg]);

  // the end: the slots (the solved line) never under the top bar; then the closing card on screen
  useEffect(() => {
    if (status === 'open') return undefined;
    const t = setTimeout(() => {
      try {
        const line = slotsRef.current;
        if (line && line.isConnected) {
          const tb = document.querySelector('.mp-topbar');
          const limit = (tb ? tb.getBoundingClientRect().height : 0) + 12;
          const yy = line.getBoundingClientRect().top;
          if (yy < limit) window.scrollBy(0, yy - limit);
        }
        bringUp(end.current, line);
        if (fine() && next.current) next.current.focus({ preventScroll: true });
      } catch (e) {}
    }, 260);
    return () => clearTimeout(t);
  }, [status]);

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }
  function move(setter, v) {
    if (status !== 'open') return;
    setter(v);
    if (msg) setMsg(null); // the message spoke about the tree that was on screen
  }

  function verify() {
    if (status !== 'open') return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === live.current) return;
    const r = check(it, a, k, found);
    if (r.warn) { say('warn', r.warn); return; }
    if (r.ok) {
      setMsg(null);
      setPop(found.length);
      setFound((f) => [...f, [a, k]]);
      if (r.done) {
        endAt.current = now();
        setStatus('done');
        clearTimeout(winT.current);
        winT.current = setTimeout(() => { setWin(true); setCount((n) => n + 1); }, 120);
      }
      return;
    }
    again.current = { at: now(), v: live.current };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    say('err', r.err);
  }
  function show() {
    if (status !== 'open' || now() - showAt.current < AGAIN_MS) return;
    setMsg(null);
    endAt.current = now();
    setStatus('shown');
  }
  function fresh() {
    if (status !== 'open' && now() - endAt.current < AGAIN_MS) return;
    clearTimeout(winT.current);
    setIt(deck.current());
    setRound((n) => n + 1);
    setA(BMIN); setK(KMIN); setFound([]); setMsg(null); setTries(0); setStatus('open'); setWin(false); setPop(-1);
    again.current = null; showAt.current = -1e9;
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine()) { const r = top.current && top.current.querySelector('.pbt-range'); if (r) r.focus({ preventScroll: true }); }
      } catch (e) {}
    }, 80);
  }

  const open = status === 'open';
  const slots = status === 'shown' ? it.ways : found;
  const L = drawnLevels(a, k);
  const state = status === 'open' ? 'open' : status === 'shown' ? 'shown' : win ? 'done' : 'wait';

  return (
    <div className="pbt" ref={wrap}>
      <div className="card pbt-card" ref={top}>
        <div className="pbt-top">
          <span className="card-t pbt-tag">{TEXT.title}</span>
          {count > 0 && <span className="pbt-count">{countLine(count)}</span>}
        </div>
        <p className="pbt-intro">{TEXT.intro}</p>
        <div className="pbt-body" key={round}>
          <p className="pbt-goal">{TEXT.goal(it.t)}</p>
          <div className={`step-card pbt-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' pbt-was-shown' : ''}`}>
            <div className="step-label pbt-label">{TEXT.label}</div>
            <div className="pbt-fig" ref={treeRef}>
              <Tree a={a} k={k} />
              <p className="pbt-live" aria-live="polite"><Glued text={liveLine(a, k)} /></p>
              {L < k && <p className="pbt-part">{TEXT.partial(L, k)}</p>}
            </div>
            <div className="pbt-sls" onKeyDown={(e) => { if (e.key === 'Enter' && e.target.matches('.pbt-range')) { e.preventDefault(); if (!e.repeat) verify(); } }}>
              <Slider q={TEXT.base} tag={TEXT.baseTag} v={a} min={BMIN} max={BMAX} set={(v) => move(setA, v)} off={!open} />
              <Slider q={TEXT.exp} tag={TEXT.expTag} v={k} min={KMIN} max={KMAX} set={(v) => move(setK, v)} off={!open} />
            </div>
            <div className={`pbt-slots${status === 'shown' ? ' is-shown' : ''}`} ref={slotsRef}>
              {status === 'shown' && <span className="pbt-slots-t">{TEXT.shown}</span>}
              {[0, 1, 2].map((i) => (
                <span key={i} className={`pbt-slot${slots[i] ? ' is-on' : ''}${pop === i && status !== 'shown' ? ' is-pop' : ''}`}>
                  <span className="pbt-slot-n">{TEXT.slot(i)}</span>
                  {slots[i] ? <M s={pow(slots[i][0], slots[i][1])} /> : <span className="pbt-slot-e" aria-hidden="true">?</span>}
                </span>
              ))}
            </div>
            {open && (
              <div className={`pbt-go${tries >= 3 ? ' has-show' : ''}`}>
                <button type="button" className="btn bp pbt-check" onClick={verify}>{TEXT.check}</button>
                {tries >= 3 && <button type="button" className="btn pbt-show" onClick={show}>{TEXT.show}</button>}
              </div>
            )}
            {open && msg && (
              <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err pbt-fb' : 'feedback-warn pbt-warn'}>
                <Glued text={msg.text} />
              </div>
            )}
          </div>
        </div>
      </div>

      {state === 'done' && (
        <div className="banner pbt-banner" ref={end}>
          <p className="pbt-lesson">{TEXT.win} <Glued text={lesson(it)} /></p>
          <button type="button" className="btn bp pbt-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="card pbt-end" ref={end}>
          <p className="pbt-lesson"><Glued text={lesson(it)} /></p>
          <div className="center"><button type="button" className="btn bp pbt-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {state === 'open' && (
        <div className="center pbt-skip">
          <button type="button" className="btn pbt-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
