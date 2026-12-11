'use client';
/* "איזו שיטה מתאימה?" (qtypes sy-1-1-c): a chip of tab "תרגול נוסף" in the topic "מערכת משוואות"
   (src/components/MoreTab.jsx; link /topics/systems?sub=תרגול נוסף&type=sy-1-1-c).
   שלב 1: two systems; for each the student taps הצבה or השוואת מקדמים (one tap, then it locks and the
          reason lights up in the equations).
   שלב 2: one of them is solved with its method (x and y boxes, the site keypad on phones).
   The card counts as solved only with both picks right AND step 2 solved without "הצגת התשובה".
   Logic: ./method-pick.js. Styles: src/styles/qt-sy-1-1-c.css (classes smc-*). The engine's look
   (nw-card, nw-tag, nw-in, nw-sol, Rich) comes from src/topics/new/. Feedback uses the site's shared classes
   (.choice-btn.correct/.wrong, .fb.err, .feedback-warn, .step-card.done, .banner) so mp-runtime plays the
   sounds and counts the answers; each step's line is its fixed .step-label (the stats name the step from it). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-sy-1-1-c.css';
import { Rich, M } from '../new/rich';
import { num } from '../new/core.js';
import { S, E, METHOD, SYS_NAME, makeDeck, checkPick, checkSolve, steps, lineTerms, solveAsk } from './method-pick';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => { try { return document.documentElement.classList.contains('kp-open'); } catch (e) { return false; } };

/** A system: the two equations stacked and aligned on "=", each term in its own span (so it can light up). */
function Sys({ s, lit, label }) {
  return (
    <div className="smc-sys" dir="ltr" role="group" aria-label={label}>
      {[0, 1].map((i) => {
        const ts = lineTerms(s, i);
        const at = ts.findIndex((t) => t.s === '=');
        const part = (list) => list.map((t, k) => <M key={k} s={t.s} className={`smc-t${lit && t.hl ? ' is-hl' : ''}`} />);
        return (
          <div className="smc-line" key={i}>
            <span className="smc-l">{part(ts.slice(0, at))}</span>
            <M s="=" className={`smc-t smc-eq${lit && ts[at].hl ? ' is-hl' : ''}`} />
            <span className="smc-r">{part(ts.slice(at + 1))}</span>
          </div>
        );
      })}
    </div>
  );
}

function Steps({ list }) {
  return (
    <div className="nw-sol smc-sol">
      <div className="nw-sol-t">דרך הפתרון</div>
      <ol className="nw-steps">{list.map((t, i) => <li key={i}><span><Rich text={t} /></span></li>)}</ol>
    </div>
  );
}

