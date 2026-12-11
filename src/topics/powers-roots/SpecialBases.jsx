'use client';
/* "בסיסים מיוחדים" (qtypes pr-1-2-a): a chip of tab "תרגול נוסף" in chapter "1. הבנת חזקות"
   (src/components/MoreTab.jsx via ./more.jsx;
   link ?ch=1. הבנת חזקות&sub=תרגול נוסף&type=pr-1-2-a).
   One power with a special base: a fraction, a decimal, 10, 1 or 0. The student types its value
   (a fraction with "/": the box asks the site keypad for that key with data-kp-extras="/").
   Any exact equal value is right (0.125 for (1/2)³); the solved line then shows the expected form.
   Logic: ./special-bases.js. Styles: src/styles/qt-pr-1-2-a.css (classes prs-*). Feedback uses the
   site's shared classes (.fb.err, .feedback-warn, .step-card.done, .banner) so mp-runtime plays the
   sounds, counts the answers and nudges an empty "בדיקה". */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-1-2-a.css';
import { M, Rich } from '../new/rich';
import { specialDeck, checkValue, resultRest, lesson, countLine, TEXT } from './special-bases';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => typeof document !== 'undefined' && document.documentElement.classList.contains('kp-open');

/* a message shows under the box: with the site keypad open, scroll so it sits above the keypad
   (instant scroll, as the keypad does: an animated one makes iPhone Safari send taps to old places) */
function keepAboveKeypad(el, box) {
  const r = document.documentElement;
  if (!el || !el.isConnected || !r.classList.contains('kp-open')) return;
  const kp = parseFloat(getComputedStyle(r).getPropertyValue('--kp-h')) || 0;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - kp - 12);
  // the answer box stays in view (at least 70px from the top) even when not everything fits
  if (box && box.isConnected) over = Math.min(over, box.getBoundingClientRect().top - 70);
  if (over > 0) window.scrollBy(0, over);
}

/* The power, drawn. A fraction base stands stacked inside tall brackets (the topic's rule: division is
   a fraction, never "/"), with the exponent at the top of the closing bracket. */
export function Pow({ it }) {
  if (it.fam === 'F') {
    const [a, b] = it.x;
    return (
      <span className="prs-pw is-fr">
        <span className="prs-br">(</span>
        <span className="prs-fr"><span>{a}</span><span>{b}</span></span>
        <span className="prs-br">)</span>
        <sup className="prs-ex">{it.n}</sup>
      </span>
    );
  }
  return <span className="prs-pw"><span className="prs-b">{it.baseTx}</span><sup className="prs-ex">{it.n}</sup></span>;
}

/* the solved line: the same drawn power, then "= ½ · ½ · ½ = ⅛" */
function Solved({ it }) {
  return (
    <p className="prs-line" dir="ltr">
      <Pow it={it} />
      <M s={resultRest(it)} className="prs-rest" />
    </p>
  );
}

