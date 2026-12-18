'use client';
/* "התאמת ביטויים" (qtypes pr-3-7-d): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ז. ביטוי מעורב"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-7-d).
   Five expression chips (the pile) and five rows "[ ] = result" (LTR). ONE step-card "התאימו כל ביטוי לתוצאה שלו"
   (its .step-label names every stats row). Input (./drag-place.js): drag a chip onto a row or back to the pile;
   or tap a chip, then a row (a full row swaps; the next free chip is chosen by itself); keyboard = the same buttons.
   "בדיקה" with all five placed = one try: all right → step `done` + banner (one win); else the right rows lock
   green, the wrong ones turn red and a NEW `fb err` holds a line per wrong row. Not all placed → a yellow note (not
   counted). 3 wrong → "הצגת התשובה" (end card, not counted). Double taps: the kit's window capture guard ("בדיקה"
   again within 400ms with the same places = the same try). Logic: ./match-expr.js. Styles: src/styles/qt-pr-3-7-d.css
   (pmx-) + the kit (pk-).
   Reused (additively) by other matching types: <MatchExpr logic={{ makeDeck, check, lesson, TEXT }} cls="…"/> feeds
   another card generator (items { expr, row }, rows { s }) with its own texts; with no props it is pr-3-7-d as before. */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-3-7-d.css';
import { M } from '../new/rich';
import { AGAIN_MS, Glued, bringUp, countLine, fine, focusQuiet, nb, now, showEnd, toPanel, useClickGuard } from './pow-kit';
import { useDragPlace, moveTo } from './drag-place';
import * as EXPR from './match-expr';
import { plain } from './match-expr';

