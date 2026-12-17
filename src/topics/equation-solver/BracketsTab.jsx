'use client';
/* "משוואה עם סוגריים" (qtypes es-3-2-c): a chip of tab "תרגול נוסף" in chapter "4. פתרון משוואות"
   (ChapterHost.jsx's ChapterMore; link ?ch=4. פתרון משוואות&sub=תרגול נוסף&type=brackets).
   An equation with brackets, solved in the shared EqBox (read-only through its props): tap a bracket → "פתח
   סוגריים", tap like terms → "פשט", then the same operation on both sides. EqBox's onSolved ends the exercise
   (step done + banner with the check by substitution and the solution lines). A refused move is EqBox's own err
   inside our step card (named by our .step-label).
   Logic: ./brackets.js. Styles: src/styles/qt-es-3-2-c.css (classes brk-*). Brief: design/qtypes-build/
   _night-build/brief-es-3-2-c.md. */
import React, { useRef, useState } from 'react';
import EqBox from '../../components/eqbox/EqBox';
import { Rich } from '../new/rich';
import { deck as makeDeck, isWin, TAG, ASK, LABEL, HINT } from './brackets';
import '@/styles/qt-es-3-2-c.css';

const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

// a long solution line on a narrow phone may break only before an "=" (as RectTab.jsx)
const NB = ' ';
const tidy = (s) => String(s).replace(/\[\[(.*?)\]\]/g, (m, x) => `[[${x.split(' = ').map((p) => p.replace(/ /g, NB)).join(` =${NB}`)}]]`);

function Steps({ steps }) {
  return (
    <div className="nw-sol">
      <div className="nw-sol-t">דרך הפתרון</div>
      <ol className="nw-steps">{steps.map((s, i) => <li key={i}><span><Rich text={tidy(s)} /></span></li>)}</ol>
    </div>
  );
}

export default function BracketsTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [won, setWon] = useState(false);
  const [count, setCount] = useState(0);
  const cardRef = useRef(null);
  const s1Ref = useRef(null);

  function onSolved(r) {
    if (won || !isWin(r, ex)) return;
    setWon(true); setCount((n) => n + 1);
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
    // the keypad closes and the top bar slides back in: the tool's line stays under it, the banner comes up
    setTimeout(() => {
      try {
        const st = s1Ref.current, tb = document.querySelector('.mp-topbar');
        const limit = (tb ? tb.getBoundingClientRect().height : 0) + 12;
        const b = cardRef.current && cardRef.current.nextElementSibling;
        const r2 = b && b.getBoundingClientRect();
        const t = st ? st.getBoundingClientRect().top : limit;
        if (r2 && r2.top > window.innerHeight - 140) {
          const by = Math.min(r2.top - (window.innerHeight - 180), Math.max(0, t - limit));
          if (by > 1) window.scrollBy({ top: by, behavior: still() ? 'auto' : 'smooth' });
        }
      } catch (e) {}
    }, 420);
  }
  // a new exercise: its card just under the top bar (never the page top)
  function fresh() {
    setEx(deck.current()); setWon(false);
    setTimeout(() => {
      try {
        const p = cardRef.current && cardRef.current.closest('[role="tabpanel"]');
        if (!p) return;
        const y = Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68);
        if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  return (
    <>
      <div className={`card nw-card brk-card${won ? ' brk-over' : ''}`} ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">{TAG}</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask">{ASK}</p>

        <div className={`step-card brk-step${won ? ' done' : ''}`} key={`s1-${ex.n}`} ref={s1Ref}>
          <span className="step-label brk-lbl">{LABEL}</span>
          <EqBox key={ex.n} equation={ex.eq} bare showDone={false} hint={HINT} onSolved={onSolved} />
        </div>
      </div>

      {won && (
        <div className="banner nw-banner brk-win">
          <Rich text={ex.win} />
          <p className="brk-check"><Rich text={tidy(ex.check)} /></p>
          <Steps steps={ex.steps} />
          <button type="button" className="btn bp" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {!won && <div className="center nw-skip"><button type="button" className="btn nw-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
