'use client';
/* "אפשר לחבר מעריכים?" (qtypes pr-2-1-f): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות"
   (src/components/MoreTab.jsx via ./more.jsx Ch2More;
   link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-1-f).
   Six cards, each a short exercise (3⁴ · 3², 2³ + 2⁴, 2³ · 5³ …), and two boxes: "אפשר" / "אי אפשר" (to add the
   exponents). A deck shows ONE card at a time; a tap anywhere on a box (its title, its body, the cards in it)
   sends the waiting card there, the next card comes up. While a card waits, the cards in the boxes are not
   controls. When the deck is empty, a tap on a card in a box moves it to the OTHER box. "בדיקה" rings the
   first wrong card (its own reason + how many more are wrong).
   Sulaiman's idea says "גוררים" (drag); it is tap-to-place here (reliable on phones, keyboard friendly).
   No typed box anywhere, so the site keypad never opens and the .card wrapper is safe. The one step is a
   step-card with its fixed .step-label (names the stats rows) and ONE message slot. A right sort: the step-card
   turns "done" first (an "ok" row), the banner one tick later ("win"). "הצגת התשובה" sends nothing.
   Guards: a box tap within 250ms of a landing is ignored (a quick double tap drops ONE card); a tap on a card in
   a box within 400ms of any landing is ignored (the second tap of a double tap never throws a card across).
   Keyboard: Tab to a box title + Enter / Space, or ← / → (→ = "אפשר", the right box); Enter on a card in a box
   moves it (focus stays on it).
   Logic: ./can-add.js. Styles: src/styles/qt-pr-2-1-f.css (classes pce-*). Feedback uses the site's shared
   classes (.fb.err, .feedback-warn, .step-card.done, .banner) so mp-runtime plays the sounds and counts. */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-2-1-f.css';
import { M } from '../new/rich';
import {
  makeDeck, check, TEXT, BOX, BOX_FULL, ariaOf, chipAria, chipSay, saidIn, saidMove, cardOf, countLine,
} from './can-add';

const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const focusQuiet = (el) => { if (el && el.isConnected) { try { el.focus({ preventScroll: true }); } catch (e) {} } };
const GUARD = 250;       // ms after a landing in which a box tap is ignored
const MOVE_GUARD = 400;  // ms after a landing in which a tap on a card in a box is ignored
const AGAIN_MS = 400;    // "בדיקה" again this soon, nothing moved = the same tap twice
const SIDES = [true, false]; // "אפשר" first: the right box in a right-to-left page

/* the highest a kept element may sit: under the top bar (+12) */
function topLimit() {
  try {
    const tb = document.querySelector('.mp-topbar');
    return (tb ? Math.max(0, tb.getBoundingClientRect().bottom) : 56) + 12;
  } catch (e) { return 68; }
}

