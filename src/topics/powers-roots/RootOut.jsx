'use client';
/* "מה יצא מהשורש?" (qtypes pr-4-2-b): a chip of tab "תרגול נוסף" in chapter "4. שורשים", group
   "ב. פישוט שורשים" (src/components/MoreTab.jsx via ./more.jsx Ch4More;
   link ?ch=4. שורשים&sub=תרגול נוסף&type=pr-4-2-b).
   A student's written simplification on a notebook strip (every root the shared <Root>, the chain wraps only
   before an "="), with ONE mistake. Step 1 ("מה הטעות בפתרון?"): three fixed choice-btn (same order on every
   card). Right → correct + the why line; wrong → wrong + a NEW "fb err" (key per tap); after 2 wrong the right
   one is outlined (pwo-reveal, never "correct": not counted). Step 2 ("כתבו את הפישוט הנכון"): LTR √50 = [ ]√[ ]
   (the second box under the root bar), site keypad (data-kp-scope / data-kp-mode / data-kp-ok). Right → the
   step-card turns "done"; 3 wrong → "הצגת התשובה". Both found → the banner comes in the same render as step 2's
   "done" (one "win"); otherwise an end card (not counted).
   Double taps: "בדיקה" twice with the same values after a wrong try = ONE try; "הצגת התשובה" / "תרגיל חדש" /
   "תרגיל אחר" ignore taps for 400ms after they appear (window capture listener). Held Enter = one check.
   Logic: ./root-out.js. Styles: src/styles/qt-pr-4-2-b.css (classes pwo-*). */
