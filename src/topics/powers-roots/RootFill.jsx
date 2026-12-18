'use client';
/* "מה היה בפנים?" (qtypes pr-5-1-e): a chip of tab "תרגול נוסף" in chapter "5. הכל יחד" (no group)
   (src/components/MoreTab.jsx via ./more.jsx Ch5More; link ?ch=5. הכל יחד&sub=תרגול נוסף&type=pr-5-1-e).
   Two templates with a root and two missing exponents, each with its own tray 2 4 6 8 10 (./TileTemplate.jsx,
   shared with pr-3-3-f). ONE step-card "השלימו את המעריכים" (its .step-label names every stats row), ONE "בדיקה":
   both full = one try (one stats row): both true (by value, every filling counts) → step `done` + banner (one win);
   else the true one locks green, a wrong one turns red with its steps under it (a separate node, NOT counted) and a
   NEW short `fb err` counts the try. The win banner stays small (≤ 40 elements); "also right" sits in the step card. An empty place → a yellow note (not counted). 3 wrong → "הצגת התשובה" (end
   card, not counted). Double taps: the kit's window capture guard. Logic: ./root-fill.js.
   Styles: src/styles/qt-pr-5-1-e.css (prf-) + the tool (ptt-) + the kit (pk-). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-5-1-e.css';
import { AGAIN_MS, Glued, bringUp, countLine, fine, focusQuiet, now, showEnd, toPanel, useClickGuard } from './pow-kit';
import TileTemplate from './TileTemplate';
import { emptyAt, isFull, keyOf, placeValues, values } from './tile-template-core.js';
import { makeDeck, holds, note, lesson, TEXT } from './root-fill.js';

const blank = (c) => c.temps.map((t) => emptyAt(t.tiles));

export default function RootFill() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random);
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [ats, setAts] = useState(() => blank(it));
  const [lock, setLock] = useState([false, false]);
  const [bad, setBad] = useState([null, null]); // the wrong filling's note per template, until it is changed
  const [status, setStatus] = useState('open'); // open | done | end
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(null); // { kind: 'err' | 'warn', text, seq }
  const [count, setCount] = useState(0);
  const [built, setBuilt] = useState([null, null]); // the right filling of each template (for the closing line)
  const seq = useRef(0);
  const again = useRef(null);
  const lastCheck = useRef(-1e9);
  const showAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const wrap = useRef(null);
  const top = useRef(null);
  const stepRef = useRef(null);
  const msgRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  const vals = it.temps.map((t, k) => values(ats[k], t.tiles, 2));
  const live = vals.map(keyOf).join('|');

  const rules = useRef([
    ['.prf-check', () => now() - lastCheck.current < AGAIN_MS],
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

  function change(k, nx) {
    setAts((a) => a.map((x, j) => (j === k ? nx : x)));
    setBad((b) => b.map((x, j) => (j === k ? null : x)));
    if (msg && msg.kind === 'warn') setMsg(null);
  }

  function verify() {
    if (!open) return;
    lastCheck.current = now();
    if (again.current === live) { setBad(it.temps.map((t, k) => (lock[k] ? null : note(t, vals[k])))); return; } // the same fillings as the last wrong check: red again, not a new try
    if (!vals.every((v, k) => lock[k] || isFull(v))) { say('warn', TEXT.fill); return; }
    const ok = it.temps.map((t, k) => lock[k] || holds(t, vals[k]));
    setLock(ok);
    setBuilt((b) => b.map((x, k) => x || (ok[k] ? vals[k] : null)));
    if (ok.every(Boolean)) { setMsg(null); setBad([null, null]); endAt.current = now(); setStatus('done'); setCount((c) => c + 1); return; }
    again.current = live;
    if (tries + 1 === 3) showAt.current = now();
    setTries((x) => x + 1);
    setBad(it.temps.map((t, k) => (ok[k] ? null : note(t, vals[k]))));
    say('err', TEXT.wrong(ok.filter((x) => !x).length));
  }
  function show() {
    if (!open || tries < 3 || now() - showAt.current < AGAIN_MS) return;
    endAt.current = now();
    const sol = it.temps.map((t, k) => (lock[k] ? vals[k] : t.sols[0]));
    setAts(it.temps.map((t, k) => placeValues(t.tiles, sol[k])));
    setBuilt(sol); setBad([null, null]); setMsg(null);
    setStatus('end');
  }
  function fresh() {
    const c = deck.current();
    endAt.current = now();
    setIt(c); setRound((k) => k + 1);
    setAts(blank(c)); setLock([false, false]); setBad([null, null]); setBuilt([null, null]);
    setStatus('open'); setTries(0); setMsg(null);
    again.current = null; showAt.current = -1e9;
    setTimeout(() => toPanel(top.current), 80);
  }

  const done = status === 'done';
  const closing = done || status === 'end' ? lesson(it, built) : null;

  return (
    <div className="pk prf" ref={wrap} onKeyDown={(e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }}>
      <div className="card pk-card" ref={top}>
        <div className="pk-top">
          <span className="card-t pk-tag">{TEXT.title}</span>
          {count > 0 && <span className="pk-count">{countLine(count)}</span>}
        </div>
        <p className="pk-intro">{TEXT.intro}</p>
        <p className="prf-note"><Glued text={TEXT.note(it.v)} /></p>
        <div key={round}>
          <div ref={stepRef} className={`step-card pk-step-card prf-step${done ? ' done' : ''}${status === 'end' ? ' pk-was-shown' : ''}`}>
            <div className="step-label">{TEXT.label}</div>
            {it.temps.map((t, k) => {
              const st = done || lock[k] ? 'ok' : status === 'end' ? 'shown' : bad[k] ? 'bad' : '';
              return (
                <div key={k} className={`prf-eq${st ? ` is-${st}` : ''}`} data-fam={t.fam} data-t={t.T}>
                  <span className="prf-num" aria-hidden="true">{st === 'ok' ? '✓' : k + 1}</span>
                  <TileTemplate
                    tokens={t.toks} tiles={t.tiles} at={ats[k]} onChange={(nx) => change(k, nx)}
                    open={open && !lock[k]} state={st}
                    label={`${TEXT.label} ${k + 1}`} trayLabel={TEXT.tray}
                  />
                  {bad[k] && open && <p className="prf-why"><Glued text={bad[k]} /></p>}
                </div>
              );
            })}
            {done && closing[1] && <p className="prf-also"><Glued text={closing[1]} /></p>}
            {open && (
              <div className={`pk-go${tries >= 3 ? ' has-show' : ''}`}>
                <button type="button" className="btn bp pk-check prf-check" onClick={verify}>{TEXT.check}</button>
                {tries >= 3 && <button type="button" className="btn pk-show" onClick={show}>{TEXT.show}</button>}
              </div>
            )}
            {/* the counted message stays short; the steps of each wrong equality sit under it (not counted) */}
            {msg && open && msg.kind === 'err' && <div key={`m${msg.seq}`} ref={msgRef} className="fb err pk-fb prf-fb" aria-live="polite">{msg.text}</div>}
            {msg && open && msg.kind === 'warn' && <div key={`m${msg.seq}`} ref={msgRef} className="feedback-warn pk-warn" aria-live="polite">{msg.text}</div>}
          </div>
        </div>
      </div>

      {done && (
        /* the banner stays under 40 elements (mp-runtime skips a bigger added node, and then no win is counted):
           the win line + the rule only; the "also right" line sits in the step card */
        <div className="banner pk-banner" ref={end}>
          <p className="pk-lesson">{TEXT.win}</p>
          <p className="pk-lesson prf-ln"><Glued text={closing[0]} /></p>
          <button type="button" className="btn bp pk-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {status === 'end' && (
        <div className="card pk-end" ref={end}>
          {closing.map((ln, k) => <p className="pk-lesson prf-ln" key={k}><Glued text={ln} /></p>)}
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
