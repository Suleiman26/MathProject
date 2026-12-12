'use client';
/* "מפרקים לשני גורמים" (qtypes pr-2-1-e): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות"
   (src/components/MoreTab.jsx via ./more.jsx Ch2More;
   link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-1-e).
   One power a^N and an empty product a^□ · a^□. The student taps exponent tiles 1–9 (an endless supply: a tap
   places a copy in the marked box) to write the power as a product of two powers. Step 1: three different ways
   (a swapped pair is the same way: a note, not a try). Step 2: one more way with a condition.
   Sulaiman's idea says "גוררים" (drag); it is tap-to-place here (reliable on phones, keyboard friendly).
   No typed box anywhere, so the site keypad never opens and the .card wrapper is safe (mp-runtime has no box
   to paint). Each step is a step-card with its fixed .step-label (names the stats row) and ONE message slot.
   Taps: a tile fills the marked box; the mark moves to the other box if it is empty; with both full the next
   tile replaces the marked box. After a check that leaves both boxes full, the first TILE tap empties both and
   fills box 1. A tap on a box empties it and marks it. Keyboard: 1–9, Backspace, Enter (checks, also from a
   tile or a box; Space stays the tap).
   Logic: ./split-tiles.js. Styles: src/styles/qt-pr-2-1-e.css (classes ptl-*). Feedback uses the site's shared
   classes (.fb.ok, .fb.err, .feedback-warn, .step-card.done, .banner) so mp-runtime plays the sounds and counts. */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-2-1-e.css';
import { M } from '../new/rich';
import {
  makeDeck, TILES, Pw, TEXT, ask1, ask2, check1, check2, done1, done2, missingWays, shownPair, lesson,
  slotAria, tileAria, placedSay, emptySay, countLine,
} from './split-tiles';

const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const focusQuiet = (el) => { if (el && el.isConnected) { try { el.focus({ preventScroll: true }); } catch (e) {} } };
const GUARD = 400; // ms: a second tap of a double tap never lands on what the first tap just put there

/* the highest a kept element may sit: under the top bar (+12) */
function topLimit() {
  try {
    const tb = document.querySelector('.mp-topbar');
    return (tb ? Math.max(0, tb.getBoundingClientRect().bottom) : 56) + 12;
  } catch (e) { return 68; }
}

/* bring el fully on screen (a message, a note, the closing card), keeping `keep` at least 70px from the top */
function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - 70);
  if (over > 0) window.scrollBy({ top: over, behavior: fine() ? 'smooth' : 'instant' });
}

/* Hebrew with [[math]]: a math piece stays on one line with the "ב-" / "וב-" / "כ-" / "מ-" / "ש-" / "ו-" / "ל-"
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
    out.push(<span className="ptl-glue" key={i}>{pre}<M s={s.slice(2, -2)} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

/* a solved / shown line: one piece per "=", so it wraps only before an "=" (and stays left to right);
   parts = [{ s, cls }] (a shown way in ink, a found way in green) */
function Chain({ parts }) {
  return (
    <span className="ptl-chain" dir="ltr">
      {parts.map((p, i) => <M key={i} s={i ? `= ${p.s}` : p.s} className={p.cls || ''} />)}
    </span>
  );
}
const pairS = (a, p, q) => `${Pw(a, p)} · ${Pw(a, q)}`;

