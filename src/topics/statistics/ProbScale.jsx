'use client';
/* "סולם הסיכויים" (qtypes st-3-1-f): a chip of tab "תרגול נוסף" in chapter "3. הסתברות" (no groups; list ./more.jsx;
   link ?ch=3. הסתברות&sub=תרגול נוסף&type=st-3-1-f). ONE own step (frame kind 'own'): a vertical ladder 0 → 1 in
   sixths (each rung one full-width button, ≥48px; the fraction + word on one side of the rail, the placed event
   numbers on the other, never on the rail) and five numbered event cards. Tap a card, then a rung (the next unplaced
   card is chosen by itself). "בדיקה" with all five placed = one stats row: all right → the step-card turns "done"
   (+ banner); else the wrong cards and pins turn red, the right ones lock green, a NEW fb err holds a hint per wrong
   event. Not all placed / a rung before a card → a yellow note (not counted). 3 wrong → "הצגת התשובה".
   Double taps: "בדיקה" again within 400ms with the same places = the same try; "הצגת התשובה" ignores taps for 400ms
   after it appears (window capture listener). Frame: ./more-run.jsx. Logic: ./prob-scale.js.
   Styles: src/styles/qt-st-3-1-f.css (ssl-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-st-3-1-f.css';
import StepRun, { RUN_TEXT } from './more-run';
import { Glued, bringUp, now, AGAIN_MS } from './more-ui';
import { M } from '../new/rich';
import { makeDeck, check, fr6, frEq, WORDS, TEXT, lesson } from './prob-scale';

const RUNGS = [6, 5, 4, 3, 2, 1, 0];
const rungName = (k) => (k === 0 ? '0' : k === 6 ? '1' : `${k} שישיות`);

function LadderStep({ it, onEnd }) {
  const n = it.evs.length;
  const [placed, setPlaced] = useState(() => Array(n).fill(null));
  const [sel, setSel] = useState(0);
  const [lock, setLock] = useState(() => Array(n).fill(false));
  const [bad, setBad] = useState(() => Array(n).fill(false));
  const [status, setStatus] = useState('open');
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(null); // { kind: 'err' | 'warn', lines, seq }
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const live = useRef('');
  const wrap = useRef(null);
  const msgRef = useRef(null);
  live.current = placed.join('|');

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.ssl-check, .ssl-show');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const k = now(), g = again.current;
      const block = t.classList.contains('ssl-check') ? !!g && k - g.at < AGAIN_MS && g.v === live.current : k - showAt.current < AGAIN_MS;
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

  const open = status === 'open';
  const say = (kind, lines) => { seq.current += 1; setMsg({ kind, lines, seq: seq.current }); };
  function choose(i) { if (open && !lock[i]) { setSel(i); if (msg && msg.kind === 'warn') setMsg(null); } }
  function place(k) {
    if (!open) return;
    if (sel === null) { say('warn', [TEXT.pickFirst]); return; }
    const p = placed.slice(); p[sel] = k;
    setPlaced(p);
    setBad((b) => b.map((x, i) => (i === sel ? false : x)));
    if (msg && msg.kind === 'warn') setMsg(null);
    let nx = null;
    for (let d = 1; d <= n; d++) { const j = (sel + d) % n; if (p[j] === null && !lock[j]) { nx = j; break; } }
    setSel(nx);
  }
  function verify() {
    if (!open) return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === live.current) return;
    if (placed.some((x) => x === null)) { say('warn', [TEXT.all]); setSel(placed.findIndex((x) => x === null)); return; }
    const r = check(it, placed);
    setLock(r.ok);
    if (r.ok.every(Boolean)) { setMsg(null); setSel(null); setStatus('done'); onEnd('done'); return; }
    again.current = { at: now(), v: live.current };
    if (tries + 1 === 3) showAt.current = now();
    setTries((x) => x + 1);
    setBad(r.ok.map((x) => !x));
    setSel(r.ok.findIndex((x) => !x));
    say('err', r.msgs);
  }
  function show() {
    if (!open || now() - showAt.current < AGAIN_MS) return;
    setPlaced(it.evs.map((e) => e.k)); setBad(Array(n).fill(false)); setSel(null); setMsg(null);
    setStatus('shown'); onEnd('shown');
  }
  const state = (i) => (status === 'done' || lock[i] ? ' is-ok' : bad[i] ? ' is-bad' : '') + (open && sel === i ? ' is-sel' : '');

  return (
    <div className={`step-card ssl-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' stn-was-shown' : ''}`} ref={wrap}>
      <div className="step-label ssl-label">{TEXT.label}</div>
      <div className={`ssl-body${open && sel !== null ? ' is-placing' : ''}`}>
        <div className="ssl-side">
        {open && (
          <p className="ssl-now" aria-live="polite">
            {sel !== null ? (
              <><span className="ssl-pin is-sel">{sel + 1}</span><span>{TEXT.where} <b><Glued text={it.evs[sel].text} /></b></span></>
            ) : <span>{TEXT.ready}</span>}
          </p>
        )}
        <div className="ssl-ladder" role="group" aria-label="סולם ההסתברות, מ-0 עד 1">
          {RUNGS.map((k) => (
            <button
              type="button" key={k} className={`ssl-rung${k === 0 ? ' is-low' : ''}${k === 6 ? ' is-top' : ''}`} disabled={!open}
              onClick={() => place(k)} aria-label={`הסתברות ${rungName(k)}`}
            >
              <span className="ssl-val" dir="ltr"><M s={fr6(k)} /></span>
              <span className="ssl-word">{WORDS[k] || ''}</span>
              <span className="ssl-rail" aria-hidden="true"><i /></span>
              <span className="ssl-pins" dir="ltr">
                {placed.map((p, i) => (p === k ? <span key={i} className={`ssl-pin${state(i)}`}>{i + 1}</span> : null))}
              </span>
            </button>
          ))}
        </div>
        </div>
        <ol className="ssl-cards">
          {it.evs.map((e, i) => (
            <li key={e.id}>
              <button type="button" className={`ssl-card${state(i)}`} disabled={!open || lock[i]} onClick={() => choose(i)} aria-pressed={open && sel === i}>
                <span className="ssl-num">{i + 1}</span>
                <span className="ssl-text"><Glued text={e.text} /></span>
                <span className={`ssl-at${placed[i] === null ? ' is-empty' : ''}`} dir="ltr">
                  {placed[i] === null ? '?' : <M s={open ? fr6(placed[i]) : frEq(placed[i])} />}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      {open && (
        <div className={`stn-go${tries >= 3 ? ' has-show' : ''}`}>
          <button type="button" className="btn bp stn-check ssl-check" onClick={verify}>{RUN_TEXT.check}</button>
          {tries >= 3 && <button type="button" className="btn stn-show ssl-show" onClick={show}>{RUN_TEXT.show}</button>}
        </div>
      )}
      {msg && (
        <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err stn-fb' : 'feedback-warn stn-warn'}>
          {msg.lines.map((ln, k) => <p className="stn-fb-ln" key={k}><Glued text={ln} /></p>)}
        </div>
      )}
      {status === 'done' && <div className="stn-solved ssl-solved"><span className="stn-tick" aria-hidden="true">✓</span><p className="srn-solved-ln">כל המאורעות במקום.</p></div>}
    </div>
  );
}

export default function ProbScale() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="ssl"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-story"><Glued text={TEXT.head} /></p>,
        steps: [{ kind: 'own', Comp: LadderStep, props: { it } }],
        lesson,
      })}
    />
  );
}
