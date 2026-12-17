'use client';
/* "כמה אפסים בסוף?" (qtypes pr-2-4-f): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות", group
   "4. חזקה של מכפלה" (src/components/MoreTab.jsx via ./more.jsx Ch2More; link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-4-f).
   The two conditions, then ONE step-card "מצאו את המעריכים" (its .step-label names the stats rows): a tiles row of
   a "2"s over b "5"s, every 2·5 pair joined into one column with "10" under it; the live number (its trailing zeros
   in the accent colour); sliders a, b (1–9); "בדיקה". Right: step `done`, the banner 120ms later. Wrong: `fb err`
   (keyed per try). "הצגת התשובה" after 3 wrong tries sets a solution and ends the card (sends nothing).
   Double taps: "בדיקה" twice within 400ms with the sliders unmoved = one try; next / other / show ignore taps for
   400ms after they appear (window capture guard). Logic: ./ten-zeros.js. Styles: src/styles/qt-pr-2-4-f.css (ptz-)
   + the kit's qt-pr-2-kit.css (pk-). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-2-4-f.css';
import { M } from '../new/rich';
import { AGAIN_MS, Glued, Slider, bringUp, countLine, fine, focusQuiet, nb, now, showEnd, toPanel, useClickGuard } from './pow-kit';
import { EMIN, EMAX, TEXT, conds, makeDeck, check, lesson, facts, expr, solutionsOf } from './ten-zeros';

function Tiles({ a, b, done }) {
  const k = Math.min(a, b);
  const cols = Math.max(a, b);
  return (
    <div className={`ptz-fig${done ? ' is-done' : ''}`} dir="ltr" aria-hidden="true">
      <div className="ptz-cols">
        {Array.from({ length: cols }, (_, i) => {
          const pair = i < k;
          return (
            <div key={i} className={`ptz-col${pair ? ' is-pair' : ''}`}>
              <span className={`ptz-t ptz-two${i < a ? '' : ' is-none'}`}>{i < a ? 2 : ''}</span>
              <span className={`ptz-t ptz-five${i < b ? '' : ' is-none'}`}>{i < b ? 5 : ''}</span>
              <span className="ptz-ten">{pair ? 10 : ''}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Digits({ s }) {
  const body = s.replace(/0+$/, '');
  const zeros = s.slice(body.length);
  return <span className="ptz-num" dir="ltr">{body}<span className="ptz-z">{zeros}</span></span>;
}

let ideaShown = false;

export default function TenZeros() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const [msg, setMsg] = useState(null);
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState('open'); // 'open' | 'done' | 'shown'
  const [win, setWin] = useState(false);
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const last = useRef(null);
  const showAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const pos = useRef({ a, b });
  const winT = useRef(null);
  const wrap = useRef(null);
  const top = useRef(null);
  const stepRef = useRef(null);
  const msgRef = useRef(null);
  const readRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  pos.current = { a, b };

  useEffect(() => { ideaShown = true; }, []);
  useEffect(() => () => clearTimeout(winT.current), []);
  const rules = useRef([
    ['.pk-check', () => { const g = last.current; return !!g && now() - g.at < AGAIN_MS && g.a === pos.current.a && g.b === pos.current.b; }],
    ['.pk-show', () => now() - showAt.current < AGAIN_MS],
    ['.pk-next, .pk-other', () => now() - endAt.current < AGAIN_MS],
  ]);
  useClickGuard(wrap, rules);

  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, readRef.current), 160);
    return () => clearTimeout(t);
  }, [msg]);
  useEffect(() => {
    if (status === 'open') return undefined;
    const t = setTimeout(() => { showEnd(stepRef.current, end.current, readRef.current); if (fine()) focusQuiet(next.current); }, 260);
    return () => clearTimeout(t);
  }, [status]);

  function verify() {
    if (status !== 'open') return;
    const g = last.current;
    if (g && now() - g.at < AGAIN_MS && g.a === a && g.b === b) return;
    last.current = { at: now(), a, b };
    const r = check(it, a, b, tries);
    if (r.ok) {
      setMsg(null);
      endAt.current = now();
      setStatus('done');
      clearTimeout(winT.current);
      winT.current = setTimeout(() => { setWin(true); setCount((c) => c + 1); }, 120);
      return;
    }
    if (tries + 1 === 3) showAt.current = now();
    setTries((c) => c + 1);
    seq.current += 1;
    setMsg({ text: r.msg, seq: seq.current });
  }
  function move(set, v) { if (status !== 'open') return; set(v); }
  function show() {
    if (status !== 'open' || now() - showAt.current < AGAIN_MS) return;
    const [sa, sb] = solutionsOf(it)[0];
    setMsg(null); setA(sa); setB(sb);
    endAt.current = now();
    setStatus('shown');
  }
  function fresh() {
    clearTimeout(winT.current);
    endAt.current = now();
    setIt(deck.current());
    setRound((c) => c + 1);
    setA(1); setB(1); setMsg(null); setTries(0); setStatus('open'); setWin(false);
    last.current = null; showAt.current = -1e9;
    setTimeout(() => toPanel(top.current), 80);
  }

  const open = status === 'open';
  const state = status === 'shown' ? 'shown' : status === 'done' ? (win ? 'done' : 'wait') : 'open';
  const f = facts(a, b);
  const [c1, c2] = conds(it);

  return (
    <div className="pk ptz" ref={wrap}>
      <div className="card pk-card" ref={top}>
        <div className="pk-top">
          <span className="card-t pk-tag">{TEXT.title}</span>
          {count > 0 && <span className="pk-count">{countLine(count)}</span>}
        </div>
        <p className="pk-intro"><Glued text={TEXT.intro} /></p>
        <div key={round}>
          <p className="pk-q ptz-ask">{TEXT.ask}</p>
          <ol className="ptz-conds">
            <li>{c1}</li>
            <li>{c2}</li>
          </ol>
          <div ref={stepRef} className={`step-card pk-step-card${status === 'done' ? ' done' : ''}${status === 'shown' ? ' pk-was-shown' : ''}`}>
            <div className="step-label">{TEXT.label}</div>
            <Tiles a={a} b={b} done={status === 'done'} />
            <p ref={readRef} className="pk-read ptz-read" dir="ltr" aria-live="polite">
              <M s={nb(expr(a, b))} /> <span className="ptz-eq">=</span> <Digits s={f.s} />
            </p>
            <div className="pk-sls">
              <Slider name="a" label={TEXT.aLabel} value={a} min={EMIN} max={EMAX} disabled={!open} onChange={(v) => move(setA, v)} />
              <Slider name="b" label={TEXT.bLabel} value={b} min={EMIN} max={EMAX} disabled={!open} onChange={(v) => move(setB, v)} />
            </div>
            {open && (
              <div className={`pk-go${tries >= 3 ? ' has-show' : ''}`}>
                <button type="button" className="btn bp pk-check" onClick={verify}>{TEXT.check}</button>
                {tries >= 3 && <button type="button" className="btn pk-show" onClick={show}>{TEXT.show}</button>}
              </div>
            )}
            {open && msg && <div key={msg.seq} ref={msgRef} className="fb err pk-fb" aria-live="polite"><Glued text={msg.text} /></div>}
          </div>
        </div>
      </div>

      {state === 'done' && (
        <div className="banner pk-banner" ref={end}>
          <p className="pk-lesson"><Glued text={`${TEXT.win} ${lesson(it, a, b)}`} /></p>
          <button type="button" className="btn bp pk-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="card pk-end" ref={end}>
          <p className="pk-lesson"><Glued text={lesson(it, a, b)} /></p>
          <div className="center"><button type="button" className="btn bp pk-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {state === 'open' && (
        <div className="center pk-skip">
          <button type="button" className="btn pk-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
