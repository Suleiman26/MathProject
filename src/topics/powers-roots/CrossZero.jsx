'use client';
/* "חוצים את האפס" (qtypes pr-2-6-f): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות", group "6. חזקה שלילית"
   (src/components/MoreTab.jsx via ./more.jsx Ch2More; link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-6-f).
   Explore (no check): the slider lowers n in b^n from 3; a ladder of the eight steps (values appear as the slider
   passes them, "÷b" between rows) and a halving picture (the previous step as a ghost column, this step 1/b of it).
   The slider waits at n = −1 until step 1 is answered. Step 1 "מה התוצאה?": type b^g (site keypad, "/" key; a
   fraction or a decimal, read exactly) → done, or a NEW fb err per try; 3 wrong → "הצגת התשובה" (not counted).
   Step 2 "הביאו את המחוון למטרה": rows below −1 stay "?"; "בדיקה" at the slider's n → done + banner in the same
   render, or fb err; 3 wrong → "הצגת התשובה" (end card, not counted).
   Double taps: the kit's window capture guard (same spot twice within 400ms = one try; next/other/show 400ms).
   Held Enter = one check. Logic: ./cross-zero.js. Styles: src/styles/qt-pr-2-6-f.css (pcz-) + kit (pk-). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-2-6-f.css';
import { M } from '../new/rich';
import { AGAIN_MS, Glued, Slider, bringUp, countLine, fine, focusQuiet, nb, now, showEnd, toPanel, useClickGuard } from './pow-kit';
import { NMIN, NMAX, STOP, TEXT, val, pw, fmt, makeDeck, check1, check2, ask1, ask2, lesson, row } from './cross-zero';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false, maxLength: 12, 'data-kp-mode': 'num', 'data-kp-extras': '/' };
const ROWS = Array.from({ length: NMAX - NMIN + 1 }, (_, i) => NMAX - i);
let ideaShown = false;

function Picture({ b, n, known }) {
  const has = n < NMAX;
  return (
    <div className="pcz-pic" aria-hidden="true">
      <div className="pcz-cols">
        {has && (
          <div className="pcz-col is-prev">
            <span className="pcz-bar" style={{ height: '100%' }} />
            <span className="pcz-cap"><M s={nb(pw(b, n + 1))} /></span>
          </div>
        )}
        {has && <span className="pcz-div" dir="ltr">÷{b}</span>}
        <div className="pcz-col is-cur">
          <span className="pcz-bar" style={{ height: has ? `${100 / b}%` : '100%' }}>
            <span className="pcz-val">{known ? <M s={nb(fmt(val(b, n)))} /> : '?'}</span>
          </span>
          <span className="pcz-cap"><M s={nb(pw(b, n))} /></span>
        </div>
      </div>
    </div>
  );
}

export default function CrossZero() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [n, setN] = useState(NMAX);
  const [low, setLow] = useState(NMAX);
  const [phase, setPhase] = useState('explore'); // explore → guess → target → end
  const [s1, setS1] = useState({ st: 'open', tries: 0, msg: null, note: null });
  const [s2, setS2] = useState({ st: 'open', tries: 0, msg: null });
  const [typed, setTyped] = useState('');
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const last1 = useRef(null);
  const last2 = useRef(null);
  const showAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const pos = useRef(n);
  const wrap = useRef(null);
  const top = useRef(null);
  const exp = useRef(null);
  const card1 = useRef(null);
  const card2 = useRef(null);
  const inRef = useRef(null);
  const msgRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  pos.current = n;

  useEffect(() => { ideaShown = true; }, []);
  const rules = useRef([
    ['.pcz-check2', () => { const g = last2.current; return !!g && now() - g.at < AGAIN_MS && g.n === pos.current; }],
    ['.pk-show', () => now() - showAt.current < AGAIN_MS],
    ['.pk-next, .pk-other', () => now() - endAt.current < AGAIN_MS],
  ]);
  useClickGuard(wrap, rules);

  const msgKey = (s1.msg && s1.msg.seq) || 0;
  const msgKey2 = (s2.msg && s2.msg.seq) || 0;
  useEffect(() => {
    if (!msgKey && !msgKey2) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, exp.current), 160);
    return () => clearTimeout(t);
  }, [msgKey, msgKey2]);
  useEffect(() => {
    if (phase === 'guess') {
      const t = setTimeout(() => { bringUp(card1.current, exp.current); if (fine()) focusQuiet(inRef.current); }, 200);
      return () => clearTimeout(t);
    }
    if (phase === 'target') { const t = setTimeout(() => bringUp(card2.current, exp.current), 200); return () => clearTimeout(t); }
    if (phase === 'end') {
      const t = setTimeout(() => { showEnd(card2.current, end.current, exp.current); if (fine()) focusQuiet(next.current); }, 260);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [phase]);

  function move(v) {
    if (phase === 'end') return;
    const w = phase === 'target' ? v : Math.max(v, STOP);
    setN(w);
    setLow((l) => Math.min(l, Math.max(w, STOP)));
    if (phase === 'explore' && w === STOP) setPhase('guess');
  }

  function verify1() {
    if (phase !== 'guess' || s1.st !== 'open') return;
    const g = last1.current;
    if (g && now() - g.at < AGAIN_MS && g.v === typed) return;
    last1.current = { at: now(), v: typed };
    const r = check1(it, typed);
    seq.current += 1;
    if (r.note) { setS1((s) => ({ ...s, note: { text: r.note, seq: seq.current } })); return; }
    if (r.ok) { setS1((s) => ({ ...s, st: 'done', msg: null, note: null })); setPhase('target'); return; }
    if (s1.tries + 1 === 3) showAt.current = now();
    setS1((s) => ({ ...s, tries: s.tries + 1, msg: { text: r.msg, seq: seq.current }, note: null }));
  }
  function show1() {
    if (s1.st !== 'open' || now() - showAt.current < AGAIN_MS) return;
    showAt.current = now();
    setS1((s) => ({ ...s, st: 'shown', msg: null, note: null }));
    setPhase('target');
  }
  function verify2() {
    if (phase !== 'target' || s2.st !== 'open') return;
    const g = last2.current;
    if (g && now() - g.at < AGAIN_MS && g.n === n) return;
    last2.current = { at: now(), n };
    const r = check2(it, n);
    seq.current += 1;
    if (r.ok) { endAt.current = now(); setS2((s) => ({ ...s, st: 'done', msg: null })); setPhase('end'); setCount((c) => c + 1); return; }
    if (s2.tries + 1 === 3) showAt.current = now();
    setS2((s) => ({ ...s, tries: s.tries + 1, msg: { text: r.msg, seq: seq.current } }));
  }
  function show2() {
    if (s2.st !== 'open' || now() - showAt.current < AGAIN_MS) return;
    endAt.current = now();
    setN(it.t);
    setS2((s) => ({ ...s, st: 'shown', msg: null }));
    setPhase('end');
  }
  function fresh() {
    endAt.current = now();
    setIt(deck.current());
    setRound((c) => c + 1);
    setN(NMAX); setLow(NMAX); setPhase('explore'); setTyped('');
    setS1({ st: 'open', tries: 0, msg: null, note: null }); setS2({ st: 'open', tries: 0, msg: null });
    last1.current = null; last2.current = null; showAt.current = -1e9;
    setTimeout(() => toPanel(top.current), 80);
  }

  const { b } = it;
  const known = (k) => k >= Math.max(low, STOP);
  const win = s2.st === 'done';
  const allRight = win && s1.st === 'done';

  return (
    <div className="pk pcz" ref={wrap} onKeyDown={(x) => { if (x.key === 'Enter' && x.repeat) x.preventDefault(); }}>
      <div className="card pk-card" ref={top}>
        <div className="pk-top">
          <span className="card-t pk-tag">{TEXT.title}</span>
          {count > 0 && <span className="pk-count">{countLine(count)}</span>}
        </div>
        <p className="pk-intro"><Glued text={TEXT.intro} /></p>
        <div key={round}>
          <p className="pk-q"><Glued text={TEXT.explore(b)} /></p>
          <div className="pcz-explore" ref={exp}>
            <p className="pk-read pcz-read" dir="ltr" aria-live="polite">
              {known(n) ? <M s={nb(row(b, n))} /> : <><M s={nb(`${pw(b, n)} =`)} /> <span className="pcz-q">?</span></>}
            </p>
            <div className="pcz-grid">
              <ol className="pcz-ladder" aria-label={TEXT.ladder}>
                {ROWS.map((k) => (
                  <li key={k} className={`pcz-row${k === n ? ' is-cur' : ''}${known(k) ? '' : ' is-hidden'}${k === 0 ? ' is-zero' : ''}`}>
                    <span className="pcz-p" dir="ltr"><M s={nb(pw(b, k))} /></span>
                    <span className="pcz-v" dir="ltr">{known(k) ? <M s={nb(`= ${fmt(val(b, k))}`)} /> : <>= <span className="pcz-q">?</span></>}</span>
                    {k > NMIN && <span className="pcz-step" dir="ltr" aria-hidden="true">÷{b}</span>}
                  </li>
                ))}
              </ol>
              <Picture b={b} n={n} known={known(n)} />
            </div>
            <div className="pk-sls pcz-sls">
              <Slider name="n" label={TEXT.slider} value={n} min={NMIN} max={NMAX} disabled={phase === 'end'} onChange={move} />
            </div>
          </div>

          {phase !== 'explore' && (
            <div ref={card1} className={`step-card pk-step-card pcz-s1${s1.st === 'done' ? ' done' : ''}${s1.st === 'shown' ? ' pk-was-shown' : ''}`}>
              <div className="step-label">{TEXT.label1}</div>
              <p className="pcz-ask"><Glued text={ask1(it)} /></p>
              {s1.st === 'open' ? (
                <>
                  <div className="pcz-in-row" data-kp-scope="">
                    <span className="pcz-in-pw" dir="ltr"><M s={nb(`${pw(b, it.g)} =`)} /></span>
                    <input
                      {...BOX} ref={inRef} value={typed} placeholder={TEXT.ph} aria-label={`${TEXT.label1} ${pw(b, it.g)}`}
                      className={`pcz-in${s1.msg ? ' bad' : ''}`}
                      onChange={(e) => { setTyped(e.target.value); if (s1.note) setS1((s) => ({ ...s, note: null })); }}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) verify1(); } }}
                    />
                    <button type="button" className="btn bp pk-check pcz-check1" data-kp-ok="" onClick={verify1}>{TEXT.check}</button>
                  </div>
                  {s1.tries >= 3 && <div className="center"><button type="button" className="btn pk-show" onClick={show1}>{TEXT.show}</button></div>}
                  {s1.note && <div key={`n${s1.note.seq}`} className="feedback-warn pk-warn" aria-live="polite">{s1.note.text}</div>}
                  {s1.msg && <div key={s1.msg.seq} ref={msgRef} className="fb err pk-fb" aria-live="polite"><Glued text={s1.msg.text} /></div>}
                </>
              ) : (
                <p className="pk-sub pcz-solved"><Glued text={`${s1.st === 'done' ? 'נכון: ' : 'התשובה: '}[[${row(b, it.g)}]]`} /></p>
              )}
            </div>
          )}

          {(phase === 'target' || phase === 'end') && (
            <div ref={card2} className={`step-card pk-step-card pcz-s2${s2.st === 'done' ? ' done' : ''}${s2.st === 'shown' ? ' pk-was-shown' : ''}`}>
              <div className="step-label">{TEXT.label2}</div>
              <p className="pcz-ask"><Glued text={ask2(it)} /></p>
              {s2.st === 'open' && (
                <div className={`pk-go${s2.tries >= 3 ? ' has-show' : ''}`}>
                  <button type="button" className="btn bp pk-check pcz-check2" onClick={verify2}>{TEXT.check}</button>
                  {s2.tries >= 3 && <button type="button" className="btn pk-show" onClick={show2}>{TEXT.show}</button>}
                </div>
              )}
              {s2.st === 'open' && s2.msg && <div key={s2.msg.seq} ref={msgRef} className="fb err pk-fb" aria-live="polite"><Glued text={s2.msg.text} /></div>}
              {s2.st !== 'open' && <p className="pk-sub pcz-solved"><Glued text={`${s2.st === 'done' ? 'נכון: ' : 'התשובה: '}[[${row(b, it.t)}]]`} /></p>}
            </div>
          )}
        </div>
      </div>

      {phase === 'end' && win && (
        <div className="banner pk-banner" ref={end}>
          <p className="pk-lesson"><Glued text={`${TEXT.win}${allRight ? ' שני הצעדים נכונים.' : ''} ${lesson(it)}`} /></p>
          <button type="button" className="btn bp pk-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {phase === 'end' && !win && (
        <div className="card pk-end" ref={end}>
          <p className="pk-lesson"><Glued text={lesson(it)} /></p>
          <div className="center"><button type="button" className="btn bp pk-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {phase !== 'end' && (
        <div className="center pk-skip">
          <button type="button" className="btn pk-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
