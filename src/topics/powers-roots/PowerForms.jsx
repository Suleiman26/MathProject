'use client';
/* "חזקה, כפל ומילים" (qtypes pr-1-1-f): a chip of tab "תרגול נוסף" in chapter "1. הבנת חזקות"
   (src/components/MoreTab.jsx via ./more.jsx Ch1More; link ?ch=1. הבנת חזקות&sub=תרגול נוסף&type=pr-1-1-f).
   Three powers, three chain cards (5 · 5 · 5), three word cards (״חמש בשלישית״). The idea says "drag between three
   columns"; the house rule makes it TAP-TO-PLACE: a tap on a card lifts it ("in hand"), a tap on a place next to a
   power puts it there (a card already there goes back to its pile); a tap on a placed card sends it back.
   On a phone the columns stack: the powers (each with a "כפל" place and a "במילים" place), then the two piles.
   ONE step-card (its fixed .step-label names the stats rows) with ONE message slot. Places are never marked right
   or wrong: the message names the first wrong place only (chains first). Right: every row becomes its solved line,
   the step-card turns "done" (an "ok" row), the banner follows 120ms later ("win"). "הצגת התשובה" (after 3 wrong
   tries) shows the matches and sends nothing. Nothing is typed, so no keypad.
   Double taps: "בדיקה" twice within 400ms after a wrong try with nothing moved = ONE try (a window capture
   listener: mp-runtime listens on the document in the capture phase); "הצגת התשובה" / "תרגיל חדש" ignore taps
   for 400ms after they appear.
   Logic: ./power-forms.js. Styles: src/styles/qt-pr-1-1-f.css (classes pbw-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-1-1-f.css';
import { M } from '../new/rich';
import { makeDeck, check, chain, word, pw, solvedMath, lesson, countLine, TEXT } from './power-forms';

const AGAIN_MS = 400;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const nb = (s) => String(s).replace(/ /g, ' ');

function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - 70);
  if (over > 0) window.scrollBy({ top: over, behavior: fine() ? 'smooth' : 'instant' });
}

/* Hebrew with [[math]]: a math piece stays on one line with the "ב-" / "ו-" before it and the punctuation after it */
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
    out.push(<span className="pbw-glue" key={i}>{pre}<M s={nb(s.slice(2, -2))} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

/* a card's face: a chain (math) or a name (words) */
const Face = ({ kind, p }) => (kind === 'c' ? <M s={nb(chain(p[0], p[1]))} /> : <span className="pbw-word">{word(p[0], p[1])}</span>);

let ideaShown = false;

export default function PowerForms() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [place, setPlace] = useState({});       // { c0: j, w0: j, ... }: the card of power j in row i's place
  const [hold, setHold] = useState(null);       // the card in hand { kind: 'c' | 'w', j }
  const [msg, setMsg] = useState(null);         // the ONE message { kind: 'err' | 'warn', text, seq }
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState('open'); // 'open' | 'done' | 'shown'
  const [win, setWin] = useState(false);
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const live = useRef('');
  const winT = useRef(null);
  const wrap = useRef(null);
  const top = useRef(null);
  const rowsRef = useRef(null);
  const goRef = useRef(null);
  const msgRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  live.current = JSON.stringify(place);

  useEffect(() => { ideaShown = true; }, []);
  useEffect(() => () => clearTimeout(winT.current), []);

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.pbw-check, .pbw-show, .pbw-next');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('pbw-check')) {
        const g = again.current;
        block = !!g && n - g.at < AGAIN_MS && g.v === live.current;
      } else if (t.classList.contains('pbw-show')) block = n - showAt.current < AGAIN_MS;
      else block = n - endAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, goRef.current), 60); // the message on screen, "בדיקה" kept under the top bar
    return () => clearTimeout(t);
  }, [msg]);

  // the end: the solved rows never under the top bar, then the closing card on screen
  useEffect(() => {
    if (status === 'open') return undefined;
    const t = setTimeout(() => {
      try {
        const line = rowsRef.current;
        if (line && line.isConnected) {
          const tb = document.querySelector('.mp-topbar');
          const limit = (tb ? tb.getBoundingClientRect().height : 0) + 12;
          const y = line.getBoundingClientRect().top;
          if (y < limit) window.scrollBy(0, y - limit);
        }
        bringUp(end.current, line);
        if (fine() && next.current) next.current.focus({ preventScroll: true });
      } catch (e) {}
    }, 260);
    return () => clearTimeout(t);
  }, [status]);

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }
  function tapCard(kind, j) {
    if (status !== 'open') return;
    setHold((h) => (h && h.kind === kind && h.j === j ? null : { kind, j }));
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function tapSlot(kind, i) {
    if (status !== 'open') return;
    const key = `${kind}${i}`;
    if (hold && hold.kind === kind) {
      setPlace((p) => ({ ...p, [key]: hold.j }));
      setHold(null);
    } else if (place[key] !== undefined) {
      setPlace((p) => { const q = { ...p }; delete q[key]; return q; });
    } else return;
    if (msg) setMsg(null); // the message spoke about the places on screen
  }

  function verify() {
    if (status !== 'open') return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === live.current) return;
    const r = check(it, place);
    if (r.warn) { say('warn', r.warn); return; }
    setHold(null);
    if (r.ok) {
      setMsg(null);
      endAt.current = now();
      setStatus('done');
      clearTimeout(winT.current);
      winT.current = setTimeout(() => { setWin(true); setCount((n) => n + 1); }, 120);
      return;
    }
    again.current = { at: now(), v: live.current };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    say('err', r.err);
  }
  function show() {
    if (status !== 'open' || now() - showAt.current < AGAIN_MS) return;
    setMsg(null); setHold(null);
    endAt.current = now();
    setStatus('shown');
  }
  function fresh() {
    if (status !== 'open' && now() - endAt.current < AGAIN_MS) return;
    clearTimeout(winT.current);
    setIt(deck.current());
    setRound((n) => n + 1);
    setPlace({}); setHold(null); setMsg(null); setTries(0); setStatus('open'); setWin(false);
    again.current = null; showAt.current = -1e9;
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  const open = status === 'open';
  const used = { c: new Set(), w: new Set() };
  for (const [k, j] of Object.entries(place)) used[k[0]].add(j);
  const state = status === 'open' ? 'open' : status === 'shown' ? 'shown' : win ? 'done' : 'wait';

  const slot = (kind, i) => {
    const j = place[`${kind}${i}`];
    const target = hold && hold.kind === kind;
    return (
      <button type="button" className={`pbw-slot is-${kind}${j !== undefined ? ' is-full' : ''}${target ? ' is-target' : ''}`}
        aria-label={TEXT.slotAria(kind, it.ps[i][0], it.ps[i][1])} onClick={() => tapSlot(kind, i)}>
        <span className="pbw-slot-k">{kind === 'c' ? TEXT.slotC : TEXT.slotW}</span>
        <span className="pbw-slot-v">{j !== undefined ? <Face kind={kind} p={it.ps[j]} /> : target ? TEXT.here : '?'}</span>
      </button>
    );
  };
  const pile = (kind) => (
    <div className="pbw-pile">
      <div className="pbw-cap">{kind === 'c' ? TEXT.pileC : TEXT.pileW}</div>
      <div className="pbw-cards">
        {(kind === 'c' ? it.chains : it.words).map((j) => (used[kind].has(j)
          ? <span key={j} className={`pbw-ghost is-${kind}`} aria-hidden="true" />
          : (
            <button key={j} type="button" aria-pressed={!!(hold && hold.kind === kind && hold.j === j)}
              className={`pbw-card is-${kind}${hold && hold.kind === kind && hold.j === j ? ' is-held' : ''}`}
              onClick={() => tapCard(kind, j)}>
              <Face kind={kind} p={it.ps[j]} />
            </button>
          )))}
      </div>
    </div>
  );

  return (
    <div className="pbw" ref={wrap}>
      <div className="card pbw-card-main" ref={top}>
        <div className="pbw-top">
          <span className="card-t pbw-tag">{TEXT.title}</span>
          {count > 0 && <span className="pbw-count">{countLine(count)}</span>}
        </div>
        <p className="pbw-intro">{TEXT.intro}</p>
        <div className="pbw-body" key={round}>
          <div className={`step-card pbw-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' pbw-was-shown' : ''}`}>
            <div className="step-label pbw-label">{TEXT.label}</div>
            <div className="pbw-rows" ref={rowsRef}>
              {it.ps.map((p, i) => (open ? (
                <div className="pbw-prow" key={i}>
                  <span className="pbw-pow"><M s={pw(p[0], p[1])} /></span>
                  <span className="pbw-slots">{slot('c', i)}{slot('w', i)}</span>
                </div>
              ) : (
                <div className={`pbw-srow${status === 'done' ? ' is-done' : ''}`} key={i}>
                  <span className="pbw-chain" dir="ltr">{solvedMath(p[0], p[1]).split(' = ').map((x, k) => <M key={k} s={nb(k ? `= ${x}` : x)} />)}</span>
                  <span className="pbw-sword">{word(p[0], p[1])}</span>
                </div>
              )))}
            </div>
            {open && (
              <>
                {/* a pile whose three cards are all placed folds away (the page only shortens below the finger) */}
                {used.c.size + used.w.size < 6 && <div className="pbw-piles">{used.c.size < 3 && pile('c')}{used.w.size < 3 && pile('w')}</div>}
                <p className={`pbw-hold${hold ? ' is-on' : ''}`} aria-live="polite">{hold ? TEXT.holding : ''}</p>
                <div className={`pbw-go${tries >= 3 ? ' has-show' : ''}`} ref={goRef}>
                  <button type="button" className="btn bp pbw-check" onClick={verify}>{TEXT.check}</button>
                  {tries >= 3 && <button type="button" className="btn pbw-show" onClick={show}>{TEXT.show}</button>}
                </div>
                {msg && (
                  <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err pbw-fb' : 'feedback-warn pbw-warn'}>
                    <Glued text={msg.text} />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {state === 'done' && (
        <div className="banner pbw-banner" ref={end}>
          <p className="pbw-lesson">{TEXT.win} <Glued text={lesson(it)} /></p>
          <button type="button" className="btn bp pbw-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="card pbw-end" ref={end}>
          <p className="pbw-lesson"><Glued text={lesson(it)} /></p>
          <div className="center"><button type="button" className="btn bp pbw-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {state === 'open' && (
        <div className="center pbw-skip">
          <button type="button" className="btn pbw-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