import React, { useEffect, useId, useRef, useState } from 'react';
import '@/styles/qt-pr-4-2-b.css';
import { M } from '../new/rich';
import { Root } from '@/components/Root';
import { makeDeck, OPTIONS, optWrong, why, check2, answerLine, lesson, countLine, TEXT } from './root-out';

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
    out.push(<span className="pwo-glue" key={i}>{pre}<M s={s.slice(2, -2)} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

/* a chain "a = b = c": one piece per "=", so it wraps only before an "=" (and stays left to right) */
function Chain({ parts, className = '' }) {
  return (
    <span className={`pwo-chain ${className}`} dir="ltr">
      {parts.map((p, i) => <M key={i} s={(i ? `= ${p}` : p).replace(/ /g, ' ')} />)}
    </span>
  );
}

let ideaShown = false;

export default function RootOut() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [it, setIt] = useState(() => deck.current());
  const [wrongs, setWrongs] = useState([]);     // step 1: options tapped wrong
  const [s1, setS1] = useState('open');         // 'open' | 'done' | 'shown'
  const [c, setC] = useState('');
  const [r, setR] = useState('');
  const [bad, setBad] = useState(false);
  const [msg, setMsg] = useState(null);         // step 2 message { kind, text, seq }
  const [tries, setTries] = useState(0);
  const [s2, setS2] = useState('open');         // 'open' | 'done' | 'shown'
  const [count, setCount] = useState(0);
  const sid = useId();
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const freshAt = useRef(-1e9);
  const live = useRef({ c: '', r: '' });
  const wrap = useRef(null);
  const top = useRef(null);
  const hint = useRef(null);
  const opts = useRef(null);
  const step2 = useRef(null);
  const rowRef = useRef(null);
  const cRef = useRef(null);
  const rRef = useRef(null);
  const goRef = useRef(null);
  const msgRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  live.current = { c, r };

  useEffect(() => { ideaShown = true; }, []);

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.pwo-check, .pwo-show, .pwo-next, .pwo-other');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('pwo-check')) {
        const g = again.current;
        block = !!g && n - g.at < AGAIN_MS && g.c === live.current.c && g.r === live.current.r;
      } else if (t.classList.contains('pwo-show')) block = n - showAt.current < AGAIN_MS;
      else if (t.classList.contains('pwo-next')) block = n - endAt.current < AGAIN_MS;
      else block = n - freshAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  useEffect(() => {
    if (!wrongs.length || s1 !== 'open') return undefined;
    const t = setTimeout(() => bringUp(hint.current, opts.current), 60);
    return () => clearTimeout(t);
  }, [wrongs.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (s1 === 'open') return undefined;
    const t = setTimeout(() => {
      bringUp(step2.current, top.current);
      if (fine()) focusQuiet(cRef.current);
    }, 120);
    return () => clearTimeout(t);
  }, [s1]);
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => {
      if (kpOpen()) keepAboveKeypad([msgRef.current, goRef.current], rowRef.current);
      else bringUp(msgRef.current, rowRef.current);
    }, 160);
    return () => clearTimeout(t);
  }, [msg]);
  useEffect(() => {
    if (s2 === 'open') return undefined;
    endAt.current = now();
    const t = setTimeout(() => {
      bringUp(end.current, step2.current);
      if (fine()) focusQuiet(next.current);
    }, 260);
    return () => clearTimeout(t);
  }, [s2]);

  function pick(id) {
    if (s1 !== 'open' || wrongs.includes(id)) return;
    if (id === it.kind) { setS1('done'); return; }
    const w = [...wrongs, id];
    setWrongs(w);
    if (w.length >= 2) setS1('shown');
  }
  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }
  function verify() {
    if (s2 !== 'open') return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.c === c && g.r === r) return;
    const res = check2(it, c, r, tries);
    if (res.empty) { if (msg) setMsg(null); return; }
    if (res.note) {
      say('warn', res.note);
      if (fine()) focusQuiet(!String(c).trim() ? cRef.current : rRef.current, true);
      return;
    }
    if (res.ok) {
      setMsg(null); setBad(false); setS2('done');
      if (s1 === 'done') setCount((n) => n + 1);
      return;
    }
    again.current = { at: now(), c, r };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    setBad(true);
    say('err', res.msg);
    if (fine()) focusQuiet(cRef.current, true);
  }
  function edit(which, v) {
    (which === 'c' ? setC : setR)(v);
    setBad(false);
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function enter(which, e) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (e.repeat) return;
    if (which === 'c' && !String(r).trim()) { focusQuiet(rRef.current); return; }
    verify();
  }
  function show() {
    if (s2 !== 'open' || now() - showAt.current < AGAIN_MS) return;
    setMsg(null); setBad(false); setS2('shown');
  }
  function fresh() {
    if (s2 !== 'open' && now() - endAt.current < AGAIN_MS) return;
    setIt(deck.current());
    setWrongs([]); setS1('open'); setC(''); setR(''); setBad(false); setMsg(null); setTries(0); setS2('open');
    again.current = null; showAt.current = -1e9;
    freshAt.current = now();
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  const over = s2 !== 'open';
  const perfect = s1 === 'done' && s2 === 'done';
  const optCls = (id) => {
    if (wrongs.includes(id)) return ' wrong';
    if (id === it.kind && s1 === 'done') return ' correct';
    if (id === it.kind && s1 === 'shown') return ' pwo-reveal';
    return s1 === 'open' ? '' : ' pwo-off';
  };
  const lastWrong = wrongs.length ? wrongs[wrongs.length - 1] : null;

  return (
    <div className="pwo" ref={wrap} onKeyDown={(e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }}>
      <div className="card pwo-card" ref={top} key={it.key}>
        <div className="pwo-top">
          <span className="card-t pwo-tag">{TEXT.title}</span>
          {count > 0 && <span className="pwo-count">{countLine(count)}</span>}
        </div>
        <p className="pwo-intro">{TEXT.intro}</p>
        <div className="pwo-note">
          <span className="pwo-sol">{TEXT.sol}</span>
          <Chain parts={it.chain} className="pwo-work" />
        </div>

        <div className={`step-card pwo-step${s1 === 'done' ? ' done' : ''}${s1 === 'shown' ? ' pwo-was-shown' : ''}`}>
          <div className="step-label pwo-label">{TEXT.label1}</div>
          <div className="pwo-opts" ref={opts} role="group" aria-label={TEXT.label1}>
            {OPTIONS.map((o) => (
              <button key={o.id} type="button" className={`choice-btn pwo-opt${optCls(o.id)}`} disabled={s1 !== 'open' || wrongs.includes(o.id)}
                onClick={() => pick(o.id)}>{o.label}</button>
            ))}
          </div>
          {s1 === 'open' && lastWrong && <div key={`h${wrongs.length}`} ref={hint} className="fb err pwo-fb"><Glued text={optWrong(it, lastWrong)} /></div>}
          {s1 !== 'open' && <p className="pwo-why"><Glued text={why(it)} /></p>}
        </div>

        {s1 !== 'open' && (
          <div className={`step-card pwo-step2${s2 === 'done' ? ' done' : ''}${s2 === 'shown' ? ' pwo-was-shown' : ''}`} ref={step2}>
            <div className="step-label pwo-label">{TEXT.label2}</div>
            {s2 === 'open' ? (
              <div className="pwo-ask" data-kp-scope="">
                <div className="pwo-row" dir="ltr" ref={rowRef}>
                  <span className="pwo-q" aria-hidden="true"><Root>{it.n}</Root></span>
                  <span className="pwo-eq" aria-hidden="true">=</span>
                  <input {...BOX} ref={cRef} value={c} className={`pwo-in${bad ? ' bad' : ''}`} onChange={(e) => edit('c', e.target.value)}
                    onKeyDown={(e) => enter('c', e)} aria-label={TEXT.coefAria} aria-describedby={`${sid}-q`} />
                  <Root row className="pwo-rad">
                    <input {...BOX} ref={rRef} value={r} className={`pwo-in${bad ? ' bad' : ''}`} onChange={(e) => edit('r', e.target.value)}
                      onKeyDown={(e) => enter('r', e)} aria-label={TEXT.radAria} aria-describedby={`${sid}-q`} />
                  </Root>
                </div>
                <span className="pwo-sr" id={`${sid}-q`}>{`פישוט של שורש ${it.n}`}</span>
                <div className={`pwo-go${tries >= 3 ? ' has-show' : ''}`} ref={goRef}>
                  <button type="button" className="btn bp pwo-check" data-kp-ok="" onClick={verify}>{TEXT.check}</button>
                  {tries >= 3 && <button type="button" className="btn pwo-show" onClick={show}>{TEXT.show}</button>}
                </div>
                {msg && (
                  <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err pwo-fb' : 'feedback-warn pwo-warn'}>
                    <Glued text={msg.text} />
                  </div>
                )}
              </div>
            ) : (
              <p className={`pwo-done${s2 === 'done' ? ' is-ok' : ''}`}><M s={answerLine(it)} /></p>
            )}
          </div>
        )}
      </div>

      {over && perfect && (
        <div className="banner pwo-banner" ref={end}>
          <p className="pwo-lesson">{TEXT.win} <Glued text={lesson(it)} /></p>
          <button type="button" className="btn bp pwo-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {over && !perfect && (
        <div className="card pwo-end" ref={end}>
          <p className="pwo-lesson"><Glued text={lesson(it)} /></p>
          <div className="center"><button type="button" className="btn bp pwo-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {!over && (
        <div className="center pwo-skip">
          <button type="button" className="btn pwo-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