/* bring el fully on screen (the buttons, a message, the closing card), keeping `keep` under the top bar */
function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - Math.max(70, topLimit()));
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
    out.push(<span className="pce-glue" key={i}>{pre}<M s={s.slice(2, -2)} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

const freshPlace = (cards) => cards.map(() => ({ b: null, t: 0 }));

/* the idea's six cards open only the FIRST visit of this chip in a page session */
let ideaShown = false;

export default function CanAdd() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [cards, setCards] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [place, setPlace] = useState(() => freshPlace(cards)); // per card: { b: true ("אפשר") | false | null, t: order }
  const [ring, setRing] = useState(null);       // the first wrong card after a check (index)
  const [moved, setMoved] = useState([]);       // "הצגת התשובה": the cards it moved
  const [msg, setMsg] = useState(null);         // the ONE message { kind: 'err' | 'warn', text, seq }
  const [tries, setTries] = useState(0);        // wrong checks (notes never count)
  const [status, setStatus] = useState('open'); // 'open' | 'done' | 'shown'
  const [win, setWin] = useState(false);        // the banner (one tick after the step-card's "done")
  const [count, setCount] = useState(0);
  const [said, setSaid] = useState('');
  const seq = useRef(0);
  const clock = useRef(0);
  const landAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const flip = useRef(null);
  const refocus = useRef(null);
  const winT = useRef(null);
  const again = useRef(null);                   // { at, clk } of the last counted wrong check
  const top = useRef(null);
  const boxesRef = useRef(null);
  const goRef = useRef(null);
  const checkRef = useRef(null);
  const msgRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);

  // set after the first mount (not during render: a render may run twice in development)
  useEffect(() => { ideaShown = true; }, []);
  useEffect(() => () => clearTimeout(winT.current), []);

  const open = status === 'open';
  const left = cards.map((_, i) => i).filter((i) => place[i].b == null);
  const cur = open && left.length ? left[0] : null;   // the waiting card
  const waiting = cur != null;
  const inBox = (yes) => cards.map((_, i) => i).filter((i) => place[i].b === yes).sort((x, y) => place[x].t - place[y].t);
  const state = status === 'open' ? 'open' : status === 'shown' ? 'shown' : win ? 'done' : 'wait';

  /* FLIP: a card flies from where it was (the deck, or the other box) to where it is now (220ms) */
  function capture() {
    const m = new Map(), c = top.current;
    if (c) c.querySelectorAll('[data-pce]').forEach((el) => m.set(el.getAttribute('data-pce'), el.getBoundingClientRect()));
    flip.current = m;
  }
  useLayoutEffect(() => {
    const m = flip.current, c = top.current;
    flip.current = null;
    if (m && c && !still()) {
      c.querySelectorAll('[data-pce]').forEach((el) => {
        const r = m.get(el.getAttribute('data-pce'));
        if (!r || !el.animate) return;
        const n = el.getBoundingClientRect();
        if (!n.width || !n.height) return;
        const dx = r.left + r.width / 2 - (n.left + n.width / 2);
        const dy = r.top + r.height / 2 - (n.top + n.height / 2);
        const sx = r.width / n.width, sy = r.height / n.height;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.02) return;
        el.animate(
          [{ transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` }, { transform: 'none' }],
          { duration: 220, easing: 'cubic-bezier(.22, 1, .36, 1)' },
        );
      });
    }
    // keyboard: the moved card keeps the focus (it is a new element in the other box)
    if (refocus.current != null && c) {
      focusQuiet(c.querySelector(`[data-pce="${refocus.current}"]`));
      refocus.current = null;
    }
  });

  // every message (red, yellow) and "הצגת התשובה" on screen; the ringed card (or the boxes) kept in view
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => {
      const ringed = top.current && top.current.querySelector('.pce-chip.is-wrong');
      bringUp(msgRef.current, ringed || boxesRef.current);
    }, 160);
    return () => clearTimeout(t);
  }, [msg]);

  // the end: the closing card on screen (the boxes kept under the top bar); on a computer the cursor on its button
  useEffect(() => {
    if (state !== 'done' && state !== 'shown') return undefined;
    endAt.current = now();
    const t = setTimeout(() => {
      bringUp(end.current, boxesRef.current);
      if (fine()) focusQuiet(next.current);
    }, 60);
    return () => clearTimeout(t);
  }, [state]);

  // The same tap twice on "בדיקה" after a wrong check (nothing moved), or a second tap on "תרגיל חדש":
  // swallowed before mp-runtime sees it (it would count one more wrong answer / play a second sound).
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.pce-check, .pce-next');
      if (!t || !top.current || !top.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('pce-check')) {
        const g = again.current;
        block = !!g && n - g.at < AGAIN_MS && g.clk === clock.current;
      } else block = n - endAt.current < MOVE_GUARD;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }

  /* a tap on a box while a card waits: the card goes there */
  function drop(yes, e) {
    if (!waiting) return;
    const t = now();
    if (t - landAt.current < GUARD) return;
    landAt.current = t;
    const i = cur;
    capture();
    clock.current += 1;
    const after = place.map((p, k) => (k === i ? { b: yes, t: clock.current } : p));
    setPlace(after);
    setSaid(saidIn(cards[i], yes));
    if (msg && msg.kind === 'warn') setMsg(null);
    const last = after.every((p) => p.b != null);
    if (last) {
      // the deck is empty: "בדיקה" into view (the boxes kept); a keyboard user goes on to "בדיקה"
      setTimeout(() => bringUp(goRef.current, boxesRef.current), 240);
      if (!e || e.detail === 0) setTimeout(() => focusQuiet(checkRef.current), 0); // keys: Enter / Space / ← / →
    }
  }
  /* the deck is empty: a tap on a card in a box moves it to the other box */
  function move(i, e) {
    if (!open || waiting) return;
    const t = now();
    if (t - landAt.current < MOVE_GUARD) return;
    landAt.current = t;
    capture();
    clock.current += 1;
    const yes = !place[i].b;
    setPlace(place.map((p, k) => (k === i ? { b: yes, t: clock.current } : p)));
    setSaid(saidMove(cards[i], yes));
    if (ring === i) { setRing(null); if (msg) setMsg(null); }
    else if (msg && msg.kind === 'warn') setMsg(null);
    if (e && e.detail === 0) refocus.current = i;
  }

  function verify() {
    if (!open) return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.clk === clock.current) return;
    const r = check(cards, place.map((p) => p.b));
    setRing(null);
    if (r.kind === 'left') { say('warn', r.warn); return; }
    if (r.kind === 'right') {
      // the step-card turns "done" first (an "ok" row named "מיון לשתי קופסאות"), the banner one tick later ("win")
      setMsg(null);
      setStatus('done');
      clearTimeout(winT.current);
      winT.current = setTimeout(() => { setWin(true); setCount((n) => n + 1); }, 120);
      return;
    }
    again.current = { at: now(), clk: clock.current };
    setTries((n) => n + 1);
    setRing(r.ring);
    say('err', r.err);
  }
  function show() {
    if (!open) return;
    capture();
    clock.current += 1;
    const base = clock.current;
    setMoved(cards.map((c, i) => (place[i].b !== c.yes ? i : -1)).filter((i) => i >= 0));
    setPlace(cards.map((c, i) => (place[i].b === c.yes ? place[i] : { b: c.yes, t: base + i })));
    clock.current += cards.length;
    setRing(null); setMsg(null); setSaid('');
    setStatus('shown');
  }
  function fresh() {
    if (status !== 'open' && now() - endAt.current < MOVE_GUARD) return; // the second tap of a double tap
    clearTimeout(winT.current);
    const nx = deck.current();
    setCards(nx); setPlace(freshPlace(nx)); setRound((n) => n + 1);
    setRing(null); setMoved([]); setMsg(null); setTries(0); setStatus('open'); setWin(false); setSaid('');
    landAt.current = -1e9; again.current = null;
    // the new cards just under the top bar (never the page top)
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine()) focusQuiet(top.current && top.current.querySelector('.pce-put'));
      } catch (e) {}
    }, 80);
  }

  // computer keyboard, focus anywhere in the card: → puts the waiting card into "אפשר", ← into "אי אפשר"
  function onKey(e) {
    if (e.altKey || e.ctrlKey || e.metaKey || !waiting) return;
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    drop(e.key === 'ArrowRight', null);
  }

  const chip = (i, yes) => {
    const c = cards[i];
    const cls = `pce-chip${ring === i ? ' is-wrong' : ''}${moved.includes(i) ? ' is-moved' : ''}`;
    if (open && !waiting) {
      return (
        <button
          key={i} type="button" className={cls} data-pce={i} aria-label={chipAria(c, yes)}
          onClick={(e) => { e.stopPropagation(); move(i, e); }}
        ><M s={c.text} /></button>
      );
    }
    const label = moved.includes(i) ? `${chipSay(c, yes)} ${TEXT.moved}.` : chipSay(c, yes);
    return <span key={i} className={cls} data-pce={i} role="img" aria-label={label}><M s={c.text} /></span>;
  };

  const placed = cards.length - left.length;
  return (
    <div className="pce">
      <div className="card pce-card" ref={top} onKeyDown={onKey}>
        <div className="pce-top">
          <span className="card-t pce-tag">{TEXT.title}</span>
          {count > 0 && <span className="pce-count">{countLine(count)}</span>}
        </div>
        <div className="pce-body" key={round}>
          <div className={`step-card pce-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' pce-was-shown' : ''}`}>
            <div className="step-label pce-label">{TEXT.label}</div>
            <p className="pce-ask">{TEXT.ask}</p>

            {status !== 'shown' && (
              <div className={`pce-deck${waiting ? '' : ' is-empty'}${status === 'done' ? ' is-over' : ''}`} role="group" aria-label={TEXT.deck}>
                {waiting && (
                  <>
                    <div className="pce-stack" aria-live="polite">
                      {left.length > 2 && <span className="pce-layer is-2" aria-hidden="true" />}
                      {left.length > 1 && <span className="pce-layer is-1" aria-hidden="true" />}
                      <div key={cur} className="pce-cd" data-pce={cur} role="img" aria-label={ariaOf(cards[cur])}>
                        <M s={cards[cur].text} />
                      </div>
                    </div>
                    <p className="pce-of">{cardOf(placed + 1, cards.length)}</p>
                  </>
                )}
                {open && !waiting && (
                  <p className="pce-none"><span className="pce-none-a">{TEXT.empty}</span> {TEXT.emptyMore}</p>
                )}
                {status === 'done' && (
                  <p className="pce-right"><span className="pce-tick" aria-hidden="true">✓</span> {TEXT.right}</p>
                )}
              </div>
            )}

            <div className={`pce-boxes${waiting ? ' is-target' : ''}`} ref={boxesRef}>
              {SIDES.map((yes) => {
                const k = yes ? 'yes' : 'no';
                return (
                  <div key={k} className={`pce-box is-${k}`} onClick={(e) => drop(yes, e)}>
                    {waiting
                      ? <button type="button" className="pce-put" aria-label={BOX_FULL[k]}>{BOX[k]}</button>
                      : <span className="pce-put" aria-label={BOX_FULL[k]}>{BOX[k]}</span>}
                    <div className="pce-in">{inBox(yes).map((i) => chip(i, yes))}</div>
                  </div>
                );
              })}
            </div>

            {open && (
              <div className={`pce-go${tries >= 3 ? ' has-show' : ''}`} ref={goRef}>
                <button type="button" className="btn bp pce-check" ref={checkRef} onClick={verify}>{TEXT.check}</button>
                {tries >= 3 && <button type="button" className="btn pce-show" onClick={show}>{TEXT.show}</button>}
              </div>
            )}
            {open && msg && (
              <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err pce-fb' : 'feedback-warn pce-warn'}>
                <Glued text={msg.text} />
              </div>
            )}
            <div className="pce-sr" aria-live="polite">{said}</div>
          </div>
        </div>
      </div>

      {state === 'done' && (
        <div className="banner pce-banner" ref={end}>
          <p className="pce-lesson">{TEXT.win}</p>
          <button type="button" className="btn bp pce-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="card pce-end" ref={end}>
          <p className="pce-lesson">{TEXT.end}</p>
          <div className="center"><button type="button" className="btn bp pce-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {state === 'open' && (
        <div className="center pce-skip">
          <button type="button" className="btn pce-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
