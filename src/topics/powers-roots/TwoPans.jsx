'use client';
/* "מאזניים של שני צדדים" (qtypes pr-3-4-e): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ד. חילוק"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-4-e).
   An exponent balance (./ExpBalance.jsx, shared with pr-3-6-d): each pan an expression of the same base, iron
   weights with their power; a divided power is a ghost lifted off its pan; one weight is a dashed "?".
   The student picks its exponent (tiles 1–12). The beam is HELD LEVEL while picking; "בדיקה" releases it and it
   tilts by the real difference, so the beam never gives the answer away. ONE step-card (its .step-label names
   every stats row). A check with a pick = one try (one stats row): right → step `done` + banner (one win);
   wrong → a NEW short `fb err` (the real sum on both pans). No pick → a yellow note (not counted). The same pick
   again → "בדיקה" is disabled until the pick changes; a new pick re-locks the beam and clears the message.
   3 wrong → "הצגת התשובה" (end card, not counted). No text box (no keypad). Double taps: window capture guard.
   Logic: ./two-pans.js. Styles: src/styles/qt-pr-3-4-e.css (ptp-) + the balance (peb-) + the kit (pk-). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-3-4-e.css';
import { M } from '../new/rich';
import { AGAIN_MS, Glued, bringUp, countLine, fine, focusQuiet, now, showEnd, toPanel, useClickGuard } from './pow-kit';
import ExpBalance, { Weight } from './ExpBalance';
import { pw } from './exp-balance-core.js';
import { PICKS, answerLine, exprOf, judge, makeDeck, TEXT } from './two-pans.js';

/** a pan's expression under it, the missing power in the accent colour */
function PanLine({ terms, v, q, pick }) {
  return (
    <span className="ptp-ex">
      {terms.map((t, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="ptp-op">{t.op}</span>}
          <span className={i === q ? 'ptp-miss' : undefined}><M s={i === q ? (pick === null ? `${v}^{?}` : pw(v, pick)) : pw(v, t.e)} /></span>
        </React.Fragment>
      ))}
    </span>
  );
}

