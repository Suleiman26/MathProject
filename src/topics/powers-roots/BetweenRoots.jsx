'use client';
/* "בין אילו מספרים?" (qtypes pr-4-1-b): a chip of tab "תרגול נוסף" in chapter "4. שורשים", group
   "א. שורשים מדויקים" (src/components/MoreTab.jsx via ./more.jsx Ch4More;
   link ?ch=4. שורשים&sub=תרגול נוסף&type=pr-4-1-b).
   Step 1 ("בין אילו שני מספרים שלמים?"): LTR row [ ] < √50 < [ ] (the shared <Root>, bar over 50), two number
   boxes (site keypad: data-kp-scope / data-kp-mode / data-kp-ok). Right → the step-card turns "done" (an ok row)
   and shows 49 < 50 < 64 → 7 < √50 < 8; a wrong try → a NEW "fb err" (key per try); 3 wrong → "הצגת התשובה"
   (not counted). Step 2 ("למי הוא קרוב יותר?"): a number line a … a+1 with the squares under it and two
   choice-btn in the line's order; one tap answers (correct / wrong + a NEW fb err, the right one outlined
   pbn-reveal); then √N's dot appears on the line with the two distances. Step 1 found + step 2 right → step 2
   turns "done" and the banner comes in the same render (one "win"); otherwise an end card (not counted).
   Double taps: "בדיקה" twice with the same values after a wrong try = ONE try; "הצגת התשובה" / "תרגיל חדש" /
   "תרגיל אחר" ignore taps for 400ms after they appear (window capture listener: mp-runtime listens on the
   document in the capture phase). Held Enter = one check.
   Logic: ./between-roots.js. Styles: src/styles/qt-pr-4-1-b.css (classes pbn-*). */
import React, { useEffect, useId, useRef, useState } from 'react';
import '@/styles/qt-pr-4-1-b.css';
import { M } from '../new/rich';
import { Root } from '@/components/Root';
import { makeDeck, check1, solved1, wrong2, after2, dotAt, lesson, closerLabel, countLine, TEXT } from './between-roots';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false, maxLength: 3, 'data-kp-mode': 'num' };
const AGAIN_MS = 400;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => typeof document !== 'undefined' && document.documentElement.classList.contains('kp-open');
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const focusQuiet = (el, select) => { if (!el || !el.isConnected) return; try { el.focus({ preventScroll: true }); if (select) el.select(); } catch (e) {} };

function topLimit() {
  try {
    if (kpOpen() && window.matchMedia('(max-height: 700px)').matches) return 8;
    const tb = document.querySelector('.mp-topbar');
    return (tb ? Math.max(0, tb.getBoundingClientRect().bottom) : 0) + 12;
  } catch (e) { return 70; }
}
/* keypad open: the lowest of `els` that fits sits above the keypad, `keep` (the exercise row) stays in view */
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

/* Hebrew with [[math]]: a math piece stays on one line with the prefix before it ("ש-", "ל-", "מ-"…) and the
   punctuation after it */
