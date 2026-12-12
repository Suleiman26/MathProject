'use client';
/* "קילו, מגה, גיגה" (qtypes pr-2-1-g): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות"
   (src/components/MoreTab.jsx via ./more.jsx Ch2More;
   link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-1-g).
   Memory units as powers of 10 (each unit is 10³ of the one below it). A short story, then two questions;
   the second builds on the first. Each answer is a power of 10: the student types only its exponent
   (10^□ followed by the unit word). On the first visit of the chip the first exercise is Sulaiman's
   own example.
   Both questions are step-cards inside ONE card, so the site keypad moves on to the next box by itself.
   A solved or shown question keeps no box: its row becomes a plain line (a box left there would be painted
   green by mp-runtime on the next right step).
   Logic: ./kilo-mega.js. Styles: src/styles/qt-pr-2-1-g.css (classes pkg-*). Feedback uses the site's
   shared classes (.fb.err, .feedback-warn, .step-card.done, .banner) so mp-runtime plays the sounds,
   counts the answers and nudges an empty "בדיקה"; each step's fixed .step-label names it in the stats. */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-2-1-g.css';
import { M } from '../new/rich';
import {
  makeDeck, story, question, unitOf, doneLine, lesson, check, countLine, rowAria, TEXT,
} from './kilo-mega';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => typeof document !== 'undefined' && document.documentElement.classList.contains('kp-open');
// on short phones (≤ 700px high) the top bar slides away while the keypad is open (keypad.css)
const topLimit = () => { try { return kpOpen() && window.matchMedia('(max-height: 700px)').matches ? 8 : 70; } catch (e) { return 70; } };

/* With the site keypad open: scroll (instant, as the keypad does: an animated scroll makes iPhone Safari send
   taps to old places) so `el` (the message / the buttons) sits above the keypad, while `soft` (the question
   line) and `hard` (the answer box) stay below the top limit. When not everything fits, the question line
   gives way first, then the message; the box always stays. */
function keepAboveKeypad(el, soft, hard) {
  const r = document.documentElement;
  if (!el || !el.isConnected || !r.classList.contains('kp-open')) return;
  const kp = parseFloat(getComputedStyle(r).getPropertyValue('--kp-h')) || 0;
  const lim = topLimit();
  const room = (x) => (x && x.isConnected ? x.getBoundingClientRect().top - lim : Infinity);
  const over = el.getBoundingClientRect().bottom - (window.innerHeight - kp - 12); // > 0: scroll down this much
  const rs = room(soft), rh = room(hard);
  const d = over <= rs ? Math.min(Math.max(0, over), rs) : Math.min(over, rh);
  if (Math.abs(d) >= 1) window.scrollBy(0, d);
}

/* no keypad: bring el fully on screen (a note born below the screen, the closing card), keeping `keep`
   at least 70px from the top */
function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - 70);
  if (over > 0) window.scrollBy({ top: over, behavior: fine() ? 'smooth' : 'instant' });
}

