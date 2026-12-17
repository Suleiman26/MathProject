'use client';
/* "בודקים עם מספר" (qtypes pr-5-1-d): a chip of tab "תרגול נוסף" in chapter "5. הכל יחד"
   (src/components/MoreTab.jsx via ./more.jsx Ch5More; link ?ch=5. הכל יחד&sub=תרגול נוסף&type=pr-5-1-d).
   One slider puts a whole number 0–8 in x; the four equalities show both sides' values live (exact; "≈" when a
   value is not whole) with "=" or "≠". The answer pills open once three different numbers were seen.
   A tap answers the row: right → "correct" (+ why it holds, or the counterexample); wrong → "wrong", a NEW
   "fb err" in the row, the right pill outlined (pnc-reveal, never "correct"); the row closes.
   ONE step-card, its fixed .step-label names every stats row (one row per tap). All four right → the step turns
   "done" and the banner comes in the same render (one "win"); otherwise an end card (not counted).
   No text box (no site keypad). Double taps: a closed row's pills are disabled; "תרגיל חדש" / "תרגיל אחר" ignore
   taps for 400ms after they appear (window capture listener, ./pow-kit.jsx). Held Enter = one answer.
   Logic: ./num-check.js. Styles: src/styles/qt-pr-2-kit.css (the slider) + src/styles/qt-pr-5-1-d.css (pnc-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-5-1-d.css';
import { M } from '../new/rich';
import { Slider, Glued, useClickGuard, bringUp, toPanel, fine, now, nb, AGAIN_MS } from './pow-kit';
import { makeDeck, show, eq, rightLine, wrongText, countLine, TEXT, X_MIN, X_MAX, NEED } from './num-check';

const START = 1;

export default function NumCheck() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [card, setCard] = useState(() => deck.current());
  const [marks, setMarks] = useState([null, null, null, null]); // per row: null | { said, ok }
  const [x, setX] = useState(START);
  const [seen, setSeen] = useState(() => [START]);
  const [count, setCount] = useState(0);
  const wrap = useRef(null);
  const top = useRef(null);
  const rowsRef = useRef([]);
  const end = useRef(null);
  const next = useRef(null);
  const endAt = useRef(-1e9);
  const freshAt = useRef(-1e9);
  const rules = useRef([
    ['.pnc-next', () => now() - endAt.current < AGAIN_MS],
    ['.pnc-other', () => now() - freshAt.current < AGAIN_MS],
  ]);
  useClickGuard(wrap, rules);

  const open = seen.length >= NEED;
  const closed = marks.filter(Boolean).length;
  const over = closed === 4;
  const perfect = over && marks.every((m) => m.ok);

  useEffect(() => {
    if (!over) return undefined;
    endAt.current = now();
    const t = setTimeout(() => {
      bringUp(end.current, top.current);
      if (fine() && next.current) { try { next.current.focus({ preventScroll: true }); } catch (e) {} }
    }, 60);
    return () => clearTimeout(t);
  }, [over]);

  function move(v) {
    setX(v);
    setSeen((s) => (s.includes(v) ? s : [...s, v]));
  }
  function mark(i, said, e) {
    if (marks[i] || !open) return;
    const ok = said === card.rows[i].truth;
    const m = marks.slice();
    m[i] = { said, ok };
    setMarks(m);
    if (m.every((r) => r && r.ok)) setCount((c) => c + 1);
    else if (!ok) setTimeout(() => bringUp(rowsRef.current[i], top.current), 60);
    if (e && e.detail === 0) {
      const k = [1, 2, 3].map((d) => (i + d) % 4).find((j) => !m[j]);
      if (k !== undefined) setTimeout(() => { const b = rowsRef.current[k] && rowsRef.current[k].querySelector('button'); if (b) b.focus(); }, 0);
    }
  }
  function onKey(e) { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }
  function fresh() {
    if (over && now() - endAt.current < AGAIN_MS) return;
    setCard(deck.current());
    setMarks([null, null, null, null]);
    setX(START); setSeen([START]);
    freshAt.current = now();
    setTimeout(() => {
      toPanel(top.current);
      if (fine() && top.current) { try { top.current.focus({ preventScroll: true }); } catch (e) {} }
    }, 80);
  }
  const btnCls = (i, said) => {
    const mk = marks[i];
    if (!mk) return '';
    if (mk.said === said) return mk.ok ? ' correct' : ' wrong';
    if (!mk.ok && said === card.rows[i].truth) return ' pnc-reveal';
    return ' pnc-off';
  };
  const X = BigInt(x);

  return (
    <div className="pk pnc" ref={wrap} onKeyDown={onKey}>
      <div className="card pnc-card" ref={top} tabIndex={-1}>
        <div className="pnc-top">
          <span className="card-t pnc-tag">{TEXT.title}</span>
          {count > 0 && <span className="pnc-count">{countLine(count)}</span>}
        </div>
        <p className="pnc-intro">{TEXT.intro}</p>
        <div className="pnc-dial">
          <Slider name="x" label={TEXT.slider} value={x} min={X_MIN} max={X_MAX} onChange={move} />
          <div className={`pnc-seen${open ? ' is-open' : ''}`} aria-live="polite">
            <span className="pnc-dots" aria-hidden="true">
              {Array.from({ length: NEED }, (_, i) => <span key={i} className={`pnc-dot${i < seen.length ? ' is-on' : ''}`} />)}
            </span>
            <span>{TEXT.seen(seen.length)}</span>
          </div>
        </div>
        <div className={`step-card pnc-step${perfect ? ' done' : ''}${open ? '' : ' is-locked'}`} key={card.key}>
          <div className="step-label pnc-label">{TEXT.label}</div>
          <ol className="pnc-rows">
            {card.rows.map((rw, i) => {
              const mk = marks[i];
              const l = rw.L(X), r = rw.R(X);
              const same = eq(l, r);
              return (
                <li key={i} className={`pnc-row${mk ? (mk.ok ? ' is-ok' : ' is-bad') : ''}`} ref={(el) => { rowsRef.current[i] = el; }}>
                  <div className="pnc-eq" role="img" aria-label={rw.s}><M s={nb(rw.s)} /></div>
                  <div className={`pnc-live${same ? ' is-same' : ' is-diff'}`} dir="ltr" aria-label={`x = ${x}: ${show(l)} ${same ? '=' : '≠'} ${show(r)}`}>
                    <span className="pnc-v">{show(l)}</span>
                    <span className="pnc-rel">{same ? '=' : '≠'}</span>
                    <span className="pnc-v">{show(r)}</span>
                  </div>
                  <div className="pnc-btns" role="group" aria-label={`שוויון ${i + 1}`}>
                    <button type="button" className={`choice-btn pnc-b${btnCls(i, true)}`} disabled={!!mk || !open} onClick={(e) => mark(i, true, e)}>{TEXT.yes}</button>
                    <button type="button" className={`choice-btn pnc-b${btnCls(i, false)}`} disabled={!!mk || !open} onClick={(e) => mark(i, false, e)}>{TEXT.no}</button>
                  </div>
                  {mk && !mk.ok && <div key="m" className="fb err pnc-fb"><Glued text={wrongText(rw)} /></div>}
                  {mk && mk.ok && <p className="pnc-fix"><Glued text={rightLine(rw)} /></p>}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {over && perfect && (
        <div className="banner pnc-banner" ref={end}>
          <p className="pnc-lesson">{TEXT.win} <Glued text={TEXT.lesson} /></p>
          <button type="button" className="btn bp pnc-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {over && !perfect && (
        <div className="card pnc-end" ref={end}>
          <p className="pnc-lesson"><Glued text={TEXT.lesson} /></p>
          <div className="center"><button type="button" className="btn bp pnc-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {!over && (
        <div className="center pnc-skip"><button type="button" className="btn pnc-other" onClick={fresh}>{TEXT.other}</button></div>
      )}
    </div>
  );
}
