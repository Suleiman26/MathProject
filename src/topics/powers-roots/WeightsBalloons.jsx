'use client';
/* "משקולות ובלונים" (qtypes pr-3-6-d): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ו. חזקה שלילית"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-6-d).
   An exponent balance (./ExpBalance.jsx, shared with pr-3-4-e): a weight is x (it pulls the pan down), a balloon is
   x⁻¹ (it lifts it). The right pan holds the target power; the left pan a given power, and the student adds weights
   and balloons to it (− / + for each, 0–10). LIVE: the beam tilts by the difference after every tap and each pan
   shows its running exponent total. ONE step-card (its .step-label names every stats row). "בדיקה" = one try (one
   stats row), checked by value (any mix with the right total): right → step `done` + banner (one win); wrong → a NEW
   short `fb err` (the real totals). Nothing added → a yellow note (not counted); unchanged since the last wrong check
   → "בדיקה" disabled. No text box (no keypad). Double taps: window capture guard.
   Logic: ./weights-balloons.js. Styles: src/styles/qt-pr-3-6-d.css (pwb-) + the balance (peb-) + the kit (pk-). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-3-6-d.css';
import { M } from '../new/rich';
import { AGAIN_MS, Glued, bringUp, countLine, fine, focusQuiet, nb, now, showEnd, toPanel, useClickGuard } from './pow-kit';
import ExpBalance, { Balloon, Unit } from './ExpBalance';
import { num } from './exp-balance-core.js';
import { MAX_ADD, judge, leftExpr, leftSum, leftTotal, makeDeck, panWords, rightExpr, TEXT } from './weights-balloons.js';

/** what lies on a pan: balloons above (−), unit weights on the dish (+); `fresh` = the kind added last */
function Load({ given, w = 0, b = 0, fresh = null }) {
  const units = Math.max(given, 0) + w;
  const balls = Math.max(-given, 0) + b;
  return (
    <>
      <span className="peb-lift">{Array.from({ length: balls }, (_, i) => <Balloon key={i} fresh={fresh === 'b' && i === balls - 1} />)}</span>
      <span className="peb-sink">{Array.from({ length: units }, (_, i) => <Unit key={i} fresh={fresh === 'w' && i === units - 1} />)}</span>
    </>
  );
}

function Foot({ expr, sum }) {
  return (
    <>
      <M s={nb(expr)} />
      <span className="pwb-sum"><span className="pwb-sum-l">{TEXT.total}</span><M s={nb(sum)} /></span>
    </>
  );
}

function Counter({ kind, name, one, value, onStep, disabled }) {
  return (
    <div className={`pwb-grp pwb-grp-${kind}`}>
      <span className="pwb-gname">{kind === 'w' ? <Unit /> : <Balloon />}{name}</span>
      <div className="pwb-row" dir="ltr">
        <button type="button" className="pwb-pm" onClick={() => onStep(-1)} disabled={disabled || value <= 0} aria-label={`להוריד ${one}`}>−</button>
        <span className="pwb-n" aria-live="polite" aria-label={`${name}: ${value}`}>{value}</span>
        <button type="button" className="pwb-pm" onClick={() => onStep(1)} disabled={disabled || value >= MAX_ADD} aria-label={`להוסיף ${one}`}>+</button>
      </div>
    </div>
  );
}