/* Hebrew with [[math]]: a math piece stays on one line with the "ב-" / "וב-" / "כ-" / "מ-" / "ש-" / "ל-"
   before it and the punctuation after it, so no line starts with a comma or ends with a lone prefix. */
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
    out.push(<span className="pkg-glue" key={i}>{pre}<M s={s.slice(2, -2)} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

/* a solved / shown line: one piece per "=", so it wraps only before an "=" (and stays left to right) */
function Chain({ s }) {
  return (
    <span className="pkg-chain" dir="ltr">
      {s.split(' = ').map((p, i) => <M key={i} s={i ? `= ${p}` : p} />)}
    </span>
  );
}

function Step({ it, step, status, opened, onRight, onShow }) {
  const [val, setVal] = useState('');
  const [bad, setBad] = useState(false);     // the box is red until the student types again
  const [msg, setMsg] = useState(null);      // { kind: 'err' | 'warn', text, seq }
  const [tries, setTries] = useState(0);
  const [gen, setGen] = useState(0);         // tries that fit no named mistake
  const seq = useRef(0);
  const cardRef = useRef(null);
  const qRef = useRef(null);
  const inRef = useRef(null);
  const okRef = useRef(null);
  const msgRef = useRef(null);
  const showRef = useRef(null);
  const open = status === 'open';

  // keypad open: the lowest of message / "הצגת התשובה" / "בדיקה" above it, the question and the box in view
  const lift = () => keepAboveKeypad(msgRef.current || showRef.current || okRef.current, qRef.current, inRef.current);

  // a step that opens after the one before it: on a computer the cursor moves into its box. On a phone the
  // site keypad moves on by itself after a right answer (focusing here would make it treat this box as the
  // answered one and close); after "הצגת התשובה" nothing moves it, so with the keypad open the box is focused
  // here (otherwise the keypad would close). The step comes into view.
  useEffect(() => {
    if (!opened) return undefined;
    const kp = kpOpen();
    if ((fine() || (kp && opened === 'shown')) && inRef.current) { try { inRef.current.focus({ preventScroll: true }); } catch (e) {} }
    const t = setTimeout(() => {
      if (kpOpen()) lift();
      else if (cardRef.current) { try { cardRef.current.scrollIntoView({ block: 'nearest', behavior: fine() ? 'smooth' : 'auto' }); } catch (e) {} }
    }, kp ? 320 : 60);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // a message (and "הצגת התשובה" once it shows) must not hide under the site keypad or below the screen
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => {
      if (kpOpen()) lift();
      else bringUp(msgRef.current || showRef.current, qRef.current);
    }, 160); // after the keypad's own scroll
    return () => clearTimeout(t);
  }, [msg]); // eslint-disable-line react-hooks/exhaustive-deps

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }

  function verify() {
    if (!open) return;
    const r = check(it, step, val, gen);
    if (r.empty) {
      if (msg) setMsg(null); // an old red line must not make the page count this press as a wrong answer
      return;                // the page itself points at the empty box (mp-runtime)
    }
    if (r.note) {
      say('warn', r.note);
      if (fine() && inRef.current) { try { inRef.current.focus({ preventScroll: true }); } catch (e) {} }
      return;
    }
    if (r.ok) { setMsg(null); onRight(step); return; }
    if (r.trap === 'generic') setGen((n) => n + 1);
    setBad(true);
    setTries((n) => n + 1);
    say('err', r.msg);
  }
  function edit(v) {
    setVal(v);
    setBad(false);
    if (msg && msg.kind === 'warn') setMsg(null);
  }

  const unit = unitOf(it, step);
  return (
    <div
      ref={cardRef}
      className={`step-card pkg-step${opened ? ' is-new' : ''}${status === 'done' ? ' done' : ''}${status === 'shown' ? ' pkg-was-shown' : ''}`}
    >
      <div className="step-label pkg-label">{TEXT.labels[step]}</div>
      <p className="pkg-q" ref={qRef}><Glued text={question(it, step)} /></p>
      {open && (
        <div className="pkg-ask" data-kp-scope="">
          <div className="pkg-row">
            <span className="pkg-pow" dir="ltr">
              <span className="pkg-b">10</span>
              <input
                {...BOX} ref={inRef} value={val} maxLength={9}
                className={`pkg-in${bad ? ' bad' : ''}`}
                onChange={(x) => edit(x.target.value)}
                onKeyDown={(x) => { if (x.key === 'Enter') { x.preventDefault(); verify(); } }}
                onFocus={() => { if (!fine()) setTimeout(() => { if (kpOpen()) lift(); }, 320); }}
                aria-label={rowAria(it, step)} data-kp-mode="num"
              />
            </span>
            <span className="pkg-unit">{unit}</span>
          </div>
          <div className={`pkg-go${tries >= 3 ? ' has-show' : ''}`}>
            <button type="button" ref={okRef} className="btn bp pkg-check" data-kp-ok="" onClick={verify}>בדיקה</button>
            {tries >= 3 && <button type="button" ref={showRef} className="btn pkg-show" onClick={() => onShow(step)}>הצגת התשובה</button>}
          </div>
          {msg && (
            <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err pkg-fb' : 'feedback-warn pkg-warn'}>
              <Glued text={msg.text} />
            </div>
          )}
        </div>
      )}
      {status === 'done' && (
        <p className="pkg-done">
          <span className="pkg-tick" aria-hidden="true">✓</span><Chain s={doneLine(it, step)} /><span className="pkg-unit">{unit}</span>
        </p>
      )}
      {status === 'shown' && (
        <p className="pkg-shown"><Chain s={doneLine(it, step)} /><span className="pkg-unit">{unit}</span></p>
      )}
    </div>
  );
}