function Step({ it, step, status, opened, onRight, onShow, reg }) {
  const { a, N } = it;
  const [slots, setSlots] = useState([null, null]);
  const [mark, setMark] = useState(0);         // the box the next tile goes to
  const [armed, setArmed] = useState(false);   // after a check with both boxes full: the next tile starts a fresh pair
  const [ring, setRing] = useState(false);     // red ring on both boxes after a wrong try (until the next tap)
  const [pop, setPop] = useState([0, 0]);      // re-runs the "tile lands" pop
  const [placed, setPlaced] = useState(false); // a tile was placed: the hint hides (keeps its place)
  const [found, setFound] = useState([]);      // step 1: the ways found, in the student's order
  const [solved, setSolved] = useState(null);  // step 2: the student's right pair
  const [msg, setMsg] = useState(null);        // { kind: 'ok' | 'err' | 'warn', text, seq }
  const [tries, setTries] = useState(0);       // wrong tries (notes never count)
  const [gen, setGen] = useState(0);           // generic wrong tries (the rule only from the 2nd)
  const [said, setSaid] = useState('');
  const seq = useRef(0);
  const born = useRef(now());
  const hold = useRef(0);                      // after a right way: a quick second "בדיקה" is ignored
  const holdTile = useRef(0);                  // after a right way the list above may grow a line (320px): the second
                                               // tap of a double tap on "בדיקה" must not land on a tile
  const flipFrom = useRef(null);
  const cardRef = useRef(null);
  const tplRef = useRef(null);
  const foundRef = useRef(null);
  const msgRef = useRef(null);
  const showRef = useRef(null);
  const firstSlot = useRef(null);
  const open = status === 'open';
  const quiet = () => now() - born.current < GUARD;

  // a step that opens after step 1: it comes into view (its label at the top limit when the whole step and a
  // message fit, else as little as needed); on a computer the cursor goes to its first box
  useEffect(() => {
    if (!opened) return undefined;
    const t = setTimeout(() => {
      const el = cardRef.current;
      if (!el || !el.isConnected) return;
      const lim = topLimit();
      const r = el.getBoundingClientRect();
      const bottom = window.innerHeight - 12;
      const behavior = fine() ? 'smooth' : 'instant';
      const ask = el.querySelector('.ptl-ask-t');
      const go = el.querySelector('.ptl-go');
      if (r.top >= lim && r.bottom + 100 <= bottom) { /* already all on screen */ }
      else if (r.height + 100 <= bottom - lim) window.scrollBy({ top: r.top - lim, behavior });
      else if (ask && go) {
        // a tall step on a short phone: "בדיקה" on screen, the ask line kept under the top bar
        const d = Math.min(go.getBoundingClientRect().bottom - bottom, ask.getBoundingClientRect().top - lim);
        if (d > 0) window.scrollBy({ top: d, behavior });
      }
      if (fine()) focusQuiet(firstSlot.current);
    }, 60);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // every message (green, red, yellow) and "הצגת התשובה" on screen, the template kept in view
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current || showRef.current, tplRef.current), 160);
    return () => clearTimeout(t);
  }, [msg]);

  // a found way flies from the template to its place in the list (220ms)
  useLayoutEffect(() => {
    const from = flipFrom.current;
    flipFrom.current = null;
    if (!from || still() || !foundRef.current) return;
    const pill = foundRef.current.querySelectorAll('.ptl-way.is-found')[found.length - 1];
    if (!pill || !pill.animate) return;
    const to = pill.getBoundingClientRect();
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    pill.animate(
      [{ transform: `translate(${dx}px, ${dy}px) scale(1.25)`, opacity: 0.5 }, { transform: 'none', opacity: 1 }],
      { duration: 220, easing: 'cubic-bezier(.22, 1, .36, 1)' },
    );
  }, [found.length]);

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }
  function calm() { setRing(false); if (msg && msg.kind === 'warn') setMsg(null); }

  function tapTile(v) {
    if (!open || quiet() || now() < holdTile.current) return;
    let s; let at; let m;
    if (armed) { s = [v, null]; at = 0; m = 1; setArmed(false); }
    else {
      s = slots.slice(); at = mark; s[at] = v;
      m = s[1 - at] == null ? 1 - at : at;
    }
    setSlots(s); setMark(m); setPlaced(true);
    setPop((x) => x.map((n, i) => (i === at ? n + 1 : n)));
    calm();
    setSaid(placedSay(at, v));
  }
  function emptyBox(i) {
    const s = slots.slice(); s[i] = null;
    setSlots(s); setMark(i); setArmed(false); calm();
    setSaid(emptySay(i));
  }
  function tapSlot(i) {
    if (!open || quiet()) return;
    if (slots[i] != null) { emptyBox(i); return; }
    setMark(i); setArmed(false); calm();
  }
  function back() {
    if (!open) return;
    const i = slots[mark] != null ? mark : slots[1] != null ? 1 : slots[0] != null ? 0 : -1;
    if (i >= 0) emptyBox(i);
  }

  function verify() {
    if (!open || quiet() || now() < hold.current) return;
    const [p, q] = slots;
    const r = step === 1 ? check1(a, N, found, p, q, gen) : check2(it, p, q, gen);
    if (r.kind === 'empty') { setArmed(false); say('warn', r.warn); return; }
    if (r.kind === 'same' || r.kind === 'swap') { setArmed(true); setMark(0); say('warn', r.warn); return; }
    if (r.kind === 'right') {
      if (step === 2) { setSolved([p, q]); setMsg(null); onRight(2); return; }
      if (tplRef.current) flipFrom.current = tplRef.current.getBoundingClientRect();
      setFound([...found, [p, q]]);
      if (r.last) { setMsg(null); onRight(1); return; }
      setSlots([null, null]); setMark(0); setArmed(false);
      hold.current = holdTile.current = now() + GUARD;
      say('ok', r.ok);
      return;
    }
    setRing(true);
    setTries((n) => n + 1);
    if (r.generic) setGen((n) => n + 1);
    setArmed(true); setMark(0);
    say('err', r.err);
  }

  // the keyboard of the card talks to the open step
  useEffect(() => {
    if (open) reg.current[step] = { tile: tapTile, back, check: verify };
    else if (reg.current[step]) delete reg.current[step];
  });

  const ways = step === 1 && status === 'shown' ? [...found, ...missingWays(N, found)] : found;
  const lineParts = step === 1
    ? [{ s: Pw(a, N) }, ...ways.map((w, i) => ({ s: pairS(a, w[0], w[1]), cls: status === 'shown' && i < found.length ? 'ptl-c-ok' : '' }))]
    : null;
  const pair2 = solved || shownPair(it);

  const factor = (i) => {
    const v = slots[i];
    const cls = `ptl-slot${v != null ? ' is-full' : ''}${mark === i && !ring ? ' is-mark' : ''}${ring ? ' is-wrong' : ''}`;
    return (
      <span className="ptl-fac">
        <span className="ptl-b">{a}</span>
        <button
          type="button" className={cls} ref={i === 0 ? firstSlot : undefined}
          aria-label={slotAria(i, v)} aria-current={mark === i ? 'true' : undefined}
          onClick={() => tapSlot(i)}
        >
          {v != null && <span key={pop[i]} className="ptl-d">{v}</span>}
        </button>
      </span>
    );
  };

  return (
    <div
      ref={cardRef}
      className={`step-card ptl-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' ptl-was-shown' : ''}${opened ? ' is-new' : ''}`}
    >
      <div className="step-label ptl-label">{TEXT.labels[step]}</div>
      <p className="ptl-ask-t"><Glued text={step === 1 ? ask1(a, N) : ask2(it)} /></p>
      {open && (
        <>
          {step === 1 && (
            <div className="ptl-found" role="list" ref={foundRef}>
              {[0, 1, 2].map((i) => (found[i]
                ? (
                  <span role="listitem" className="ptl-way is-found" key={i}>
                    <span className="ptl-tick" aria-hidden="true">✓</span><M s={pairS(a, found[i][0], found[i][1])} />
                  </span>
                )
                : <span role="listitem" className="ptl-way" key={i}>{TEXT.way(i + 1)}</span>))}
            </div>
          )}
          <div className="ptl-tpl" dir="ltr" ref={tplRef}>
            <M s={Pw(a, N)} className="ptl-whole" />
            <span className="ptl-eq" aria-hidden="true">=</span>
            {factor(0)}
            <span className="ptl-dot" aria-hidden="true">·</span>
            {factor(1)}
          </div>
          {step === 1 && (
            <p className={`ptl-hint${placed ? ' is-gone' : ''}`} aria-hidden={placed ? 'true' : undefined}>{TEXT.hint}</p>
          )}
          <div className="ptl-tray" role="group" aria-label={TEXT.tray} dir="ltr">
            {TILES.map((v) => (
              <button type="button" key={v} className="ptl-tile" aria-label={tileAria(v)} onClick={() => tapTile(v)}>{v}</button>
            ))}
          </div>
          <div className={`ptl-go${tries >= 3 ? ' has-show' : ''}`}>
            <button type="button" className="btn bp ptl-check" onClick={verify}>{TEXT.check}</button>
            {tries >= 3 && (
              <button type="button" ref={showRef} className="btn ptl-show" onClick={() => { if (!quiet()) onShow(step); }}>{TEXT.show}</button>
            )}
          </div>
          {msg && (
            <div
              key={msg.seq} ref={msgRef}
              className={msg.kind === 'ok' ? 'fb ok ptl-fb' : msg.kind === 'err' ? 'fb err ptl-fb' : 'feedback-warn ptl-warn'}
            >
              <Glued text={msg.text} />
            </div>
          )}
          <div className="ptl-sr" aria-live="polite">{said}</div>
        </>
      )}
      {status === 'done' && (
        <p className="ptl-done">
          <span className="ptl-tick" aria-hidden="true">✓</span>
          {step === 1 ? <Chain parts={lineParts} /> : <Chain parts={done2(it, pair2[0], pair2[1]).split(' = ').map((s) => ({ s }))} />}
        </p>
      )}
      {status === 'shown' && (
        <p className="ptl-shown">
          {step === 1 ? <Chain parts={lineParts} /> : <Chain parts={done2(it, pair2[0], pair2[1]).split(' = ').map((s) => ({ s }))} />}
        </p>
      )}
    </div>
  );
}

