'use client';
/* "סדרו שורשים בלי מחשבון" (qtypes pr-4-2-d): a chip of tab "תרגול נוסף" in chapter "4. שורשים", group
   "ב. פישוט שורשים" (src/components/MoreTab.jsx via ./more.jsx Ch4More; link ?ch=4. שורשים&sub=תרגול נוסף&type=pr-4-2-d).
   Four cards (three c√n, one whole number) in a pile, a row of four places (LTR) with "<" between them, "הכי קטן" under
   the left end and "הכי גדול" under the right. ONE step-card "סדרו מהקטן לגדול" (its .step-label names every stats
   row). Input (./drag-place.js): drag a card to a place or back to the pile; or tap a card, then a place (a full
   place swaps; the next pile card is chosen by itself); keyboard = the same buttons, and ← / → on a card in the row
   moves it one place. "בדיקה" with all four placed = one try: right → step `done` + banner, under every card its one-
   root form (√45); wrong → the "<" of every pair in the wrong order turns red, a NEW `fb err`, and under it the hint
   (1st: move the outside number into the root; from the 2nd on also a worked example that is not on the cards).
   The same order again → a yellow note above the same hint, not counted. Not all placed → a yellow note (not counted).
   3 wrong → "הצגת התשובה" (end card, not counted). Roots only via the shared <Root> (M "3√5").
   Logic: ./sort-roots.js. Styles: src/styles/qt-pr-4-2-d.css (prs-) + the kit (pk-). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-4-2-d.css';
import { M } from '../new/rich';
import { AGAIN_MS, Glued, bringUp, countLine, fine, focusQuiet, now, showEnd, toPanel, useClickGuard } from './pow-kit';
import { useDragPlace, moveTo } from './drag-place';
import { SAME } from './pow-typed';
import { makeDeck, check, lesson, asRoot, TEXT } from './sort-roots';

const N = 4;
const PLACES = [0, 1, 2, 3];

export default function SortRoots() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random);
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [at, setAt] = useState(() => Array(N).fill(null)); // at[item] = its place or null
  const [sel, setSel] = useState(0);
  const [bad, setBad] = useState([]); // wrong pairs j (between place j and j + 1)
  const [status, setStatus] = useState('open'); // open | done | end
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(null); // { kind: 'err' | 'warn', lines, note, seq }; warn: note = its text, lines = the hint kept under it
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
    ['.prs-check', () => { const g = again.current; return !!g && now() - g.at < AGAIN_MS && g.v === live.current; }],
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
  const say = (kind, lines, note) => { seq.current += 1; setMsg({ kind, lines, note, seq: seq.current }); };
  /* a yellow note goes at the next move; the hint under it stays */
  const dropNote = () => { if (msg && msg.kind === 'warn' && msg.note) setMsg(msg.lines.length ? { ...msg, note: null } : null); };
  const free = (a, from) => { for (let d = 1; d <= N; d++) { const j = (from + d + N) % N; if (a[j] === null) return j; } return null; };
  const refocus = (i) => setTimeout(() => { const el = wrap.current && wrap.current.querySelector(`.prs-chip[data-item="${i}"]`); focusQuiet(el); }, 30);

  function place(i, p) {
    if (!open) return;
    const nx = moveTo(at, i, p);
    setAt(nx);
    setBad([]);
    dropNote();
    setSel(p === null ? i : free(nx, i));
  }
  const drag = useDragPlace({ wrap, can: () => open, onDrop: (i, t) => place(i, t === 'pile' ? null : Number(t)) });

  function tapChip(i) {
    if (!drag.tapped() || !open) return;
    if (sel !== null && sel !== i && at[i] !== null) { place(sel, at[i]); return; }
    setSel(i); // a tap always chooses (the auto-chosen chip stays chosen when tapped)
    dropNote();
  }
  function tapPlace(j) {
    if (!open) return;
    if (sel === null) { say('warn', [], TEXT.pickFirst); return; }
    place(sel, j);
  }
  function tapPile(e) {
    if (!open || (e.target.closest && e.target.closest('.prs-chip'))) return;
    if (sel !== null && at[sel] !== null) place(sel, null);
  }
  function keys(e, i) {
    if (!open || at[i] === null) return;
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const p = at[i] + d;
    if (p < 0 || p >= N) return;
    setAt(moveTo(at, i, p)); setBad([]); setSel(i);
    refocus(i);
  }

  function verify() {
    if (!open) return;
    const g = again.current;
    if (g && g.v === live.current) { say('warn', g.msgs, SAME); return; } // the same placement as the last wrong check: not a new try
    if (at.some((x) => x === null)) { say('warn', [], TEXT.all); setSel(free(at, -1)); return; }
    const slots = PLACES.map((j) => at.indexOf(j));
    const r = check(it, slots, tries);
    if (r.ok) { setMsg(null); setSel(null); endAt.current = now(); setStatus('done'); setCount((c) => c + 1); return; }
    again.current = { at: now(), v: live.current, msgs: r.msgs };
    if (tries + 1 === 3) showAt.current = now();
    setTries((x) => x + 1);
    setBad(r.bad);
    setSel(null);
    say('err', r.msgs);
  }
  function show() {
    if (!open || tries < 3 || now() - showAt.current < AGAIN_MS) return;
    endAt.current = now();
    const nx = Array(N).fill(null);
    it.order.forEach((i, j) => { nx[i] = j; });
    setAt(nx); setBad([]); setSel(null); setMsg(null);
    setStatus('end');
  }
  function fresh() {
    endAt.current = now();
    setIt(deck.current()); setRound((k) => k + 1);
    setAt(Array(N).fill(null)); setSel(0); setBad([]);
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
        className={`prs-chip${x.c ? '' : ' is-whole'}${open && sel === i ? ' is-sel' : ''}${ghost && ghost.item === i ? ' is-lifted' : ''}`}
        disabled={!open} aria-pressed={open ? sel === i : undefined} aria-label={x.s}
        onClick={() => tapChip(i)} onKeyDown={(e) => keys(e, i)} {...drag.props(i)}
      >
        <M s={x.s} />
      </button>
    );
  };
  const pile = it.items.map((_, i) => i).filter((i) => at[i] === null);
  const solved = status !== 'open';

  return (
    <div className="pk prs" ref={wrap} onKeyDown={(e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }}>
      <div className="card pk-card" ref={top}>
        <div className="pk-top">
          <span className="card-t pk-tag">{TEXT.title}</span>
          {count > 0 && <span className="pk-count">{countLine(count)}</span>}
        </div>
        <p className="pk-intro">{TEXT.intro}</p>
        <div key={round}>
          <div ref={stepRef} className={`step-card pk-step-card prs-step${done ? ' done' : ''}${status === 'end' ? ' pk-was-shown' : ''}${ghost ? ' is-dragging' : ''}`}>
            <div className="step-label">{TEXT.label}</div>
            {open && (
              <div
                className={`prs-pile${ghost && ghost.over === 'pile' ? ' is-over' : ''}${pile.length ? '' : ' is-empty'}`}
                data-drop="pile" role="group" aria-label={TEXT.pile} onClick={tapPile} dir="ltr"
              >
                {pile.length ? pile.map(chip) : <span className="prs-none" dir="rtl">{TEXT.pileEmpty}</span>}
              </div>
            )}
            <div className={`prs-board${open && sel !== null ? ' is-placing' : ''}${solved ? ' is-solved' : ''}`} ref={board}>
              <div className="prs-row" dir="ltr">
                {PLACES.map((j) => {
                  const i = at.indexOf(j);
                  return (
                    <React.Fragment key={j}>
                      <div
                        className={`prs-place${i >= 0 ? ' is-full' : ''}${ghost && ghost.over === String(j) ? ' is-over' : ''}`} data-drop={j}
                        onClick={(e) => { if (!open || (e.target.closest && e.target.closest('.prs-chip, .prs-hole'))) return; if (i < 0) tapPlace(j); else if (sel !== null && sel !== i) place(sel, j); }}
                      >
                        {i >= 0 ? chip(i) : (
                          <button type="button" className="prs-hole" disabled={!open} onClick={() => tapPlace(j)} aria-label={TEXT.slot(j)}>
                            <span className="prs-num" aria-hidden="true">{j + 1}</span>
                          </button>
                        )}
                        {solved && i >= 0 && <span className="prs-sq"><M s={asRoot(it.items[i])} /></span>}
                      </div>
                      {j < N - 1 && <span className={`prs-lt${bad.includes(j) ? ' is-bad' : ''}${done ? ' is-ok' : ''}`} {...(bad.includes(j) ? { role: 'img', 'aria-label': TEXT.swapped } : { 'aria-hidden': true })}>{bad.includes(j) ? '✕' : '<'}</span>}
                    </React.Fragment>
                  );
                })}
              </div>
              <div className="prs-ends" dir="ltr" aria-hidden="true">
                <span>{TEXT.small}</span>
                <span className="prs-arrow" />
                <span>{TEXT.big}</span>
              </div>
            </div>
            {ghost && (
              <div className={`prs-ghost${it.items[ghost.item].c ? '' : ' is-whole'}`} style={{ left: ghost.x, top: ghost.y }} aria-hidden="true">
                <M s={it.items[ghost.item].s} />
              </div>
            )}
            {open && (
              <div className={`pk-go${tries >= 3 ? ' has-show' : ''}`}>
                <button type="button" className="btn bp pk-check prs-check" onClick={verify}>{TEXT.check}</button>
                {tries >= 3 && <button type="button" className="btn pk-show" onClick={show}>{TEXT.show}</button>}
              </div>
            )}
            {msg && open && (
              /* the counted message stays short (mp-runtime skips an added node with more than 40 elements, so the two are siblings);
                 the lines with roots sit in the card right under it */
              <React.Fragment>
                {(msg.kind === 'err' || msg.note) && <div key={`m${msg.seq}`} ref={msg.lines.length ? undefined : msgRef} className={msg.kind === 'err' ? 'fb err pk-fb prs-fb' : 'feedback-warn pk-warn'} aria-live="polite">{msg.kind === 'err' ? TEXT.wrong : msg.note}</div>}
                {msg.lines.length > 0 && <div key={`w${msg.seq}`} ref={msgRef} className="prs-why">{msg.lines.map((ln, k) => <p className="prs-ln" key={k}><Glued text={ln} /></p>)}</div>}
              </React.Fragment>
            )}
          </div>
        </div>
      </div>

      {done && (
        <div className="banner pk-banner" ref={end}>
          <p className="pk-lesson">{`${TEXT.win} ${TEXT.rule}`}</p>
          <button type="button" className="btn bp pk-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {status === 'end' && (
        <div className="card pk-end" ref={end}>
          <p className="pk-lesson"><Glued text={lesson(it)} /></p>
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
