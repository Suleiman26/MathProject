'use client';
/* The shared screen of the typed chapter-3 types of tab "תרגול נוסף" in "3. פרמטרי" (qtypes pr-3-1-a CoefMul,
   pr-3-2-g TwoBrackets, pr-3-3-a SignCoef, pr-3-5-c ZeroSub, pr-3-7-g ThreeLetters; mounted by ./more.jsx Ch3More).
   Each type's logic file builds the cards (shape: ./pow-typed.js). The question box on top, then one step-card per
   step, shown one after the other (the fixed .step-label names every stats row of that step). In the open step:
   the answer row (number boxes and base^□ boxes, LTR, site keypad: data-kp-scope, data-kp-ok) and "בדיקה".
   Right → the solved chain, the step turns "done", the next step opens (or, after the last, the banner 120ms later).
   Wrong → a NEW "fb err" (counted). Not whole numbers → "feedback-warn" (not counted). 3 counted tries in a step →
   "הצגת התשובה" (the step shows its chain, not counted; the card then ends with an end card, not a banner).
   Double taps: "בדיקה" ignores the same answer for 400ms; "הצגת התשובה", "תרגיל חדש" and "תרגיל אחר" ignore taps
   for 400ms after they appear (window capture listener: mp-runtime listens on the document in the capture phase).
   Held Enter = one check. key per card and per step (WebKit stale DOM). Styles: src/styles/qt-pr-3-typed.css (pps-*).
   Also used by chapter "2. חוקי חזקות" (pr-2-3-a, pr-2-3-g, pr-2-4-a, pr-2-4-b, pr-2-4-c; ./more.jsx Ch2More), which added
   (all optional, the chapter-3 types are unchanged): card.q as a list (shown side by side), step.rows (several answer
   rows), piece { t: 'frac' } (numerator box over denominator box), piece.max (box length) and piece.cls (own class),
   step.solved as a list (one line each), and a choice step: step.choices [{ key, s (math) | text }] + check(key);
   a wrong pick is a NEW "fb err" (counted) and that button is crossed out; picks ignore taps for 400ms after the
   step before closed. step.solvedText (Hebrew with [[math]]) replaces the solved line of a choice step.
   Batch pr3-d (pr-3-2-b, pr-3-4-b, pr-3-4-c, pr-3-5-g, pr-3-6-a, pr-3-6-g) added the optional prop Fig: a component
   ({ card, text }) drawn inside the question box instead of card.q (pr-3-4-b: the rectangle).
   Batch pr-m2 (pr-3-1-c): Fig also gets `at`, the open step's index (steps before it are closed).
   Board 2026-12-25: the same wrong answer again = the yellow note SAME + its hint, not counted; check may return
   `bad` (indexes of the wrong boxes); card.alt = a second way through the card (pr-2-5-g: the result at once), kept for
   the next cards; the optional prop Picks ({ card, step, no, onPick, how }) draws a choice step itself, open and closed
   (pr-3-7-b: the student taps the line; its buttons carry pps-pick). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-3-typed.css';
import { M } from '../new/rich';
import { SAME } from './pow-typed';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false, maxLength: 4 };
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
    const before = /(?:^|\s)((?:ו-|ב-|ל-|מ-|כ-|ש-|ה-|\()?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;?)]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    out.push(<span className="pps-glue" key={i}>{pre}<M s={s.slice(2, -2)} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

/* the solved line: one piece per "=", so it wraps only before an "=" */
function Chain({ s }) {
  return (
    <span className="pps-chain" dir="ltr">
      {s.split(' = ').map((p, i) => <M key={i} s={nb(i ? `= ${p}` : p)} />)}
    </span>
  );
}

