'use client';
/* "מהסוף להתחלה" (qtypes es-4-2-f): a chip of tab "תרגול נוסף" in chapter "4. פתרון משוואות"
   (ChapterHost.jsx's ChapterMore; link ?ch=4. פתרון משוואות&sub=תרגול נוסף&type=backward).
   The shared EqBox starts at the last line of a solution (x = 3); the student does operations on both sides
   until the line is exactly the target equation (2x + 5 = 11). EqBox gets goal="build", which is none of its
   goals, so it never stops by itself (tested in backward.test.mjs); the page watches onStep and ends the
   exercise when the line equals the target. A line equal to it only after joining like terms gets a quiet note.
   "רמז" shows the path's operations one at a time (the student still does them).
   Logic: ./backward.js. Styles: src/styles/qt-es-4-2-f.css (classes bwd-*). */
import React, { useRef, useState } from 'react';
import EqBox from '../../components/eqbox/EqBox';
import { M, Rich } from '../new/rich';
import { deck as makeDeck, match, ask, opText, opsLine, TAG, GOAL_T, LABEL, HINT, NEAR, WIN, HINT_BTN } from './backward';
import '@/styles/qt-es-4-2-f.css';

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

export default function BackwardTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [state, setState] = useState(null);   // null | 'merge' (one "פשט" away) | 'won'
  const [hints, setHints] = useState(0);      // how many operations of the path are shown
  const [count, setCount] = useState(0);
  const cardRef = useRef(null);
  const s1Ref = useRef(null);
  const won = state === 'won';

  function onStep(step) {
    if (won) return;
    const m = match(step && step.eq, ex.target);
    if (m === 'exact') {
      setState('won'); setCount((n) => n + 1);
      try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
      // the keypad closes and the top bar slides back in: the tool's line stays under it, the banner comes up
      setTimeout(() => {
        try {
          const st = s1Ref.current, tb = document.querySelector('.mp-topbar');
          const limit = (tb ? tb.getBoundingClientRect().height : 0) + 12;
          const t = st ? st.getBoundingClientRect().top : limit;
          if (t < limit) { window.scrollBy(0, t - limit); return; }
          const b = cardRef.current && cardRef.current.nextElementSibling;
          const r = b && b.getBoundingClientRect();
          if (r && r.top > window.innerHeight - 120) window.scrollBy({ top: Math.min(r.top - (window.innerHeight - 160), t - limit), behavior: still() ? 'auto' : 'smooth' });
        } catch (e) {}
      }, 420);
      return;
    }
    setState(m === 'merge' ? 'merge' : null);
  }
  // a new exercise: its card just under the top bar (never the page top)
  function fresh() {
    setEx(deck.current()); setState(null); setHints(0);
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
      <div className={`card nw-card bwd-card${won ? ' bwd-over' : ''}`} ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">{TAG}</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask"><Rich text={ask(ex.x0)} /></p>

        <div className={`bwd-goal${won ? ' is-hit' : ''}`} key={`g-${ex.n}`}>
          <span className="bwd-goal-t">{GOAL_T}</span>
          <span className="bwd-goal-eq" dir="ltr"><M s={ex.target} /></span>
          <span className="bwd-goal-n">{opsLine(ex.path.length)}</span>
        </div>

        <div className={`step-card bwd-step${won ? ' done' : ''}`} key={`s1-${ex.n}`} ref={s1Ref}>
          <span className="step-label bwd-lbl">{LABEL}</span>
          <EqBox key={ex.n} equation={ex.start} goal="build" bare showDone={false} showGoal={false} hint={HINT} onStep={onStep} />
          {state === 'merge' && <div className="feedback-warn nw-warn bwd-note">{NEAR}</div>}
          {!won && (
            <div className="bwd-hints">
              {hints > 0 && (
                <ol className="bwd-hint-list">
                  {ex.path.slice(0, hints).map((o, i) => <li key={i}><Rich text={opText(o)} /></li>)}
                </ol>
              )}
              {hints < ex.path.length && (
                <button type="button" className="bwd-hint-btn" onClick={() => setHints((h) => h + 1)}>
                  {hints ? 'עוד רמז' : HINT_BTN}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {won && (
        <div className="banner nw-banner">
          {WIN}
          <Steps steps={ex.steps} />
          <button type="button" className="btn bp" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {!won && <div className="center nw-skip"><button type="button" className="btn nw-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
