'use client';
/* "מה היה בסוגריים?" (qtypes pr-3-3-f): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ג. חזקה עם מקדם"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-3-f).
   The result (64x⁶ =) and the template (□x^□)^□ with a tray of number tiles (./TileTemplate.jsx, shared with
   pr-5-1-e). ONE step-card "מצאו את כל הדרכים" (its .step-label names every stats row). Above the template a row of
   way-cards (found ways lock in green). "בדיקה" with all three places full = one try (one stats row):
   a new way → a NEW `fb ok` and the template empties; the last way → step `done` + banner (one win);
   wrong → a NEW `fb err` (one short line with the real value); a way found before / an empty place → a yellow note
   (not counted). 3 wrong → "הצגת הדרכים" (end card, not counted). Double taps: the kit's window capture guard.
   Logic: ./bracket-ways.js. Styles: src/styles/qt-pr-3-3-f.css (pbw-) + the tool (ptt-) + the kit (pk-). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-3-3-f.css';
import { M } from '../new/rich';
import { AGAIN_MS, Glued, bringUp, countLine, fine, focusQuiet, nb, now, showEnd, toPanel, useClickGuard } from './pow-kit';
import TileTemplate from './TileTemplate';
import { emptyAt, isFull, keyOf, values } from './tile-template-core.js';
import { makeDeck, judge, expr, lesson, TEXT } from './bracket-ways.js';

export default function BracketWays() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random);
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [at, setAt] = useState(() => emptyAt(it.tiles));
  const [found, setFound] = useState([]); // outer exponents found, in order
  const [bad, setBad] = useState(false);
  const [status, setStatus] = useState('open'); // open | done | end
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(null); // { kind: 'ok' | 'err' | 'warn', text, seq }
  const [count, setCount] = useState(0);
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
  const vals = values(at, it.tiles, 3);

  const rules = useRef([
    ['.pbw-check', () => now() - lastCheck.current < AGAIN_MS],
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

  function change(nx) {
    setAt(nx);
    setBad(false);
    if (msg && msg.kind === 'warn') setMsg(null);
  }

  function verify() {
    if (!open) return;
    lastCheck.current = now();
    const g = again.current;
    if (g && g === keyOf(vals)) { setBad(true); return; } // the same filling as the last wrong check: red again, not a new try
    if (!isFull(vals)) { say('warn', vals[1] === null && vals[0] !== null && vals[2] !== null ? TEXT.one : TEXT.fill); return; }
    const r = judge(it, vals, found);
    if (r.kind === 'dup') { say('warn', r.msg); return; }
    if (r.kind === 'new') {
      const nf = [...found, r.way.o];
      again.current = null;
      setFound(nf);
      // the last way stays in the template (green)
      if (nf.length === it.ways.length) { setMsg(null); endAt.current = now(); setStatus('done'); setCount((c) => c + 1); return; }
      setAt(emptyAt(it.tiles));
      say('ok', r.msg);
      return;
    }
    again.current = keyOf(vals);
    if (tries + 1 === 3) showAt.current = now();
    setTries((x) => x + 1);
    setBad(true);
    say('err', r.msg);
  }
  function show() {
    if (!open || tries < 3 || now() - showAt.current < AGAIN_MS) return;
    endAt.current = now();
    setAt(emptyAt(it.tiles)); setBad(false); setMsg(null);
    setStatus('end');
  }
  function fresh() {
    const c = deck.current();
    endAt.current = now();
    setIt(c); setRound((k) => k + 1);
    setAt(emptyAt(c.tiles)); setFound([]); setBad(false);
    setStatus('open'); setTries(0); setMsg(null);
    again.current = null; showAt.current = -1e9;
    setTimeout(() => toPanel(top.current), 80);
  }

  const done = status === 'done';
  const n = it.ways.length;
  /* way-cards in the order found; at the end the missing ones are shown grey */
  const order = [...found, ...(status === 'end' ? it.ways.map((w) => w.o).filter((o) => !found.includes(o)) : [])];

  return (
    <div className="pk pbw" ref={wrap} onKeyDown={(e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }}>
      <div className="card pk-card" ref={top}>
        <div className="pk-top">
          <span className="card-t pk-tag">{TEXT.title}</span>
          {count > 0 && <span className="pk-count">{countLine(count)}</span>}
        </div>
        <p className="pk-intro">{TEXT.intro}</p>
        <div key={round}>
          <div ref={stepRef} className={`step-card pk-step-card pbw-step${done ? ' done' : ''}${status === 'end' ? ' pk-was-shown' : ''}`}>
            <div className="step-label">{TEXT.label}</div>
            <ol className="pbw-ways" aria-label={TEXT.ways(n)}>
              {Array.from({ length: n }, (_, k) => {
                const o = order[k];
                const w = o === undefined ? null : it.ways.find((x) => x.o === o);
                const mine = k < found.length;
                return (
                  <li key={k} className={`pbw-way${w ? (mine ? ' is-found' : ' is-shown') : ''}${mine && k === found.length - 1 && open ? ' is-new' : ''}`}>
                    {w ? <M s={nb(expr(it.v, w.c, w.i, w.o))} /> : <span className="pbw-wayn">{TEXT.wayN(k + 1)}</span>}
                  </li>
                );
              })}
            </ol>
            <div className="pbw-board">
              <TileTemplate
                lead={<span className="pbw-target"><M s={nb(it.target)} /><span className="pbw-eq">=</span></span>}
                key={`t${round}`}
                tokens={it.toks} tiles={it.tiles} at={at} onChange={change}
                open={open} state={done ? 'ok' : bad ? 'bad' : ''}
                label={`${TEXT.label}: ${it.target}`} trayLabel={TEXT.tray}
              />
            </div>
            {open && (
              <div className={`pk-go${tries >= 3 ? ' has-show' : ''}`}>
                <button type="button" className="btn bp pk-check pbw-check" onClick={verify}>{TEXT.check}</button>
                {tries >= 3 && <button type="button" className="btn pk-show" onClick={show}>{TEXT.show}</button>}
              </div>
            )}
            {/* the counted message: one short line (mp-runtime skips an added node with more than 40 elements) */}
            {msg && open && msg.kind !== 'warn' && (
              <div key={`m${msg.seq}`} ref={msgRef} className={`fb ${msg.kind} pk-fb pbw-fb`} aria-live="polite"><Glued text={msg.text} /></div>
            )}
            {msg && open && msg.kind === 'warn' && <div key={`m${msg.seq}`} ref={msgRef} className="feedback-warn pk-warn" aria-live="polite"><Glued text={msg.text} /></div>}
          </div>
        </div>
      </div>

      {done && (
        <div className="banner pk-banner" ref={end}>
          <p className="pk-lesson"><Glued text={`${TEXT.win(n)}. ${lesson(it)[0]}`} /></p>
          <p className="pk-lesson pbw-eqline"><Glued text={lesson(it)[1]} /></p>
          <button type="button" className="btn bp pk-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {status === 'end' && (
        <div className="card pk-end" ref={end}>
          <p className="pk-lesson"><Glued text={lesson(it)[0]} /></p>
          <p className="pk-lesson pbw-eqline"><Glued text={lesson(it)[1]} /></p>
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