export default function MatchExpr({ logic = EXPR, cls = '' }) {
  const { makeDeck, check, lesson, TEXT } = logic;
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random);
  const [it, setIt] = useState(() => deck.current());
  const n = it.items.length;
  const [round, setRound] = useState(0);
  const [at, setAt] = useState(() => Array(n).fill(null));
  const [sel, setSel] = useState(0);
  const [lock, setLock] = useState(() => Array(n).fill(false));
  const [bad, setBad] = useState(() => Array(n).fill(false));
  const [status, setStatus] = useState('open'); // open | done | end
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(null); // { kind: 'err' | 'warn', lines, seq }
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const live = useRef('');
  const wrap = useRef(null);
  const top = useRef(null);
  const stepRef = useRef(null);
  const board = useRef(null);
  const msgRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  live.current = at.join('|');

  const rules = useRef([
    ['.pmx-check', () => { const g = again.current; return !!g && now() - g.at < AGAIN_MS && g.v === live.current; }],
    ['.pk-show', () => now() - showAt.current < AGAIN_MS],
    ['.pk-next, .pk-other', () => now() - endAt.current < AGAIN_MS],
  ]);
  useClickGuard(wrap, rules);

  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, board.current), 160);
    return () => clearTimeout(t);
  }, [msg]);
  useEffect(() => {
    if (status === 'open') return undefined;
    const t = setTimeout(() => { showEnd(stepRef.current, end.current, board.current); if (fine()) focusQuiet(next.current); }, 260);
    return () => clearTimeout(t);
  }, [status]);

  const open = status === 'open';
  const done = status === 'done';
  const say = (kind, lines) => { seq.current += 1; setMsg({ kind, lines, seq: seq.current }); };
  const clearWarn = () => { if (msg && msg.kind === 'warn') setMsg(null); };
  /** the next chip still in the pile after `from` (cyclic) */
  const free = (a, from) => { for (let d = 1; d <= n; d++) { const j = (from + d + n) % n; if (a[j] === null && !lock[j]) return j; } return null; };

  function place(i, p) {
    if (!open || lock[i]) return;
    if (p !== null && lock[at.indexOf(p)]) return; // a locked (right) row stays
    const nx = moveTo(at, i, p);
    setAt(nx);
    setBad((b) => b.map((x, k) => (nx[k] !== at[k] ? false : x)));
    clearWarn();
    setSel(p === null ? i : free(nx, i));
  }
  const drag = useDragPlace({ wrap, can: (i) => open && !lock[i], onDrop: (i, t) => place(i, t === 'pile' ? null : Number(t)) });

  function tapChip(i) {
    if (!drag.tapped() || !open || lock[i]) return;
    // a chip already in a row while another chip is chosen: the chosen one goes to that row (they swap)
    if (sel !== null && sel !== i && at[i] !== null) { place(sel, at[i]); return; }
    setSel(i); // a tap always chooses (the auto-chosen chip stays chosen when tapped)
    clearWarn();
  }
  function tapRow(j) {
    if (!open) return;
    if (sel === null) { say('warn', [TEXT.pickFirst]); return; }
    place(sel, j);
  }
  function tapPile(e) {
    if (!open || (e.target.closest && e.target.closest('.pmx-chip'))) return;
    if (sel !== null && at[sel] !== null) place(sel, null);
  }

  function verify() {
    if (!open) return;
    const g = again.current;
    if (g && g.v === live.current) return; // the same placement as the last wrong check: not a new try
    if (at.some((x) => x === null)) { say('warn', [TEXT.all]); setSel(free(at, -1)); return; }
    const r = check(it, at);
    setLock(lock.map((x, k) => x || r.ok[k]));
    if (r.ok.every(Boolean)) { setMsg(null); setSel(null); endAt.current = now(); setStatus('done'); setCount((c) => c + 1); return; }
    again.current = { at: now(), v: live.current };
    if (tries + 1 === 3) showAt.current = now();
    setTries((x) => x + 1);
    setBad(r.ok.map((x) => !x));
    setSel(null);
    say('err', r.msgs);
  }
  function show() {
    if (!open || tries < 3 || now() - showAt.current < AGAIN_MS) return;
    endAt.current = now();
    setAt(it.items.map((x) => x.row)); setBad(Array(n).fill(false)); setSel(null); setMsg(null);
    setStatus('end');
  }
  function fresh() {
    const c = deck.current();
    endAt.current = now();
    setIt(c); setRound((k) => k + 1);
    setAt(Array(c.items.length).fill(null)); setSel(0); setLock(Array(c.items.length).fill(false)); setBad(Array(c.items.length).fill(false));
    setStatus('open'); setTries(0); setMsg(null);
    again.current = null; showAt.current = -1e9;
    setTimeout(() => toPanel(top.current), 80);
  }

  const ghost = drag.ghost;
  const chip = (i) => {
    const x = it.items[i];
    return (
      <button
        type="button" key={`c${i}`} data-item={i}
        className={`pmx-chip${plain(x.expr).length > 11 ? ' is-long' : ''}${open && sel === i ? ' is-sel' : ''}${ghost && ghost.item === i ? ' is-lifted' : ''}`}
        disabled={!open || lock[i]} aria-pressed={open && !lock[i] ? sel === i : undefined} aria-label={plain(x.expr)}
        onClick={() => tapChip(i)} {...drag.props(i)}
      >
        <M s={nb(x.expr)} />
      </button>
    );
  };
  const pile = it.items.map((_, i) => i).filter((i) => at[i] === null);

  return (
    <div className={`pk pmx${cls ? ` ${cls}` : ''}`} ref={wrap} onKeyDown={(e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }}>
      <div className="card pk-card" ref={top}>
        <div className="pk-top">
          <span className="card-t pk-tag">{TEXT.title}</span>
          {count > 0 && <span className="pk-count">{countLine(count)}</span>}
        </div>
        <p className="pk-intro">{TEXT.intro}</p>
        <div key={round}>
          <div ref={stepRef} className={`step-card pk-step-card pmx-step${done ? ' done' : ''}${status === 'end' ? ' pk-was-shown' : ''}${ghost ? ' is-dragging' : ''}`}>
            <div className="step-label">{TEXT.label}</div>
            {open && (
              <div
                className={`pmx-pile${ghost && ghost.over === 'pile' ? ' is-over' : ''}${pile.length ? '' : ' is-empty'}`}
                data-drop="pile" role="group" aria-label={TEXT.pile} onClick={tapPile} dir="ltr"
              >
                {pile.length ? pile.map(chip) : <span className="pmx-none" dir="rtl">{TEXT.pileEmpty}</span>}
              </div>
            )}
            <ol className={`pmx-rows${open && sel !== null ? ' is-placing' : ''}`} ref={board}>
              {it.rows.map((r, j) => {
                const i = at.indexOf(j);
                const st = i < 0 ? '' : done || lock[i] ? ' is-ok' : bad[i] ? ' is-bad' : status === 'end' ? ' is-shown' : ' is-full';
                return (
                  <li
                    key={j} className={`pmx-row${st}${ghost && ghost.over === String(j) ? ' is-over' : ''}`} data-drop={j} dir="ltr"
                    onClick={(e) => { if (!open || (e.target.closest && e.target.closest('.pmx-chip, .pmx-hole'))) return; if (i < 0) tapRow(j); else if (sel !== null && sel !== i) place(sel, j); }}
                  >
                    <div className="pmx-slot">
                      {i >= 0 ? chip(i) : (
                        <button type="button" className="pmx-hole" disabled={!open} onClick={() => tapRow(j)} aria-label={TEXT.slot(r.s)}>
                          <span className="pmx-dot" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <span className="pmx-eq" aria-hidden="true">{st === ' is-bad' ? '≠' : '='}</span>
                    <span className="pmx-res"><M s={nb(r.s)} /></span>
                    {(done || (i >= 0 && lock[i])) && <span className="pmx-mark" aria-hidden="true">✓</span>}
                  </li>
                );
              })}
            </ol>
            {ghost && (
              <div className="pmx-ghost" style={{ left: ghost.x, top: ghost.y }} aria-hidden="true">
                <M s={nb(it.items[ghost.item].expr)} />
              </div>
            )}
            {open && (
              <div className={`pk-go${tries >= 3 ? ' has-show' : ''}`}>
                <button type="button" className="btn bp pk-check pmx-check" onClick={verify}>{TEXT.check}</button>
                {tries >= 3 && <button type="button" className="btn pk-show" onClick={show}>{TEXT.show}</button>}
              </div>
            )}
            {msg && msg.kind === 'err' && open && (
              /* the counted message stays short (mp-runtime skips an added node with more than 40 elements, so the two are siblings);
                 the lines with math sit in the card right under it */
              <React.Fragment>
                <div key={`m${msg.seq}`} className="fb err pk-fb pmx-fb" aria-live="polite">{TEXT.wrong(msg.lines.length)}</div>
                <div key={`w${msg.seq}`} ref={msgRef} className="pmx-why">{msg.lines.map((ln, k) => <p className="pmx-ln" key={k}><Glued text={ln} /></p>)}</div>
              </React.Fragment>
            )}
            {msg && msg.kind === 'warn' && open && <div key={`m${msg.seq}`} ref={msgRef} className="feedback-warn pk-warn" aria-live="polite">{msg.lines[0]}</div>}
          </div>
        </div>
      </div>

      {done && (
        <div className="banner pk-banner" ref={end}>
          <p className="pk-lesson"><Glued text={`${TEXT.win} ${lesson()}`} /></p>
          <button type="button" className="btn bp pk-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {status === 'end' && (
        <div className="card pk-end" ref={end}>
          <p className="pk-lesson"><Glued text={lesson()} /></p>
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