/* the idea's example opens only the FIRST visit of this chip in a page session */
let ideaShown = false;

export default function SplitTiles() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [res, setRes] = useState({});       // step → 'done' | 'shown'
  const [win, setWin] = useState(false);    // the banner (one tick after step 2's "done", so both are counted)
  const [count, setCount] = useState(0);
  const top = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  const reg = useRef({});
  const winT = useRef(null);

  // set after the first mount (not during render: a render may run twice in development)
  useEffect(() => { ideaShown = true; }, []);
  useEffect(() => () => clearTimeout(winT.current), []);

  const finished = !!res[2];
  const anyShown = res[1] === 'shown' || res[2] === 'shown';
  const state = !finished ? 'open' : anyShown ? 'shown' : win ? 'done' : 'wait';

  // the end: the closing card on screen (the last step kept in view); on a computer the cursor on its button
  useEffect(() => {
    if (state !== 'done' && state !== 'shown') return undefined;
    const t = setTimeout(() => {
      const steps = top.current ? top.current.querySelectorAll('.ptl-step') : [];
      bringUp(end.current, steps.length ? steps[steps.length - 1] : null);
      if (fine()) focusQuiet(next.current);
    }, 60);
    return () => clearTimeout(t);
  }, [state]);

  function right(step) {
    if (step === 1) { setRes({ 1: 'done' }); return; }
    setRes((r) => ({ ...r, 2: 'done' }));
    if (res[1] !== 'shown') {
      // step 2's card turns "done" first (an "ok" row named "שלב 2"), the banner one tick later ("win")
      clearTimeout(winT.current);
      winT.current = setTimeout(() => { setWin(true); setCount((n) => n + 1); }, 120);
    }
  }
  function show(step) { setRes((r) => ({ ...r, [step]: 'shown' })); }
  function fresh() {
    clearTimeout(winT.current);
    setIt(deck.current());
    setRound((n) => n + 1);
    setRes({});
    setWin(false);
    // the new exercise just under the top bar (never the page top); on a computer the cursor on its first box
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine()) focusQuiet(top.current && top.current.querySelector('.ptl-slot'));
      } catch (e) {}
    }, 80);
  }

  // computer keyboard, focus anywhere in the card: 1–9 = that tile, Backspace = empty a box, Enter = "בדיקה"
  // (a focused tile or box checks too; the other buttons keep their own Enter)
  function onKey(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const api = reg.current[res[1] ? 2 : 1];
    if (!api) return;
    if (/^[1-9]$/.test(e.key)) { e.preventDefault(); api.tile(Number(e.key)); return; }
    if (e.key === 'Backspace') { e.preventDefault(); api.back(); return; }
    if (e.key === 'Enter') {
      const t = e.target;
      if (t && t.closest && t.closest('button') && !t.closest('.ptl-tile, .ptl-slot')) return;
      e.preventDefault();
      api.check();
    }
  }

  const steps = res[1] ? [1, 2] : [1];
  return (
    <div className="ptl">
      <div className="card ptl-card" ref={top} onKeyDown={onKey}>
        <div className="ptl-top">
          <span className="card-t ptl-tag">{TEXT.title}</span>
          {count > 0 && <span className="ptl-count">{countLine(count)}</span>}
        </div>
        <div className="ptl-body" key={round}>
          {steps.map((s) => (
            <Step
              key={`${round}-${s}`} it={it} step={s} status={res[s] || 'open'} opened={s > 1}
              onRight={right} onShow={show} reg={reg}
            />
          ))}
        </div>
      </div>

      {state === 'done' && (
        <div className="banner ptl-banner" ref={end}>
          <p className="ptl-lesson"><Glued text={lesson(it)} /></p>
          <button type="button" className="btn bp" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="card ptl-end" ref={end}>
          <p className="ptl-lesson"><Glued text={lesson(it)} /></p>
          <div className="center"><button type="button" className="btn bp" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {state === 'open' && (
        <div className="center ptl-skip">
          <button type="button" className="btn ptl-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