function Step({ it, state, fresh, onSolved, onShown }) {
  const [val, setVal] = useState('');
  const [mark, setMark] = useState(null);   // 'ok' | 'bad': the page colours its box itself
  const [msg, setMsg] = useState(null);     // { kind: 'err' | 'warn', text }
  const [tries, setTries] = useState(0);
  const inRef = useRef(null);
  const msgRef = useRef(null);
  const showRef = useRef(null);
  const open = state === 'open';

  // a new exercise: the cursor goes to the box on a computer only (on a phone that would open a keypad)
  useEffect(() => {
    if (fresh && fine() && inRef.current) { try { inRef.current.focus({ preventScroll: true }); } catch (e) {} }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // a message must not hide under the site keypad (after the keypad's own scroll)
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => keepAboveKeypad(showRef.current || msgRef.current, inRef.current), 90);
    return () => clearTimeout(t);
  }, [msg, tries]);

  function verify() {
    if (!open) return;
    const r = checkValue(it, val);
    if (r.empty) {
      if (msg) setMsg(null); // an old red line must not make the page count this press as a wrong answer
      return;                // the page itself points at the empty box (mp-runtime)
    }
    if (r.format) {
      setMsg({ kind: 'warn', text: r.format });
      if (inRef.current) inRef.current.focus();
      return;
    }
    if (r.ok) { setMsg(null); setMark('ok'); onSolved(); return; }
    setMark('bad');
    setTries((n) => n + 1);
    setMsg({ kind: 'err', text: r.msg });
  }
  function edit(v) {
    setVal(v);
    setMark(null);
    if (msg && msg.kind === 'warn') setMsg(null);
  }

  return (
    <div className={`step-card prs-step${state === 'done' ? ' done' : ''}${state === 'shown' ? ' prs-shown' : ''}`}>
      <div className="step-label prs-label">{TEXT.label}</div>
      <div className="eq-box prs-eq" role="img" aria-label={it.aria}>
        <span className="prs-x" dir="ltr" aria-hidden="true"><Pow it={it} /></span>
      </div>
      {state !== 'shown' && (
        <div className="prs-ask" data-kp-scope="">
          <label className="prs-field">
            <span className="prs-fl">{TEXT.box}</span>
            <input
              {...BOX} ref={inRef} value={val} maxLength={16} readOnly={!open}
              className={`prs-in${mark ? ` ${mark}` : ''}`}
              onChange={(x) => edit(x.target.value)}
              onKeyDown={(x) => { if (x.key === 'Enter') { x.preventDefault(); verify(); } }}
              aria-label={`${TEXT.box} של ${it.aria}`} aria-describedby={open ? 'prs-hint' : undefined}
              data-kp-mode="num" data-kp-extras="/"
            />
          </label>
          {open && <p className="prs-hint" id="prs-hint"><Rich text={TEXT.hint} /></p>}
          {open && (
            <div className="prs-go">
              <button className="btn bp prs-check" data-kp-ok="" onClick={verify}>בדיקה</button>
            </div>
          )}
          {msg && <div key={msg.kind + tries} ref={msgRef} className={msg.kind === 'err' ? 'fb err prs-fb' : 'feedback-warn prs-warn'}><Rich text={msg.text} /></div>}
          {open && tries >= 3 && <button ref={showRef} className="btn prs-show" onClick={onShown}>הצגת התשובה</button>}
        </div>
      )}
      {state !== 'open' && <div className="prs-res"><Solved it={it} /></div>}
    </div>
  );
}

export default function SpecialBases() {
  const deck = useRef(null);
  if (!deck.current) deck.current = specialDeck();
  const [it, setIt] = useState(() => deck.current());
  const [state, setState] = useState('open');
  const [round, setRound] = useState(0);
  const [count, setCount] = useState(0);
  const top = useRef(null);
  const next = useRef(null);

  function solved() {
    setState('done');
    setCount((n) => n + 1);
    // on a computer the cursor moves on to "תרגיל חדש"; on a phone nothing is focused
    if (fine()) setTimeout(() => { try { if (next.current) next.current.focus(); } catch (e) {} }, 60);
  }
  function fresh() {
    setIt(deck.current());
    setState('open');
    setRound((n) => n + 1);
    // with the site keypad open the scroll is instant (an animated one makes iPhone Safari tap old places)
    try { if (top.current) top.current.scrollIntoView({ block: 'nearest', behavior: kpOpen() ? 'auto' : 'smooth' }); } catch (e) {}
  }

  return (
    <div className="prs">
      <div className="card prs-card" ref={top}>
        <div className="prs-top">
          <span className="card-t prs-tag">{TEXT.title}</span>
          {count > 0 && <span className="prs-count">{countLine(count)}</span>}
        </div>
        <p className="prs-intro">{TEXT.intro}</p>
        <Step
          key={round} it={it} state={state} fresh={round > 0}
          onSolved={solved} onShown={() => setState('shown')}
        />
      </div>

      {state === 'done' && (
        <div className="banner prs-banner">
          <p className="prs-lesson"><Rich text={lesson(it)} /></p>
          <button className="btn bp" ref={next} onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="card prs-end">
          <p className="prs-lesson"><Rich text={lesson(it)} /></p>
          <div className="center"><button className="btn bp" onClick={fresh}>תרגיל חדש</button></div>
        </div>
      )}
      {state === 'open' && (
        <div className="center prs-skip">
          <button className="btn prs-other" onClick={fresh}>תרגיל אחר</button>
        </div>
      )}
    </div>
  );
}