/* the idea's example opens only the FIRST visit of this chip in a page session (a later visit of the chip
   or the tab starts a normal deck: a known 6 and 9 would be an easy solve) */
let ideaShown = false;

export default function KiloMega() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [cur, setCur] = useState(1);        // the open question
  const [res, setRes] = useState({});       // step → 'done' | 'shown'
  const [count, setCount] = useState(0);
  const top = useRef(null);
  const end = useRef(null);
  const next = useRef(null);

  // set after the first mount (not during render: a render may run twice in development)
  useEffect(() => { ideaShown = true; }, []);

  const finished = !!res[2];
  const anyShown = Object.values(res).includes('shown');
  const state = !finished ? 'open' : anyShown ? 'shown' : 'done';

  // the end: the closing card on screen (the last solved line kept in view); on a computer the cursor
  // waits on "תרגיל חדש"
  useEffect(() => {
    if (!finished) return undefined;
    const t = setTimeout(() => {
      const steps = top.current ? top.current.querySelectorAll('.pkg-step') : [];
      bringUp(end.current, steps.length ? steps[steps.length - 1] : null);
      if (fine() && next.current) { try { next.current.focus({ preventScroll: true }); } catch (e) {} }
    }, 60);
    return () => clearTimeout(t);
  }, [finished]);

  function right(step) {
    setRes((r) => ({ ...r, [step]: 'done' }));
    if (step === 2) { if (!anyShown) setCount((n) => n + 1); }
    else setCur(2);
  }
  function show(step) {
    setRes((r) => ({ ...r, [step]: 'shown' }));
    if (step === 1) setCur(2);
  }
  function fresh() {
    setIt(deck.current());
    setRound((n) => n + 1);
    setCur(1);
    setRes({});
    // the new exercise just under the top bar (never the page top); on a computer the cursor in question 1
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        const b = top.current && top.current.querySelector('.pkg-in');
        if (fine() && b) b.focus({ preventScroll: true });
      } catch (e) {}
    }, 80);
  }

  const steps = [1, 2].filter((s) => s <= cur);
  return (
    <div className="pkg">
      <div className="card pkg-card" ref={top}>
        <div className="pkg-top">
          <span className="card-t pkg-tag">{TEXT.title}</span>
          {count > 0 && <span className="pkg-count">{countLine(count)}</span>}
        </div>
        <p className="pkg-intro"><Glued text={TEXT.intro} /></p>
        <div className="pkg-units" role="note" aria-label={TEXT.unitsTitle}>
          <p className="pkg-units-t" aria-hidden="true">{TEXT.unitsTitle}</p>
          <ul className="pkg-units-l">
            {TEXT.units.map((u, i) => <li key={i} className={`pkg-u pkg-u${i + 1}`}><span><Glued text={u} /></span></li>)}
          </ul>
          <p className="pkg-kilo"><Glued text={TEXT.kilo} /></p>
        </div>
        <p className="pkg-story" key={`s${round}`}><Glued text={story(it)} /></p>
        {steps.map((s) => (
          <Step
            key={`${round}-${s}`} it={it} step={s} status={res[s] || 'open'} opened={s > 1 ? res[s - 1] : null}
            onRight={right} onShow={show}
          />
        ))}
      </div>

      {state === 'done' && (
        <div className="banner pkg-banner" ref={end}>
          <p className="pkg-lesson"><Glued text={lesson(it)} /></p>
          <button type="button" className="btn bp" ref={next} onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="card pkg-end" ref={end}>
          <p className="pkg-lesson"><Glued text={lesson(it)} /></p>
          <div className="center"><button type="button" className="btn bp" ref={next} onClick={fresh}>תרגיל חדש</button></div>
        </div>
      )}
      {state === 'open' && (
        <div className="center pkg-skip">
          <button type="button" className="btn pkg-other" onClick={fresh}>תרגיל אחר</button>
        </div>
      )}
    </div>
  );
}
