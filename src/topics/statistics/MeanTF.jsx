'use client';
/* "נכון או לא נכון על ממוצע" (qtypes st-2-3-g): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים",
   group "ממוצע" (src/components/MoreTab.jsx via ./more.jsx; link ?ch=2. מדדים סטטיסטיים&sub=תרגול נוסף&type=st-2-3-g).
   Three claims about the mean; each row has "נכון" / "לא נכון" (choice-btn). A tap answers the row: right →
   "correct" + a green line (a counterexample for a false claim, a reason + example for a true one); wrong →
   "wrong", a NEW "fb err" with the same explanation and the right button outlined (smt-reveal, never "correct").
   ONE step-card, its fixed .step-label names every stats row (one row per tap). All three right → the step turns
   "done" and the banner comes in the same render (one "win"); otherwise an end card (not counted).
   No text box, so no site keypad. Double taps: a closed row's buttons are disabled; "תרגיל חדש" / "תרגיל אחר"
   ignore taps for 400ms after they appear (window capture listener). Held Enter = one answer.
   Logic: ./mean-tf.js. Styles: src/styles/qt-st-2-3-g.css (classes smt-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-st-2-3-g.css';
import { makeDeck, TEXT, countLine } from './mean-tf';
import { Glued, bringUp, toPanel, fine, now, AGAIN_MS } from './more-ui';

export default function MeanTF() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [card, setCard] = useState(() => deck.current());
  const [marks, setMarks] = useState([null, null, null]); // per row: null | { said, ok }
  const [count, setCount] = useState(0);
  const wrap = useRef(null);
  const top = useRef(null);
  const rowsRef = useRef([]);
  const end = useRef(null);
  const next = useRef(null);
  const endAt = useRef(-1e9);
  const freshAt = useRef(-1e9);

  const over = marks.every(Boolean);
  const perfect = over && marks.every((m) => m.ok);

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.smt-next, .smt-other');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      const block = t.classList.contains('smt-next') ? n - endAt.current < AGAIN_MS : n - freshAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  useEffect(() => {
    if (!over) return undefined;
    endAt.current = now();
    const t = setTimeout(() => {
      bringUp(end.current, top.current);
      if (fine() && next.current) { try { next.current.focus({ preventScroll: true }); } catch (e) {} }
    }, 60);
    return () => clearTimeout(t);
  }, [over]);

  function mark(i, said, e) {
    if (marks[i]) return;
    const ok = said === card.rows[i].truth;
    const m = marks.slice();
    m[i] = { said, ok };
    setMarks(m);
    if (m.every((x) => x && x.ok)) setCount((c) => c + 1);
    else setTimeout(() => bringUp(rowsRef.current[i]), 60);
    if (e && e.detail === 0) {
      const k = [1, 2].map((d) => (i + d) % 3).find((j) => !m[j]);
      if (k !== undefined) setTimeout(() => { const b = rowsRef.current[k] && rowsRef.current[k].querySelector('button'); if (b) b.focus(); }, 0);
    }
  }
  function onKey(e) { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }

  function fresh() {
    if (over && now() - endAt.current < AGAIN_MS) return;
    setCard(deck.current());
    setMarks([null, null, null]);
    freshAt.current = now();
    setTimeout(() => { toPanel(top.current); if (fine() && top.current) { try { top.current.focus({ preventScroll: true }); } catch (e) {} } }, 80);
  }

  const btnCls = (i, said) => {
    const mk = marks[i];
    if (!mk) return '';
    if (mk.said === said) return mk.ok ? ' correct' : ' wrong';
    if (!mk.ok && said === card.rows[i].truth) return ' smt-reveal';
    return ' smt-off';
  };

  return (
    <div className="smt" ref={wrap} onKeyDown={onKey}>
      <div className="card smt-card" ref={top} tabIndex={-1}>
        <div className="smt-top">
          <span className="card-t smt-tag">{TEXT.title}</span>
          {count > 0 && <span className="smt-count">{countLine(count)}</span>}
        </div>
        <p className="smt-intro">{TEXT.intro}</p>
        <div className={`step-card smt-step${perfect ? ' done' : ''}`} key={card.key}>
          <div className="step-label smt-label">{TEXT.label}</div>
          <ol className="smt-rows">
            {card.rows.map((c, i) => {
              const mk = marks[i];
              return (
                <li key={i} className={`smt-row${mk ? (mk.ok ? ' is-ok' : ' is-bad') : ''}`} ref={(el) => { rowsRef.current[i] = el; }}>
                  <p className="smt-claim">״<Glued text={c.text.replace(/\.$/, '')} />״</p>
                  <div className="smt-btns" role="group" aria-label={`טענה ${i + 1}`}>
                    <button type="button" className={`choice-btn smt-b${btnCls(i, true)}`} disabled={!!mk} onClick={(e) => mark(i, true, e)}>{TEXT.yes}</button>
                    <button type="button" className={`choice-btn smt-b${btnCls(i, false)}`} disabled={!!mk} onClick={(e) => mark(i, false, e)}>{TEXT.no}</button>
                  </div>
                  {mk && !mk.ok && <div key="m" className="fb err smt-fb"><Glued text={c.why} /></div>}
                  {mk && mk.ok && <p className="smt-why"><Glued text={c.why} /></p>}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {over && perfect && (
        <div className="banner smt-banner" ref={end}>
          <p className="smt-lesson">{TEXT.win} {TEXT.lesson}</p>
          <button type="button" className="btn bp smt-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {over && !perfect && (
        <div className="card smt-end" ref={end}>
          <p className="smt-lesson">{TEXT.lesson}</p>
          <div className="center"><button type="button" className="btn bp smt-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {!over && (
        <div className="center smt-skip">
          <button type="button" className="btn smt-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