export default function PowSteps({ mod, id, Fig, Picks }) {
  const { makeDeck, TEXT, countLine } = mod;
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [card, setCard] = useState(() => deck.current());
  const [ends, setEnds] = useState([]);           // closed steps, in order: 'done' | 'shown'
  const [vals, setVals] = useState([]);
  const [bad, setBad] = useState(false);          // true = every box, or the indexes of the wrong ones
  const [alt, setAlt] = useState(false);          // card.alt chosen (stays for the next cards)
  const [msg, setMsg] = useState(null);           // { kind: 'err' | 'warn', text, seq }
  const [tries, setTries] = useState(0);
  const [no, setNo] = useState([]);               // a choice step: the keys picked wrong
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

  const steps = alt && card.alt ? card.alt.steps : card.steps;
  const at = ends.length;                          // the open step (= steps.length when the card is over)
  const over = at === steps.length;
  const perfect = over && ends.every((e) => e === 'done');
  const state = !over ? 'open' : !perfect ? 'shown' : win ? 'done' : 'wait';

  useEffect(() => () => clearTimeout(winT.current), []);
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.pps-check, .pps-show, .pps-next, .pps-other, .pps-pick');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('pps-check')) {
        const g = again.current;
        block = !!g && n - g.at < AGAIN_MS && g.v === live.current.join('|');
      } else if (t.classList.contains('pps-show')) block = n - showAt.current < AGAIN_MS;
      else if (t.classList.contains('pps-other')) block = n - freshAt.current < AGAIN_MS;
      else if (t.classList.contains('pps-pick')) block = n - endAt.current < AGAIN_MS || n - freshAt.current < AGAIN_MS;
      else block = n - endAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);
  // a message: into view above the open site keypad (review 2026-12-18: the red box could stay half under it).
  // A second pass after the keypad has settled (it opens / grows its page padding in the same moments); bringUp is
  // idempotent, so it only scrolls when the message still ends under the keypad. The rows stay in view (keep).
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, rows.current), 160);
    const t2 = setTimeout(() => { if (kpOpen()) bringUp(msgRef.current, rows.current); }, 480);
    return () => { clearTimeout(t); clearTimeout(t2); };
  }, [msg]);
  // a step closed: the next step (or the end) comes into view, the exercise kept under the top bar
  useEffect(() => {
    if (!at) return undefined;
    const t = setTimeout(() => {
      if (over) { bringUp(end.current, top.current); if (fine()) focusQuiet(next.current); return; }
      bringUp(stepRef.current, top.current);
      if (fine()) focusQuiet(stepRef.current && stepRef.current.querySelector('.pps-in'));
    }, over ? 260 : 120);
    return () => clearTimeout(t);
  }, [at]); // eslint-disable-line react-hooks/exhaustive-deps

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }
  function close(how) {
    const all = [...ends, how];
    endAt.current = now();
    setEnds(all);
    setVals([]); setBad(false); setMsg(null); setTries(0); setNo([]);
    again.current = null; showAt.current = -1e9;
    if (all.length === steps.length && all.every((e) => e === 'done')) {
      clearTimeout(winT.current);
      winT.current = setTimeout(() => { setWin(true); setCount((n) => n + 1); }, 120);
    }
  }
  function verify() {
    if (over) return;
    const g = again.current;
    if (g && g.v === vals.join('|')) {
      if (now() - g.at >= AGAIN_MS) say('warn', `${SAME} ${g.msg}`);
      return;
    }
    const r = steps[at].check(vals);
    if (r.empty) { if (msg) setMsg(null); return; }
    if (r.note) { say('warn', r.note); return; }
    if (r.ok) { close('done'); return; }
    again.current = { at: now(), v: vals.join('|'), msg: r.msg };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    setBad(r.bad || true);
    say('err', r.msg);
  }
  function pick(key) {
    if (over || no.includes(key)) return;
    const n = now();
    if (n - endAt.current < AGAIN_MS || n - freshAt.current < AGAIN_MS) return;
    const r = steps[at].check(key);
    if (r.ok) { close('done'); return; }
    if (tries + 1 === 3) showAt.current = n;
    setTries((k) => k + 1);
    setNo((a) => [...a, key]);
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
    setEnds([]); setVals([]); setBad(false); setMsg(null); setTries(0); setNo([]); setWin(false);
    again.current = null; showAt.current = -1e9; freshAt.current = now();
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine()) focusQuiet(top.current && top.current.querySelector('.pps-in'));
      } catch (e) {}
    }, 80);
  }
  function swap() {
    if (at || !card.alt) return;
    setAlt((x) => !x);
    setVals([]); setBad(false); setMsg(null); setTries(0); setNo([]);
    again.current = null; showAt.current = -1e9;
  }
  const onKey = (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) verify(); } };

  function Row({ row, from = 0 }) {
    let k = from - 1;
    const box = (i, p, aria, extra = '') => (
      <input {...BOX} maxLength={p.max || BOX.maxLength} value={vals[i] || ''}
        className={`pps-in${p.coef ? ' pps-coef' : ''}${p.wide ? ' pps-wide' : ''}${p.cls ? ` ${p.cls}` : ''}${extra}${bad === true || (bad && bad.includes(i)) ? ' bad' : bad ? ' ok' : ''}`}
        placeholder={p.ph || undefined} onChange={(e) => edit(i, e.target.value)} onKeyDown={onKey} aria-label={aria} data-kp-mode="num" />
    );
    return (
      <div className="pps-row" dir="ltr">
        {row.map((p, j) => {
          if (p.t === 'm') return <M key={j} s={nb(p.s)} className={`pps-fix${p.cls ? ` ${p.cls}` : ''}`} />;
          if (p.t === 'frac') {
            k += 2;
            return (
              <span key={j} className="pps-frac">
                {box(k - 1, p, p.aria[0], ' pps-num')}
                <span className="pps-bar" aria-hidden="true" />
                {box(k, p, p.aria[1], ' pps-den')}
              </span>
            );
          }
          k += 1;
          const i = k;
          const input = box(i, p, p.aria);
          if (p.t === 'in') return <React.Fragment key={j}>{input}</React.Fragment>;
          return (
            <span key={j} className={`pps-pow${p.gap ? ' pps-gap' : ''}`}>
              <M s={p.base} className="pps-b" />
              {input}
            </span>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`pps pps--${id}`} ref={wrap}>
      <div className="card pps-card" ref={top}>
        <div className="pps-top">
          <span className="card-t pps-tag">{TEXT.title}</span>
          {count > 0 && <span className="pps-count">{countLine(count)}</span>}
        </div>
        <p className="pps-intro">{TEXT.intro}</p>
        <div className="pps-body" key={card.key}>
          <div className={`eq-box pps-q${Fig ? ' pps-q-fig' : ''}`} role="img" aria-label={card.qAria}>
            {Fig ? <Fig card={card} text={TEXT} at={at} /> : Array.isArray(card.q) ? (
              <span className="pps-qs">{card.q.map((x, i) => (
                <React.Fragment key={i}>{i > 0 && <span className="pps-qor">{card.qJoin || ''}</span>}<M s={nb(x)} /></React.Fragment>
              ))}</span>
            ) : <M s={nb(card.q)} />}
          </div>
          {steps.map((s, i) => {
            if (i > at) return null;
            const open = i === at;
            const how = ends[i];
            return (
              <div key={`${card.key}|${alt ? "a" : ""}${i}`} ref={open ? stepRef : undefined}
                className={`step-card pps-step${how === 'done' ? ' done' : ''}${how === 'shown' ? ' pps-was-shown' : ''}`}>
                <div className="step-label pps-label">{s.label}</div>
                {s.ask && <p className="pps-ask"><Glued text={s.ask} /></p>}
                {open && s.choices ? (
                  <div className="pps-open pps-choose">
                    {Picks ? <div ref={rows}><Picks card={card} step={s} no={no} onPick={pick} /></div> : <div className="pps-picks" ref={rows}>
                      {s.choices.map((c) => (
                        <button type="button" key={c.key} disabled={no.includes(c.key)} onClick={() => pick(c.key)}
                          className={`btn pps-pick${no.includes(c.key) ? ' pps-pick-no' : ''}${c.text ? ' pps-pick-t' : ''}`}>
                          {c.text ? c.text : <M s={nb(c.s)} />}
                        </button>
                      ))}
                    </div>}
                    {tries >= 3 && <div className="pps-go"><button type="button" className="btn pps-show" onClick={show}>{TEXT.show}</button></div>}
                    {msg && (
                      <div key={msg.seq} ref={msgRef} className="fb err pps-fb"><Glued text={msg.text} /></div>
                    )}
                  </div>
                ) : open ? (
                  <div className="pps-open" data-kp-scope="">
                    <div className="pps-rows" ref={rows}>{(s.rows || [s.row]).map((row, ri) => {
                      const from = (s.rows || [s.row]).slice(0, ri).reduce((n, r) => n + r.reduce((m, p) => m + (p.t === 'm' ? 0 : p.t === 'frac' ? 2 : 1), 0), 0);
                      return <React.Fragment key={ri}>{Row({ row, from })}</React.Fragment>;
                    })}</div>
                    <div className="pps-go">
                      <button type="button" className="btn bp pps-check" data-kp-ok="" onClick={verify}>{TEXT.check}</button>
                      {tries >= 3 && <button type="button" className="btn pps-show" onClick={show}>{TEXT.show}</button>}
                    </div>
                    {!at && card.alt && <button type="button" className="btn pps-swap" onClick={swap}>{alt ? card.alt.off : card.alt.on}</button>}
                    {msg && (
                      <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err pps-fb' : 'feedback-warn pps-warn'}>
                        <Glued text={msg.text} />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className={how === 'done' ? 'pps-solved' : 'pps-solved is-shown'}>
                    {Picks && s.choices && <Picks card={card} step={s} no={no} how={how} />}
                    {s.solvedText ? <p className="pps-line pps-line-t"><Glued text={s.solvedText} /></p>
                      : [].concat(s.solved).map((x, li) => <p className="pps-line" key={li}><Chain s={x} /></p>)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {state === 'done' && (
        <div className="banner pps-banner" ref={end}>
          <p className="pps-lesson">{TEXT.win} <Glued text={card.lesson} /></p>
          <button type="button" className="btn bp pps-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="card pps-end" ref={end}>
          <p className="pps-lesson"><Glued text={card.lesson} /></p>
          <div className="center"><button type="button" className="btn bp pps-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {state === 'open' && (
        <div className="center pps-skip"><button type="button" className="btn pps-other" onClick={fresh}>{TEXT.other}</button></div>
      )}
    </div>
  );
}
