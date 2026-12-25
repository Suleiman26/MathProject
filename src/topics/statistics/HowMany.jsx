'use client';
/* "כמה הטלות צריך?" (qtypes st-4-1-f): a chip of tab "תרגול נוסף" in chapter "4. הסתברות: מאורע משלים ודו-שלבי"
   (no groups; list ./more.jsx; link …&type=st-4-1-f). Two own steps (frame kind 'own') and then the tree (fixes board #220):
   1. The guess: one number box (site keypad: data-kp-scope / data-kp-mode / data-kp-ok) + "זה הניחוש שלי". NOT checked:
      the card never gets a done / err class, so no stats row; a box that is not a whole number 1–50 → a yellow note.
   2. The slider 1..15 grows a bar chart (one column per number of throws, the current one in the accent), a dashed
      target line across the plot, its value only in the legend ABOVE the plot (never on the line); − / + (44px) and
      "בדיקה" (one stats row per check): right → "done"; wrong → a NEW fb err; 3 wrong → "הצגת התשובה" (the slider
      jumps to the answer, nothing sent). After it the slider stays live (to keep looking).
   3. Number steps (frame kind 'num') with one tree that grows (./GrowTree.jsx, drawn only in the step that is open or last):
      one throw, two throws (never, at least once), n throws (never, at least once). "הראו לי את הדרך" from the start.
   Double taps: "בדיקה" again within 400ms at the same value = the same try; "הצגת התשובה" ignores taps for 400ms after
   it appears (window capture listener: mp-runtime listens on the document in the capture phase). Held Enter = one.
   Frame: ./more-run.jsx. Logic: ./how-many.js. Styles: src/styles/qt-st-4-1-f.css (shn-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-st-4-1-f.css';
import StepRun, { RUN_TEXT } from './more-run';
import { Glued, bringUp, now, fine, AGAIN_MS } from './more-ui';
import { M } from '../new/rich';
import GrowTree from './GrowTree';
import { onceCheck } from './once-check';
import { makeDeck, TEXT, TREE, P, Q, N, prob, above, story, question, treeSteps, treeAsk, treeRows, treeCheck, treeSolved, yesName, noName, guessAsk, readGuess, guessNote, guessLine, readout, checkN, solvedLines, lesson, tText, tDec } from './how-many';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const share = (a, n) => { const p = prob(a, n); return Number((p.num * 10000n) / p.den) / 10000; };
const pct = (x) => `${Math.max(0, Math.min(100, x * 100))}%`;

function GuessStep({ it, onEnd, guess }) {
  const [v, setV] = useState('');
  const [note, setNote] = useState(false);
  const [g, setG] = useState(null);
  const inp = useRef(null);
  function go() {
    if (g !== null) return;
    if (!String(v).trim()) return;
    const x = readGuess(v);
    if (x === null) { setNote(true); if (fine() && inp.current) { try { inp.current.focus({ preventScroll: true }); inp.current.select(); } catch (e) {} } return; }
    guess.current = x;
    setG(x); onEnd('done');
  }
  return (
    <div className="step-card shn-guess">
      <div className="step-label shn-label">{TEXT.label1}</div>
      {g === null ? (
        <div className="shn-gask" data-kp-scope="">
          <p className="srn-ask"><Glued text={guessAsk} /></p>
          <div className="shn-grow">
            <input
              {...BOX} ref={inp} value={v} maxLength={3} className="stn-in shn-gin" aria-label={TEXT.guessName} data-kp-mode="num"
              onChange={(e) => { setV(e.target.value); if (note) setNote(false); }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) go(); } }}
            />
            <span className="shn-gunit">הטלות</span>
          </div>
          <div className="shn-go"><button type="button" className="btn bp shn-mine" data-kp-ok="" onClick={go}>{TEXT.mine}</button></div>
          {note && <div className="feedback-warn shn-note"><Glued text={guessNote} /></div>}
        </div>
      ) : (
        <p className="shn-gline"><Glued text={guessLine(g)} /></p>
      )}
    </div>
  );
}

function Chart({ it, n, over }) {
  return (
    <div className="shn-chart">
      <div className="shn-legend">
        <span className="shn-key is-now" aria-live="polite"><i aria-hidden="true" /><span><Glued text={readout(it, n)} /></span></span>
        <span className="shn-key is-goal"><i aria-hidden="true" /><span><Glued text={`המטרה: יותר מ-[[${tText(it)} = ${tDec(it)}]]`} /></span></span>
      </div>
      <div className="shn-plot" dir="ltr" aria-hidden="true">
        {Array.from({ length: N }, (_, k) => k + 1).map((k) => (
          <div key={k} className="shn-slot">
            {k <= n && (
              <div className={`shn-bar${k === n ? ' is-now' : ''}${over && above(it.a, k, it.tn, it.td) ? ' is-over' : ''}`}
                style={{ height: pct(share(it.a, k)) }} />
            )}
          </div>
        ))}
        <div className="shn-line" style={{ bottom: pct(it.tn / it.td) }} />
      </div>
      <div className="shn-nums" dir="ltr" aria-hidden="true">
        {Array.from({ length: N }, (_, k) => k + 1).map((k) => <span key={k} className={k === n ? 'is-now' : ''}>{k === n || k === 1 || k % 5 === 0 ? k : ''}</span>)}
      </div>
      <p className="shn-axis">מספר ההטלות</p>
    </div>
  );
}

function SliderStep({ it, onEnd, guess }) {
  const [n, setN] = useState(1);
  const [status, setStatus] = useState('open');
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(null);
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const nNow = useRef(n);
  const wrap = useRef(null);
  const msgRef = useRef(null);
  nNow.current = n;

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.shn-check, .shn-show');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const k = now();
      const g = again.current;
      const block = t.classList.contains('shn-check') ? !!g && k - g.at < AGAIN_MS && g.n === nNow.current : k - showAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, wrap.current), 160);
    return () => clearTimeout(t);
  }, [msg]);

  const set = (v) => { setN(Math.max(1, Math.min(N, v))); if (msg && status === 'open') setMsg(null); };
  function verify() {
    if (status !== 'open') return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.n === n) return;
    const r = checkN(it, n);
    if (r.ok) { setMsg(null); setStatus('done'); onEnd('done'); return; }
    again.current = { at: now(), n };
    if (tries + 1 === 3) showAt.current = now();
    setTries((x) => x + 1);
    seq.current += 1;
    setMsg({ text: r.msg, seq: seq.current });
  }
  function show() {
    if (status !== 'open' || now() - showAt.current < AGAIN_MS) return;
    setN(it.ans); setMsg(null); setStatus('shown'); onEnd('shown');
  }
  const open = status === 'open';
  return (
    <div className={`step-card shn-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' shn-was-shown' : ''}`} ref={wrap}>
      <div className="step-label shn-label">{TEXT.label2}</div>
      {open && <p className="srn-ask">הזיזו את המחוון ועצרו במספר ההטלות הקטן ביותר שבו העמודה עוברת את הקו.</p>}
      <Chart it={it} n={n} over={!open} />
      <div className="shn-ctl">
        <label className="shn-name" htmlFor={`shn-r-${it.key}`}>מספר ההטלות: <M s={String(n)} /></label>
        <div className="shn-row" dir="ltr">
          <button type="button" className="btn shn-nudge" aria-label="הטלה אחת פחות" onClick={() => set(n - 1)} disabled={n <= 1}>−</button>
          <input
            id={`shn-r-${it.key}`} type="range" className="shn-range" min={1} max={N} step={1} value={n}
            style={{ '--shn-p': pct((n - 1) / (N - 1)) }}
            onChange={(e) => set(Number(e.target.value))}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) verify(); } }}
          />
          <button type="button" className="btn shn-nudge" aria-label="עוד הטלה" onClick={() => set(n + 1)} disabled={n >= N}>+</button>
        </div>
      </div>
      {open && (
        <div className="shn-go">
          <button type="button" className="btn bp shn-check" onClick={verify}>{RUN_TEXT.check}</button>
          {tries >= 3 && <button type="button" className="btn shn-show" onClick={show}>{RUN_TEXT.show}</button>}
        </div>
      )}
      {msg && <div key={msg.seq} ref={msgRef} className="fb err shn-fb"><Glued text={msg.text} /></div>}
      {!open && (
        <div className="stn-solved shn-solved">
          {status === 'done' && <span className="stn-tick" aria-hidden="true">✓</span>}
          {solvedLines(it, guess.current).map((l, i) => <p className="srn-solved-ln" key={i}><Glued text={l} /></p>)}
        </div>
      )}
    </div>
  );
}

export default function HowMany() {
  return <StepRun makeDeck={makeDeck} cls="shn" view={View} />;
}
/* what the tree shows in each step */
const DRAW = {
  one: (it, open) => ({ rows: 1, gaps: open }),
  two: () => ({ rows: 2, path: 'none' }),
  some: () => ({ rows: 2, path: 'some' }),
  many: (it) => ({ rows: 2, last: it.ans, path: 'none' }),
  end: (it) => ({ rows: 2, last: it.ans, path: 'some' }),
};
function View(it, st) {
  const ks = treeSteps(it);
  return {
    title: TEXT.title,
    follow: true,
    head: (
      <>
        <p className="srn-story"><Glued text={story(it)} /></p>
        <p className="srn-q"><Glued text={question(it)} /></p>
      </>
    ),
    steps: [
      { kind: 'own', Comp: GuessHolder, props: { it, part: 1 } },
      { kind: 'own', Comp: GuessHolder, props: { it, part: 2 } },
      ...ks.map((k, i) => {
        const open = st[i + 2] === undefined;
        return {
          kind: 'num', label: TREE[k], rows: treeRows(it, k), check: (v) => onceCheck(it, k, v, (x) => treeCheck(it, k, x)),
          showAfter: 0, showText: TREE.way,
          intro: (open || i === ks.length - 1) ? (
            <div className="shn-treebox">
              <p className="srn-q"><Glued text={treeAsk(it, k)} /></p>
              <GrowTree p={P(it)} q={Q(it)} yes={yesName(it)} no={noName(it)} {...DRAW[k](it, open)} />
            </div>
          ) : null,
          solved: treeSolved(it, k).map((l, j) => <p className="srn-solved-ln" key={j}><Glued text={l} /></p>),
        };
      }),
    ],
    lesson: lesson(it),
  };
}
/* one guess store per card (the card object itself is the key), shared by both steps */
const guesses = new WeakMap();
function GuessHolder({ it, part, onEnd }) {
  if (!guesses.has(it)) guesses.set(it, { current: null });
  const g = guesses.get(it);
  return part === 1 ? <GuessStep it={it} onEnd={onEnd} guess={g} /> : <SliderStep it={it} onEnd={onEnd} guess={g} />;
}