export default function WeightsBalloons() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random);
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [w, setW] = useState(0);
  const [b, setB] = useState(0);
  const [fresh, setFresh] = useState(null);
  const [checked, setChecked] = useState(null); // { w, b, ok } of the last check
  const [done, setDone] = useState(false);
  const [msg, setMsg] = useState(null);
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const lastCheck = useRef(-1e9);
  const endAt = useRef(-1e9);
  const wrap = useRef(null);
  const top = useRef(null);
  const stepRef = useRef(null);
  const msgRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);

  const rules = useRef([
    ['.pwb-check', () => now() - lastCheck.current < AGAIN_MS],
    ['.pk-next, .pk-other', () => now() - endAt.current < AGAIN_MS],
  ]);
  useClickGuard(wrap, rules);

  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, stepRef.current), 160);
    return () => clearTimeout(t);
  }, [msg]);
  useEffect(() => {
    if (!done) return undefined;
    const t = setTimeout(() => { showEnd(stepRef.current, end.current, stepRef.current); if (fine()) focusQuiet(next.current); }, 260);
    return () => clearTimeout(t);
  }, [done]);

  const say = (kind, text) => { seq.current += 1; setMsg({ kind, text, seq: seq.current }); };

  function step(kind, d) {
    if (done) return;
    const cur = kind === 'w' ? w : b;
    const nv = Math.min(MAX_ADD, Math.max(0, cur + d));
    if (nv === cur) return;
    if (kind === 'w') setW(nv); else setB(nv);
    setFresh(d > 0 ? kind : null);
    if (msg) setMsg(null);
  }

  function verify() {
    if (done) return;
    lastCheck.current = now();
    const r = judge(it, w, b);
    if (!r) { say('warn', TEXT.first); return; }
    if (checked && checked.w === w && checked.b === b && !checked.ok) return; // nothing changed (the button is disabled)
    setChecked({ w, b, ok: r.ok });
    if (r.ok) { setMsg(null); endAt.current = now(); setDone(true); setCount((c) => c + 1); return; }
    say('err', r.msg);
  }
  function fresh_() {
    const c = deck.current();
    endAt.current = now();
    setIt(c); setRound((k) => k + 1);
    setW(0); setB(0); setFresh(null); setChecked(null); setDone(false); setMsg(null);
    setTimeout(() => toPanel(top.current), 80);
  }

  const L = leftTotal(it, w, b);
  const diff = L - it.t;
  const same = !!(checked && !checked.ok && checked.w === w && checked.b === b);
  const tone = done ? 'good' : same ? 'tip' : '';
  const label = `הכף השמאלית: ${panWords(it.g)}${w ? `, ועוד ${panWords(w)}` : ''}${b ? `, ועוד ${panWords(-b)}` : ''}, מעריך ${num(L)}. הכף הימנית: ${panWords(it.t)}, מעריך ${num(it.t)}`;
  const win = done ? judge(it, w, b) : null;

  return (
    <div className="pk pwb" ref={wrap} onKeyDown={(e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }}>
      <div className="card pk-card" ref={top}>
        <div className="pk-top">
          <span className="card-t pk-tag">{TEXT.title}</span>
          {count > 0 && <span className="pk-count">{countLine(count)}</span>}
        </div>
        <p className="pk-intro">{TEXT.intro}</p>
        <div className="pwb-key">
          <span className="pwb-kchip"><Unit />{TEXT.weight} = <M s={it.v} /></span>
          <span className="pwb-kchip"><Balloon />{TEXT.balloon} = <M s={`${it.v}^{−1}`} /></span>
        </div>
        <div key={round}>
          <div ref={stepRef} className={`step-card pk-step-card pwb-step${done ? ' done' : ''}`}>
            <div className="step-label">{TEXT.label}</div>
            <ExpBalance
              diff={diff} tone={tone} label={label}
              left={<Load given={it.g} w={w} b={b} fresh={fresh} />}
              right={<Load given={it.t} />}
              leftFoot={<Foot expr={leftExpr(it, w, b)} sum={leftSum(it, w, b)} />}
              rightFoot={<Foot expr={rightExpr(it)} sum={num(it.t)} />}
            />
            <div className="pwb-ctl">
              <Counter kind="w" name={TEXT.weights} one={TEXT.weight} value={w} onStep={(d) => step('w', d)} disabled={done} />
              <Counter kind="b" name={TEXT.balloons} one={TEXT.balloon} value={b} onStep={(d) => step('b', d)} disabled={done} />
            </div>
            {!done && (
              <div className="pk-go">
                <button type="button" className="btn bp pk-check pwb-check" onClick={verify} disabled={same}>{TEXT.check}</button>
              </div>
            )}
            {/* the counted message: one short line (mp-runtime skips an added node with more than 40 elements) */}
            {msg && !done && msg.kind !== 'warn' && (
              <div key={`m${msg.seq}`} ref={msgRef} className={`fb ${msg.kind} pk-fb pwb-fb`} aria-live="polite"><Glued text={msg.text} /></div>
            )}
            {msg && !done && msg.kind === 'warn' && <div key={`m${msg.seq}`} ref={msgRef} className="feedback-warn pk-warn" aria-live="polite">{msg.text}</div>}
          </div>
        </div>
      </div>

      {done && win && (
        <div className="banner pk-banner" ref={end}>
          <p className="pk-lesson"><Glued text={`${TEXT.win} ${win.msg}`} /></p>
          <p className="pk-lesson">{TEXT.lesson}</p>
          <button type="button" className="btn bp pk-next" ref={next} onClick={fresh_}>{TEXT.next}</button>
        </div>
      )}
      {!done && (
        <div className="center pk-skip">
          <button type="button" className="btn pk-other" onClick={fresh_}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