function Glued({ text }) {
  const seg = String(text).split(/(\[\[.*?\]\])/);
  const out = [];
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s.startsWith('[[')) { out.push(s); continue; }
    const before = /(?:^|\s)((?:וב-|ב-|כ-|מ-|ש-|ו-|ל-)?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;?)]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    out.push(<span className="pbn-glue" key={i}>{pre}<M s={s.slice(2, -2)} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

/* the idea's own √50 opens only the FIRST visit of this chip in a page session */
let ideaShown = false;

export default function BetweenRoots() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [it, setIt] = useState(() => deck.current());
  const [lo, setLo] = useState('');
  const [hi, setHi] = useState('');
  const [bad, setBad] = useState(false);
  const [msg, setMsg] = useState(null);        // { kind: 'err' | 'warn', text, seq }
  const [tries, setTries] = useState(0);       // counted wrong tries
  const [s1, setS1] = useState('open');        // 'open' | 'done' | 'shown'
  const [pick, setPick] = useState(null);      // step 2: 'lo' | 'hi'
  const [count, setCount] = useState(0);
  const sid = useId();
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const freshAt = useRef(-1e9);
  const live = useRef({ lo: '', hi: '' });
  const wrap = useRef(null);
  const top = useRef(null);
  const rowRef = useRef(null);
  const loRef = useRef(null);
  const hiRef = useRef(null);
  const goRef = useRef(null);
  const msgRef = useRef(null);
  const step2 = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  live.current = { lo, hi };

  useEffect(() => { ideaShown = true; }, []);

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.pbn-check, .pbn-show, .pbn-next, .pbn-other');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('pbn-check')) {
        const g = again.current;
        block = !!g && n - g.at < AGAIN_MS && g.lo === live.current.lo && g.hi === live.current.hi;
      } else if (t.classList.contains('pbn-show')) block = n - showAt.current < AGAIN_MS;
      else if (t.classList.contains('pbn-next')) block = n - endAt.current < AGAIN_MS;
      else block = n - freshAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => {
      if (kpOpen()) keepAboveKeypad([msgRef.current, goRef.current], rowRef.current);
      else bringUp(msgRef.current, rowRef.current);
    }, 160);
    return () => clearTimeout(t);
  }, [msg]);
  // step 1 closed: step 2 comes into view (after the keypad closed)
  useEffect(() => {
    if (s1 === 'open') return undefined;
    const t = setTimeout(() => bringUp(step2.current, top.current), 260);
    return () => clearTimeout(t);
  }, [s1]);
  useEffect(() => {
    if (!pick) return undefined;
    endAt.current = now();
    const t = setTimeout(() => {
      bringUp(end.current, step2.current);
      if (fine()) focusQuiet(next.current);
    }, 60);
    return () => clearTimeout(t);
  }, [pick]);

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }

  function verify() {
    if (s1 !== 'open') return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.lo === lo && g.hi === hi) return;
    const r = check1(it, lo, hi, tries);
    if (r.empty) { if (msg) setMsg(null); return; }
    if (r.note) {
      say('warn', r.note);
      if (fine()) focusQuiet(!String(lo).trim() ? loRef.current : hiRef.current, true);
      return;
    }
    if (r.ok) { setMsg(null); setBad(false); setS1('done'); return; }
    again.current = { at: now(), lo, hi };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    setBad(true);
    say('err', r.msg);
    if (fine()) focusQuiet(loRef.current, true);
  }
  function edit(which, v) {
    (which === 'lo' ? setLo : setHi)(v);
    setBad(false);
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function enter(which, e) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (e.repeat) return;
    if (which === 'lo' && !String(hi).trim()) { focusQuiet(hiRef.current); return; }
    verify();
  }
  function show() {
    if (s1 !== 'open' || now() - showAt.current < AGAIN_MS) return;
    setMsg(null); setBad(false); setS1('shown');
  }
  function choose(side) {
    if (s1 === 'open' || pick) return;
    setPick(side);
    if (side === it.near && s1 === 'done') setCount((c) => c + 1);
  }
  function fresh() {
    if (pick && now() - endAt.current < AGAIN_MS) return;
    setIt(deck.current());
    setLo(''); setHi(''); setBad(false); setMsg(null); setTries(0); setS1('open'); setPick(null);
    again.current = null; showAt.current = -1e9;
    freshAt.current = now();
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine()) focusQuiet(loRef.current);
      } catch (e) {}
    }, 80);
  }

  const over = !!pick;
  const perfect = over && s1 === 'done' && pick === it.near;
  const optCls = (side) => {
    if (!pick) return '';
    if (side === pick) return side === it.near ? ' correct' : ' wrong';
    return side === it.near ? ' pbn-reveal' : ' pbn-off';
  };
  const [l1, l2] = solved1(it);
  const x = Math.min(0.97, Math.max(0.03, dotAt(it)));

  return (
    <div className="pbn" ref={wrap} onKeyDown={(e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }}>
      <div className="card pbn-card" ref={top} key={it.key}>
        <div className="pbn-top">
          <span className="card-t pbn-tag">{TEXT.title}</span>
          {count > 0 && <span className="pbn-count">{countLine(count)}</span>}
        </div>
        <p className="pbn-intro">{TEXT.intro}</p>

        <div className={`step-card pbn-step${s1 === 'done' ? ' done' : ''}${s1 === 'shown' ? ' pbn-was-shown' : ''}`}>
          <div className="step-label pbn-label">{TEXT.label1}</div>
          {s1 === 'open' ? (
            <div className="pbn-ask" data-kp-scope="">
              <div className="pbn-row" dir="ltr" ref={rowRef}>
                <input {...BOX} ref={loRef} value={lo} className={`pbn-in${bad ? ' bad' : ''}`} onChange={(e) => edit('lo', e.target.value)}
                  onKeyDown={(e) => enter('lo', e)} aria-label={TEXT.loAria} aria-describedby={`${sid}-q`} />
                <span className="pbn-lt" aria-hidden="true">&lt;</span>
                <span className="pbn-root" aria-hidden="true"><Root>{it.n}</Root></span>
                <span className="pbn-lt" aria-hidden="true">&lt;</span>
                <input {...BOX} ref={hiRef} value={hi} className={`pbn-in${bad ? ' bad' : ''}`} onChange={(e) => edit('hi', e.target.value)}
                  onKeyDown={(e) => enter('hi', e)} aria-label={TEXT.hiAria} aria-describedby={`${sid}-q`} />
              </div>
              <span className="pbn-sr" id={`${sid}-q`}>{`שורש של ${it.n}`}</span>
              <div className={`pbn-go${tries >= 3 ? ' has-show' : ''}`} ref={goRef}>
                <button type="button" className="btn bp pbn-check" data-kp-ok="" onClick={verify}>{TEXT.check}</button>
                {tries >= 3 && <button type="button" className="btn pbn-show" onClick={show}>{TEXT.show}</button>}
              </div>
              {msg && (
                <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err pbn-fb' : 'feedback-warn pbn-warn'}>
                  <Glued text={msg.text} />
                </div>
              )}
            </div>
          ) : (
            <div className={`pbn-solved${s1 === 'done' ? ' is-ok' : ''}`}>
              <M s={l1} className="pbn-sq" />
              <M s={l2} className="pbn-main" />
            </div>
          )}
        </div>

        {s1 !== 'open' && (
          <div className={`step-card pbn-step2${perfect ? ' done' : ''}`} ref={step2}>
            <div className="step-label pbn-label">{TEXT.label2}</div>
            <div className="pbn-line" dir="ltr" aria-hidden="true">
              <div className="pbn-track" />
              <div className="pbn-mid" />
              <div className="pbn-tick" style={{ left: '0%' }}><b>{it.a}</b><small>{it.lo2}</small></div>
              <div className="pbn-tick" style={{ left: '100%' }}><b>{it.a + 1}</b><small>{it.hi2}</small></div>
              {pick && (
                <div className="pbn-dot" style={{ left: `${(x * 100).toFixed(1)}%` }}>
                  <span className="pbn-dotlab"><Root>{it.n}</Root></span>
                </div>
              )}
            </div>
            <div className="pbn-opts" dir="ltr" role="group" aria-label={TEXT.label2}>
              {['lo', 'hi'].map((side) => (
                <button key={side} type="button" dir="rtl" className={`choice-btn pbn-opt${optCls(side)}`} disabled={!!pick}
                  onClick={() => choose(side)}>{closerLabel(side === 'lo' ? it.a : it.a + 1)}</button>
              ))}
            </div>
            {pick && pick !== it.near && <div key="w" className="fb err pbn-fb"><Glued text={wrong2(it)} /></div>}
            {pick && <p className={`pbn-after${pick === it.near ? ' is-ok' : ''}`}><Glued text={after2(it)} /></p>}
          </div>
        )}
      </div>

      {over && perfect && (
        <div className="banner pbn-banner" ref={end}>
          <p className="pbn-lesson">{TEXT.win} <Glued text={lesson(it)} /></p>
          <button type="button" className="btn bp pbn-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {over && !perfect && (
        <div className="card pbn-end" ref={end}>
          <p className="pbn-lesson"><Glued text={lesson(it)} /></p>
          <div className="center"><button type="button" className="btn bp pbn-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {!over && (
        <div className="center pbn-skip">
          <button type="button" className="btn pbn-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
