'use client';
/* "בניין של ארבעות" (qtypes pr-1-1-g): a chip of tab "תרגול נוסף" in chapter "1. הבנת חזקות"
   (src/components/MoreTab.jsx via ./more.jsx; link ?ch=1. הבנת חזקות&sub=תרגול נוסף&type=pr-1-1-g).
   A story of containers inside containers (4 floors, in each floor 4 flats, in each flat 4 windows);
   the student writes the amount asked as a power: a base box with a small raised exponent box.
   Only after a right answer: the counted numbers in the story get a soft tint (the others grey) and a
   ladder shows how the product grows, one row per counted level. Logic: ./story-power.js.
   Styles: src/styles/qt-pr-1-1-g.css (classes prg-*). Feedback uses the site's shared classes
   (.fb.err, .feedback-warn, .step-card.done, .banner) so mp-runtime plays the sounds, counts the answers
   and nudges an empty "בדיקה". */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-1-1-g.css';
import { M, Rich } from '../new/rich';
import { storyDeck, checkPower, lesson, ladderHead, countLine, HOW_LINE } from './story-power';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => typeof document !== 'undefined' && document.documentElement.classList.contains('kp-open');

/* a note shows under the boxes: with the site keypad open, scroll so it sits above the keypad
   (instant, as the keypad does: an animated scroll makes iPhone Safari send taps to old places) */
function keepAboveKeypad(el) {
  const r = document.documentElement;
  if (!el || !r.classList.contains('kp-open')) return;
  const kp = parseFloat(getComputedStyle(r).getPropertyValue('--kp-h')) || 0;
  const over = el.getBoundingClientRect().bottom - (window.innerHeight - kp - 12);
  if (over > 0) window.scrollBy(0, over);
}

/* the story; numbers are their own pieces so they can be tinted after a right answer */
function Story({ ex, on }) {
  return (
    <div className={`prg-story${on ? ' is-on' : ''}`}>
      <p className="prg-text">
        {ex.parts.map((p, i) => (p.t === 'txt'
          ? <React.Fragment key={i}>{p.v}</React.Fragment>
          : <span key={i} className={`prg-n${p.counted ? ' is-c' : ''}`}>{p.n}</span>))}
      </p>
      <p className="prg-q">{ex.question}</p>
      <p className="prg-how">{HOW_LINE}</p>
    </div>
  );
}

function Ladder({ ex }) {
  return (
    <div className="prg-ladder">
      <div className="prg-lh">{ladderHead(ex)}</div>
      {ex.ladder.map((r, i) => (
        <div key={i} className={`prg-lr${r.last ? ' is-last' : ''}`} style={{ '--i': i }}>
          <span className="prg-ll">{r.label}:</span>
          <M s={r.math} />
        </div>
      ))}
    </div>
  );
}