function Tick() {
  return (
    <svg className="smc-tick" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}

export default function MethodPick() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [card, setCard] = useState(() => deck.current());
  const [picks, setPicks] = useState([null, null]);   // the method tapped for system א / ב
  const [xv, setXv] = useState('');
  const [yv, setYv] = useState('');
  const [lock, setLock] = useState({ x: false, y: false }); // a right x / y locks green
  const [msg, setMsg] = useState(null);                // { kind: 'err' | 'warn', text, n }
  const [tries, setTries] = useState(0);               // wrong tries in step 2 (a warning is not a try)
  const [won2, setWon2] = useState(false);             // step 2 solved by the student
  const [shown, setShown] = useState(false);           // "הצגת התשובה" was used
  const [count, setCount] = useState(0);
  const top = useRef(null);
  const step1 = useRef(null);
  const step2 = useRef(null);
  const end = useRef(null);
  const xBox = useRef(null);
  const yBox = useRef(null);

  const sys = card.systems;
  const pickOk = picks.map((p, i) => p !== null && p === sys[i].type);
  const picked = picks[0] !== null && picks[1] !== null;
  const bothRight = pickOk[0] && pickOk[1];
  const target = sys[card.solve];
  const over = won2 || shown;
  const solved = won2 && bothRight && !shown;

  // step 2 opens: on a computer the cursor waits in the x box; bring it into view if it is below the screen
  useEffect(() => {
    if (!picked) return undefined;
    const t = setTimeout(() => {
      try {
        const el = step2.current;
        if (el && el.getBoundingClientRect().top > innerHeight - 140) {
          // keep the reason of the last pick in view: it goes up to just under the top bar
          const whys = step1.current ? step1.current.querySelectorAll('.smc-why') : [];
          const last = whys[whys.length - 1];
          const by = Math.min((last ? last.getBoundingClientRect().top : el.getBoundingClientRect().top) - 84, el.getBoundingClientRect().top - 84);
          if (by > 0) window.scrollBy({ top: by, behavior: fine() ? 'smooth' : 'auto' });
        }
        if (fine() && xBox.current) xBox.current.focus({ preventScroll: true });
      } catch (e) {}
    }, 120);
    return () => clearTimeout(t);
  }, [picked, card.key]);

  // the end (banner / answer card): into view
  useEffect(() => {
    if (!over) return undefined;
    const t = setTimeout(() => { try { end.current && end.current.scrollIntoView({ block: 'nearest', behavior: fine() ? 'smooth' : 'auto' }); } catch (e) {} }, 60);
    return () => clearTimeout(t);
  }, [over]);

  function choose(i, m) {
    if (picks[i] !== null) return;
    const next = picks.map((p, k) => (k === i ? m : p));
    setPicks(next);
  }

  const say = (kind, text) => setMsg((old) => ({ kind, text, n: (old ? old.n : 0) + 1 }));
  function type(which, v) {
    (which === 'x' ? setXv : setYv)(v);
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  // phone with the site keypad open: scroll so the message ends above the keypad, the x box still in view.
  // Instant, not smooth (Keypad.jsx: no smooth scroll on iPhone). Pattern of TwoLettersTab.jsx.
  function lift() {
    setTimeout(() => {
      try {
        const c = step2.current, k = document.querySelector('.kp');
        if (!c || !k || !kpOpen()) return;
        const last = c.querySelector('.smc-fb, .smc-warn') || c.querySelector('.smc-actions');
        if (!last) return;
        const overBy = last.getBoundingClientRect().bottom + 12 - k.getBoundingClientRect().top;
        const room = xBox.current ? xBox.current.getBoundingClientRect().top - 70 : overBy; // the boxes stay below the top bar
        const by = Math.min(overBy, room);
        if (by > 0) window.scrollBy(0, by);
      } catch (e) {}
    }, 60);
  }
  const boxOf = (w) => (w === 'x' ? xBox.current : yBox.current);
  function verify() {
    if (over) return;
    const r = checkSolve(target, xv, yv);
    if (r.empty) { if (msg) setMsg(null); return; }      // nothing typed: the page points at the empty box itself
    if (r.warn) {
      say('warn', r.msg);
      const el = boxOf(r.at);
      if (el && (fine() || kpOpen()) && !el.readOnly) { try { el.focus({ preventScroll: true }); } catch (e) {} }
      lift();
      return;
    }
    if (r.ok) {
      setMsg(null); setLock({ x: true, y: true }); setWon2(true);
      if (bothRight) setCount((n) => n + 1);
      return;
    }
    setTries((n) => n + 1);
    if (r.lock) setLock((l) => ({ ...l, [r.lock]: true }));
    say('err', r.msg);
    // on a computer the box to fix gets the cursor (the keypad does this itself on a phone)
    if (fine()) {
      const el = r.lock === 'x' ? yBox.current : xBox.current;
      setTimeout(() => { try { el && el.focus({ preventScroll: true }); el && el.select(); } catch (e) {} }, 0);
    }
    lift();
  }
  function reveal() {
    setXv(String(target.x0)); setYv(String(target.y0));
    setShown(true); setMsg(null);
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
  }
  function fresh() {
    setCard(deck.current());
    setPicks([null, null]); setXv(''); setYv(''); setLock({ x: false, y: false });
    setMsg(null); setTries(0); setWon2(false); setShown(false);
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

  const label = (n, text, done) => (
    <div className="step-label smc-label">
      <span className="smc-sn">{done ? <Tick /> : null}שלב {n}:</span> {text}
    </div>
  );
  const onKey = (e) => { if (e.key === 'Enter') { e.preventDefault(); verify(); } };
  const step1Class = `step-card smc-step${picked ? (bothRight ? ' done' : ' smc-shown') : ''}`;
  const step2Class = `step-card smc-step smc-solve${won2 ? ' done' : shown ? ' smc-shown' : ''}`;
  const answer = `הפתרון: [[x = ${num(target.x0)}]], [[y = ${num(target.y0)}]].`;

  const panel = (s, i) => {
    const p = picks[i];
    const res = p !== null ? checkPick(s, p) : null;
    const name = SYS_NAME[i];
    return (
      <section className={`smc-panel${res ? (res.ok ? ' is-right' : ' is-wrong') : ''}`} key={`${card.key}-${i}`} aria-label={name}>
        <div className="smc-name">{name}</div>
        <Sys s={s} lit={!!res} label={name} />
        <div className="smc-btns" role="group" aria-label={`השיטה ל${name}`}>
          {[S, E].map((m) => {
            const mine = p === m;
            const cls = mine ? (res.ok ? ' correct' : ' wrong') : res && !res.ok && m === s.type ? ' smc-truth' : res ? ' smc-off' : '';
            return (
              <button key={m} type="button" className={`choice-btn smc-btn${cls}`} disabled={p !== null}
                aria-pressed={mine} onClick={() => choose(i, m)}>{METHOD[m]}</button>
            );
          })}
        </div>
        {res && <div key={`w${i}`} className={res.ok ? 'smc-why' : 'fb err smc-why'}><Rich text={res.text} /></div>}
      </section>
    );
  };

  const boxRow = (w, ref, v) => (
    <span className="nw-grp smc-grp" dir="ltr">
      <M s={`${w} =`} />
      <input
        {...BOX} ref={ref} value={v} maxLength={5}
        className={`nw-in smc-in${lock[w] || won2 ? ' ok' : ''}`}
        readOnly={lock[w] || over}
        onChange={(e) => type(w, e.target.value)} onKeyDown={onKey}
        aria-label={`הערך של ${w}`} data-kp-mode="num"
      />
    </span>
  );

  return (
    <>
      <div className="card nw-card smc-card" ref={top}>
        <div className="nw-top">
          <span className="card-t nw-tag">איזו שיטה מתאימה?</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask smc-ask">לפני שפותרים, מסתכלים על המערכות. איזו שיטה נוחה יותר לכל מערכת?</p>
      </div>

      <div className="smc-steps">
        <div className={step1Class} ref={step1}>
          {label(1, 'בחירת שיטה', picked && bothRight)}
          <div className="smc-pair">{sys.map(panel)}</div>
        </div>

        {picked && (
          <div className={step2Class} ref={step2} key={`s2-${card.key}`}>
            {label(2, 'פתרון', won2)}
            <p className="smc-do"><Rich text={solveAsk(card)} /></p>
            <div className="smc-again">
              <div className="smc-name">{SYS_NAME[card.solve]}</div>
              <Sys s={target} lit={false} label={SYS_NAME[card.solve]} />
            </div>
            <div className="smc-scope" data-kp-scope="">
              <div className="smc-xy" dir="ltr">
                {boxRow('x', xBox, xv)}
                {boxRow('y', yBox, yv)}
              </div>
              {!over && (
                <div className="smc-actions">
                  <button type="button" className="btn bp smc-check" data-kp-ok="" onClick={verify}>בדיקה</button>
                  {tries >= 3 && <button type="button" className="btn smc-show" onClick={reveal}>הצגת התשובה</button>}
                </div>
              )}
            </div>
            {msg && !over && (
              <div key={msg.n} className={msg.kind === 'err' ? 'fb err smc-fb' : 'feedback-warn smc-warn'}><Rich text={msg.text} /></div>
            )}
          </div>
        )}
      </div>

      {solved && (
        <div className="banner nw-banner smc-banner" ref={end}>
          <div className="smc-win">כל הכבוד! בחרתם בשיטה הנוחה ופתרתם נכון.</div>
          <Steps list={steps(target)} />
          <button type="button" className="btn bp" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {over && !solved && (
        <div className="card smc-end" ref={end}>
          <div className="smc-end-t">
            {won2
              ? 'פתרתם נכון. בבחירת השיטה הייתה טעות, ולכן התרגיל לא נספר.'
              : <Rich text={answer} />}
          </div>
          <Steps list={steps(target)} />
          <div className="center smc-go"><button type="button" className="btn bp" onClick={fresh}>תרגיל חדש</button></div>
        </div>
      )}
      {!over && (
        <div className="center nw-skip smc-skip">
          <button type="button" className="btn nw-other" onClick={fresh}>תרגיל אחר</button>
        </div>
      )}
    </>
  );
}
