'use client';
/* "כינוס נכון או לא?" (qtypes es-2-1-b): a chip of tab "תרגול נוסף" in chapter "2. כינוס איברים דומים"
   (mounted by ./ChapterHost.jsx; link ?ch=2. כינוס איברים דומים&sub=תרגול נוסף&type=right-or-not).
   Four finished collections; in each row the student taps "נכון" or "לא נכון" once and the row locks.
   Right: the chosen button turns green (.choice-btn.correct = one "ok"), a false row also shows its true
   collection in a quiet line. Wrong: the chosen button turns red (.wrong) and the row's reason appears in
   `fb err` (one "bad"); the other button gets an outline (tfc-truth, never .correct). So mp-runtime plays
   one sound and counts one answer per tap. 4 of 4 right = the banner + the counter, drawn one tick after
   the last tap so both that row's "ok" and the "win" are sent (lead ruling). Otherwise a calm end card.
   Logic: ./rightOrNot.js. Styles: src/styles/qt-es-2-1-b.css (classes tfc-*). */
import React, { useRef, useState } from 'react';
import { M, Rich } from '../new/rich';
import { cardDeck, sizeClass, endText, WIN_TEXT, ASK } from './rightOrNot';
import '@/styles/qt-es-2-1-b.css';

const SAYS = [['yes', 'נכון'], ['no', 'לא נכון']];

export default function RightOrNotTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = cardDeck();
  const [card, setCard] = useState(() => deck.current());
  const [picks, setPicks] = useState([null, null, null, null]); // 'yes' | 'no' per row
  const [won, setWon] = useState(false);
  const [count, setCount] = useState(0);
  const [round, setRound] = useState(0);
  const cardRef = useRef(null);
  const endRef = useRef(null);
  const winT = useRef(null);

  const rightAt = (i, p = picks) => p[i] != null && (p[i] === 'yes') === card[i].truth;
  const done = picks.every((p) => p != null);
  const score = picks.filter((_, i) => rightAt(i)).length;

  function tap(i, says) {
    if (picks[i] != null) return;
    const next = picks.slice(); next[i] = says;
    setPicks(next);
    const all = next.every((p) => p != null);
    if (all && next.every((_, j) => rightAt(j, next))) {
      // one tick later: the row's "ok" and the banner's "win" land in two batches, so both are sent
      winT.current = setTimeout(() => { setWon(true); setCount((n) => n + 1); show(i, true); }, 0);
      return;
    }
    show(i, all);
  }
  // keep what the tap drew on screen (a phone shows ~2 rows): the row's line, and at the end the end card /
  // banner, without pushing the row's line under the top bar. Instant (no smooth scroll on iPhone).
  function show(i, end) {
    setTimeout(() => {
      try {
        const c = cardRef.current; if (!c) return;
        const row = c.querySelectorAll('.tfc-row')[i]; if (!row) return;
        const last = end && endRef.current ? endRef.current : row;
        const kp = document.documentElement.classList.contains('kp-open') && document.querySelector('.kp');
        const floor = kp ? kp.getBoundingClientRect().top : window.innerHeight;
        const over = last.getBoundingClientRect().bottom + 12 - floor;
        const room = row.getBoundingClientRect().top - 76; // the row stays below the top bar
        const by = Math.min(over, room);
        if (by > 0) window.scrollBy({ top: by, left: 0, behavior: 'instant' });
      } catch (e) {}
    }, 60);
  }
  function fresh() {
    clearTimeout(winT.current);
    setCard(deck.current()); setPicks([null, null, null, null]); setWon(false);
    setRound((n) => n + 1);
    // the new card on screen: just under the top bar (never the page top, which hid it on phones)
    setTimeout(() => {
      try {
        const p = document.querySelector('#root [role="tabpanel"]');
        const y = p ? p.getBoundingClientRect().top + window.scrollY - 68 : 0;
        window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  return (
    <>
      <div className="card nw-card tfc-card" ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">כינוס נכון או לא?</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask">{ASK}</p>

        <ol className="tfc-rows">
          {card.map((row, i) => {
            const p = picks[i], ok = rightAt(i);
            return (
              <li key={`${round}-${i}`} className={`tfc-row${p == null ? '' : ok ? ' is-right' : ' is-miss'}`}>
                <div className="tfc-line">
                  <span className={`tfc-st${sizeClass(row.text)}`}><M s={row.text} /></span>
                  <div className="tfc-pair" role="group" aria-label={`שורה ${i + 1}`}>
                    {SAYS.map(([v, label]) => {
                      const chosen = p === v;
                      let cls = '';
                      if (chosen) cls = ok ? ' correct' : ' wrong';
                      else if (p != null) cls = ok ? ' tfc-off' : ' tfc-truth';
                      return (
                        <button key={v} type="button" className={`choice-btn tfc-btn${cls}`} disabled={p != null}
                          aria-pressed={chosen} onClick={() => tap(i, v)}>{label}</button>
                      );
                    })}
                  </div>
                </div>
                {p != null && ok && !row.truth && <div className="tfc-fix"><Rich text={row.fix} /></div>}
                {p != null && !ok && <div key={`w${round}-${i}`} className="fb err tfc-why"><Rich text={row.why} /></div>}
              </li>
            );
          })}
        </ol>
      </div>

      {won && (
        <div className="banner nw-banner tfc-win" ref={endRef}>
          {WIN_TEXT}
          <div><button className="btn bp" onClick={fresh}>תרגיל חדש</button></div>
        </div>
      )}
      {done && score < 4 && (
        <div className="card tfc-end" ref={endRef}>
          <p className="tfc-end-t">{endText(score)}</p>
          <button className="btn bp nw-new" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {!done && <div className="center nw-skip"><button className="btn nw-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