export default function StoryPower() {
  const deck = useRef(null);
  if (!deck.current) deck.current = storyDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [base, setBase] = useState('');
  const [exp, setExp] = useState('');
  // 'ok' | 'bad' per box after a check. The bare classes ok / bad also tell mp-runtime that this page
  // colours its boxes itself (it would otherwise paint every box of the card red on a wrong answer).
  const [marks, setMarks] = useState({ base: null, exp: null });
  const [msg, setMsg] = useState(null); // { kind: 'err' | 'warn', text }
  const [tries, setTries] = useState(0);
  const [state, setState] = useState('open'); // 'open' | 'done' | 'shown'
  const [count, setCount] = useState(0);
  const top = useRef(null);
  const baseRef = useRef(null);
  const expRef = useRef(null);
  const msgRef = useRef(null);
  const nextRef = useRef(null);
  const showRef = useRef(null);
  const finished = state !== 'open';

  // message (and "הצגת התשובה" once it shows) above the site keypad, after every check (advisor)
  useEffect(() => { if (!msg) return; const t = setTimeout(() => keepAboveKeypad(showRef.current || msgRef.current), 60); return () => clearTimeout(t); }, [msg, tries]);

  function point(el) {
    if (!el) return;
    try { el.focus({ preventScroll: true }); } catch (x) {}
    el.classList.remove('mp-need'); void el.offsetWidth; el.classList.add('mp-need');
    setTimeout(() => el.classList.remove('mp-need'), 1400);
  }

  function verify() {
    if (finished) return;
    const r = checkPower(ex, base, exp);
    if (r.empty) {
      if (msg) setMsg(null); // an old red line must not make the page count this press as a wrong answer
      // both empty: the page itself points at the first box (mp-runtime). One empty: point at it here.
      if (r.box !== 'both') point(r.box === 'base' ? baseRef.current : expRef.current);
      return;
    }
    if (r.note) {
      setMsg({ kind: 'warn', text: r.note });
      const el = r.box === 'base' ? baseRef.current : expRef.current;
      if (el) el.focus();
      return;
    }
    if (r.ok) {
      setMsg(null);
      setMarks({ base: 'ok', exp: 'ok' });
      setState('done');
      setCount((n) => n + 1);
      if (fine()) setTimeout(() => { if (nextRef.current) { try { nextRef.current.focus({ preventScroll: true }); } catch (x) {} } }, 60);
      return;
    }
    setMarks({ base: r.baseOk ? 'ok' : 'bad', exp: r.expOk ? 'ok' : 'bad' });
    setTries((n) => n + 1);
    setMsg({ kind: 'err', text: r.msg });
    // the student is typing here: move the cursor to the first red box (the message is about it)
    const act = typeof document !== 'undefined' ? document.activeElement : null;
    if (act === baseRef.current || act === expRef.current) {
      const t = !r.baseOk ? baseRef.current : expRef.current;
      if (t && t !== act) { try { t.focus({ preventScroll: true }); } catch (x) {} }
    }
  }
  function show() {
    setBase(String(ex.b));
    setExp(String(ex.d));
    setMarks({ base: null, exp: null });
    setMsg(null);
    setState('shown');
  }
  function edit(which, v) {
    (which === 'base' ? setBase : setExp)(v);
    setMarks((m) => ({ ...m, [which]: null }));
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function fresh() {
    const kp = kpOpen();
    setEx(deck.current());
    setRound((n) => n + 1);
    setBase(''); setExp('');
    setMarks({ base: null, exp: null });
    setMsg(null); setTries(0); setState('open');
    setTimeout(() => {
      try { if (top.current) top.current.scrollIntoView({ block: 'start', behavior: kp ? 'auto' : 'smooth' }); } catch (e) {}
      if (fine() && baseRef.current) { try { baseRef.current.focus({ preventScroll: true }); } catch (e) {} }
    }, 30);
  }

  const box = (which, value, ref, label, cls, onKey) => (
    <label className={`prg-field ${cls}`}>
      <input
        {...BOX} ref={ref} value={value} maxLength={6} disabled={finished}
        className={`prg-in${marks[which] ? ` ${marks[which]}` : ''}`}
        onChange={(x) => edit(which, x.target.value)}
        onKeyDown={onKey}
        aria-label={label} data-kp-mode="num"
      />
      <span className="prg-fl" aria-hidden="true">{label}</span>
    </label>
  );

  return (
    <div className="prg">
      <div className="card prg-card" ref={top} key={round}>
        <div className="prg-top">
          <span className="card-t prg-tag">בניין של ארבעות</span>
          {count > 0 && <span className="prg-count">{countLine(count)}</span>}
        </div>
        <p className="prg-intro">בכל סיפור אותו מספר חוזר בכמה שלבים. כתבו את הכמות כחזקה.</p>
        <Story ex={ex} on={finished} />

        <div className={`step-card prg-step${state === 'done' ? ' done' : ''}${state === 'shown' ? ' prg-shown' : ''}`}>
          <div className="step-label">כתבו כחזקה</div>
          <div className="prg-ask" data-kp-scope="">
            <div className="prg-pow" dir="ltr">
              {box('base', base, baseRef, 'בסיס', 'prg-fb-base', (x) => {
                if (x.key !== 'Enter') return;
                x.preventDefault();
                if (!exp.trim() && expRef.current) expRef.current.focus(); else verify();
              })}
              {box('exp', exp, expRef, 'מעריך', 'prg-fb-exp', (x) => { if (x.key === 'Enter') { x.preventDefault(); verify(); } })}
            </div>
            {!finished && (
              <div className="prg-go">
                <button className="btn bp prg-check" data-kp-ok="" onClick={verify}>בדיקה</button>
              </div>
            )}
            {msg && <div key={tries} ref={msgRef} className={msg.kind === 'err' ? 'fb err prg-msg' : 'feedback-warn prg-msg'}><Rich text={msg.text} /></div>}
            {!finished && tries >= 3 && <button ref={showRef} className="btn prg-show" onClick={show}>הצגת התשובה</button>}
          </div>
          {finished && <Ladder ex={ex} />}
        </div>
      </div>

      {state === 'done' && (
        <div className="banner prg-banner">
          <p className="prg-lesson"><Rich text={lesson(ex)} /></p>
          <button className="btn bp" ref={nextRef} onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="card prg-end">
          <p className="prg-lesson"><Rich text={lesson(ex)} /></p>
          <div className="center"><button className="btn bp" onClick={fresh}>תרגיל חדש</button></div>
        </div>
      )}
      {!finished && (
        <div className="center prg-skip">
          <button className="btn prg-other" onClick={fresh}>תרגיל אחר</button>
        </div>
      )}
    </div>
  );
}