export default function TwoPans() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random);
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [pick, setPick] = useState(null);
  const [checked, setChecked] = useState(null); // { pick, ok, diff } of the last check
  const [status, setStatus] = useState('open'); // open | done | end
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(null);
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const lastCheck = useRef(-1e9);
  const showAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const wrap = useRef(null);
  const top = useRef(null);
  const stepRef = useRef(null);
  const msgRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);

  const rules = useRef([
    ['.ptp-check', () => now() - lastCheck.current < AGAIN_MS],
    ['.pk-show', () => now() - showAt.current < AGAIN_MS],
    ['.pk-next, .pk-other', () => now() - endAt.current < AGAIN_MS],
  ]);
  useClickGuard(wrap, rules);

  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, stepRef.current), 160);
    return () => clearTimeout(t);
  }, [msg]);
  useEffect(() => {
    if (status === 'open') return undefined;
    const t = setTimeout(() => { showEnd(stepRef.current, end.current, stepRef.current); if (fine()) focusQuiet(next.current); }, 260);
    return () => clearTimeout(t);
  }, [status]);

  const open = status === 'open';
  const say = (kind, text) => { seq.current += 1; setMsg({ kind, text, seq: seq.current }); };

  function choose(n) {
    if (!open) return;
    setPick(n);
    if (checked && checked.pick !== n) setChecked(null); // the beam is held level again
    if (msg) setMsg(null);
  }

  function verify() {
    if (!open) return;
    lastCheck.current = now();
    if (pick === null) { say('warn', TEXT.first); return; }
    if (checked && checked.pick === pick) return; // the same pick again: nothing new (the button is disabled)
    const r = judge(it, pick);
    setChecked({ pick, ok: r.ok, diff: r.diff });
    if (r.ok) {
      setMsg(null); endAt.current = now(); setStatus('done'); setCount((c) => c + 1);
      return;
    }
    if (tries + 1 === 3) showAt.current = now();
    setTries((x) => x + 1);
    say('err', r.msg);
  }
  function show() {
    if (!open || tries < 3 || now() - showAt.current < AGAIN_MS) return;
    endAt.current = now();
    setPick(it.ans); setChecked({ pick: it.ans, ok: true, diff: 0 }); setMsg(null);
    setStatus('end');
  }
  function fresh() {
    const c = deck.current();
    endAt.current = now();
    setIt(c); setRound((k) => k + 1);
    setPick(null); setChecked(null); setStatus('open'); setTries(0); setMsg(null);
    showAt.current = -1e9;
    setTimeout(() => toPanel(top.current), 80);
  }

  const done = status === 'done';
  const live = checked && checked.pick === pick ? checked : null;
  const diff = live ? live.diff : null;
  const tone = done ? 'good' : live && !live.ok ? 'tip' : '';
  const same = !!(live && !live.ok);
  const load = (s) => it.pans[s].map((t, i) => {
    const isQ = s === it.side && i === it.q;
    return (
      <Weight key={isQ ? `q${pick}` : i} out={t.op === '÷'} q={isQ} picked={isQ && pick !== null}>
        <M s={isQ ? (pick === null ? '?' : pw(it.v, pick)) : pw(it.v, t.e)} />
      </Weight>
    );
  });
  const label = `${TEXT.left}: ${exprOf(it.pans[0], it.v, it.side === 0 ? it.q : -1, pick)}. ${TEXT.right}: ${exprOf(it.pans[1], it.v, it.side === 1 ? it.q : -1, pick)}`;
  const lineOf = (s) => <PanLine terms={it.pans[s]} v={it.v} q={s === it.side ? it.q : -1} pick={pick} />;

  return (
    <div className="pk ptp" ref={wrap} onKeyDown={(e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }}>
      <div className="card pk-card" ref={top}>
        <div className="pk-top">
          <span className="card-t pk-tag">{TEXT.title}</span>
          {count > 0 && <span className="pk-count">{countLine(count)}</span>}
        </div>
        <p className="pk-intro">{TEXT.intro}</p>
        <div key={round}>
          <div ref={stepRef} className={`step-card pk-step-card ptp-step${done ? ' done' : ''}${status === 'end' ? ' pk-was-shown' : ''}`}>
            <div className="step-label">{TEXT.label}</div>
            <ExpBalance diff={diff} tone={tone} left={load(0)} right={load(1)} leftFoot={lineOf(0)} rightFoot={lineOf(1)} label={label} />
            <p className="ptp-ask" id={`ptp-ask-${round}`}>{TEXT.pick}</p>
            <div className="ptp-picks" role="group" aria-labelledby={`ptp-ask-${round}`} dir="ltr">
              {PICKS.map((n) => (
                <button key={n} type="button" className={`ptp-n${pick === n ? ' is-on' : ''}`} aria-pressed={pick === n} disabled={!open} onClick={() => choose(n)}>
                  {n}
                </button>
              ))}
            </div>
            {open && (
              <div className={`pk-go${tries >= 3 ? ' has-show' : ''}`}>
                <button type="button" className="btn bp pk-check ptp-check" onClick={verify} disabled={same}>{TEXT.check}</button>
                {tries >= 3 && <button type="button" className="btn pk-show" onClick={show}>{TEXT.show}</button>}
              </div>
            )}
            {/* the counted message: one short line (mp-runtime skips an added node with more than 40 elements) */}
            {msg && open && msg.kind !== 'warn' && (
              <div key={`m${msg.seq}`} ref={msgRef} className={`fb ${msg.kind} pk-fb ptp-fb`} aria-live="polite"><Glued text={msg.text} /></div>
            )}
            {msg && open && msg.kind === 'warn' && <div key={`m${msg.seq}`} ref={msgRef} className="feedback-warn pk-warn" aria-live="polite">{msg.text}</div>}
          </div>
        </div>
      </div>

      {done && (
        <div className="banner pk-banner" ref={end}>
          <p className="pk-lesson"><Glued text={`${TEXT.win} ${judge(it, it.ans).msg}`} /></p>
          <button type="button" className="btn bp pk-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {status === 'end' && (
        <div className="card pk-end" ref={end}>
          <p className="pk-lesson"><Glued text={answerLine(it)} /></p>
          <div className="center"><button type="button" className="btn bp pk-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {open && (
        <div className="center pk-skip">
          <button type="button" className="btn pk-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}

