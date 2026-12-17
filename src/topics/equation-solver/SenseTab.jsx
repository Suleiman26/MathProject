'use client';
/* "התשובה הגיונית?" (qtypes es-5-1-b): a chip of tab "תרגול נוסף" in chapter "5. שאלות מילוליות"
   (mounted by ./ChapterHost.jsx; link ?ch=5. שאלות מילוליות&sub=תרגול נוסף&type=sense).
   A short story, what x stands for, and the number that came out of its equation.
   Step 1 "מתאים לסיפור?": מתאים / לא מתאים, one tap. Step 2 (only when it does not fit) "למה לא מתאים?": the
   reason, one tap. Right = .choice-btn.correct (one ok); wrong = .choice-btn.wrong + fb err with the reason (one
   bad) and the right option outlined (sns-key, never .correct); the exercise then ends. The last right tap draws
   the banner in the same render (one win). So mp-runtime plays one sound and counts one answer per tap, each
   named by its step card.
   Logic: ./sense.js. Styles: src/styles/qt-es-5-1-b.css (classes sns-*). Brief: design/qtypes-build/
   _night-build/brief-es-5-1-b.md. */
import React, { useEffect, useRef, useState } from 'react';
import { M, Rich } from '../new/rich';
import { deck as makeDeck, TAG, ASK, LABELS, VERDICT, REASONS, WIN } from './sense';
import '@/styles/qt-es-5-1-b.css';

const GUARD_MS = 350;   // a second press this soon after an answer / a new exercise = a double tap
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

export default function SenseTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [p1, setP1] = useState(null);   // 'fit' | 'no'
  const [p2, setP2] = useState(null);   // a reason id
  const [count, setCount] = useState(0);
  const cardRef = useRef(null);
  const s2Ref = useRef(null);
  const endRef = useRef(null);
  const lastAct = useRef(0);

  const ok1 = p1 != null && (p1 === 'fit') === ex.fits;
  const ok2 = p2 != null && p2 === ex.reason;
  const won = (ok1 && ex.fits) || ok2;
  const lost = (p1 != null && !ok1) || (p2 != null && !ok2);
  const over = won || lost;

  // a double tap: the second press is swallowed before anything sees it (mp-runtime listens on the document in
  // the capture phase, so the guard sits on the window)
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.sns-opt, .sns-new, .sns-other');
      if (!t || !cardRef.current || !cardRef.current.parentNode.contains(t)) return;
      if (performance.now() - lastAct.current < GUARD_MS) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  // the bottom of el 8px above the screen bottom, its top never under the top bar
  function show(el) {
    setTimeout(() => {
      try {
        if (!el) return;
        const tb = document.querySelector('.mp-topbar');
        const bar = (tb ? tb.getBoundingClientRect().height : 0) + 8;
        const r = el.getBoundingClientRect();
        const by = Math.min(r.bottom - (window.innerHeight - 8), r.top - bar);
        if (by > 1) window.scrollBy({ top: by, behavior: still() ? 'auto' : 'smooth' });
      } catch (e) {}
    }, 80);
  }

  function tap1(v) {
    if (p1 != null) return;
    lastAct.current = performance.now();
    setP1(v);
    const right = (v === 'fit') === ex.fits;
    if (right && ex.fits) setCount((n) => n + 1);
    setTimeout(() => show(right && !ex.fits ? s2Ref.current : endRef.current), 0);
  }
  function tap2(id) {
    if (p2 != null || !ok1 || ex.fits) return;
    lastAct.current = performance.now();
    setP2(id);
    if (id === ex.reason) setCount((n) => n + 1);
    setTimeout(() => show(endRef.current), 0);
  }
  // a new exercise: its card just under the top bar (never the page top)
  function fresh() {
    lastAct.current = performance.now();
    setEx(deck.current()); setP1(null); setP2(null);
    setTimeout(() => {
      try {
        const p = cardRef.current && cardRef.current.closest('[role="tabpanel"]');
        if (!p) return;
        const y = Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68);
        if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }
  const noRepeat = (e) => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); };

  const cls = (picked, id, right, key) => {
    if (picked === id) return right ? ' correct' : ' wrong';
    if (picked != null && !right && id === key) return ' sns-key';
    return '';
  };

  return (
    <div onKeyDown={noRepeat}>
      <div className={`card nw-card sns-card${over ? ' sns-over' : ''}`} ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">{TAG}</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask">{ASK}</p>

        <div className="sns-story" key={`st-${ex.n}`}>
          <p className="sns-set"><Rich text={ex.set} /></p>
          <p className="sns-x"><Rich text={`[[x]] מסמן את ${ex.q}.`} /></p>
          <p className="sns-res">
            <span>מהמשוואה יצא</span>
            <span className="sns-val" dir="ltr"><M s={`x = ${ex.val}`} /></span>
          </p>
        </div>

        <div className={`step-card sns-step${ok1 ? ' sns-done' : ''}`} key={`s1-${ex.n}`}>
          <span className="step-label sns-lbl">{LABELS[1]}</span>
          <p className="sns-q"><Rich text={`האם [[${ex.val}]] יכול להיות ${ex.q}?`} /></p>
          <div className="sns-opts sns-two" role="group" aria-label={LABELS[1]}>
            {VERDICT.map(([id, label]) => (
              <button type="button" key={`${ex.n}-${id}`} className={`choice-btn sns-opt${cls(p1, id, ok1, ex.fits ? 'fit' : 'no')}`}
                disabled={p1 != null} aria-pressed={p1 === id} onClick={() => tap1(id)}>{label}</button>
            ))}
          </div>
          {p1 != null && !ok1 && <div key={`m1-${ex.n}`} className="fb err sns-msg"><Rich text={ex.why} /></div>}
        </div>

        {ok1 && !ex.fits && (
          <div className="step-card sns-step sns-step2" key={`s2-${ex.n}`} ref={s2Ref}>
            <span className="step-label sns-lbl">{LABELS[2]}</span>
            <div className="sns-opts sns-three" role="group" aria-label={LABELS[2]}>
              {REASONS.map(([id, label]) => (
                <button type="button" key={`${ex.n}-${id}`} className={`choice-btn sns-opt${cls(p2, id, ok2, ex.reason)}`}
                  disabled={p2 != null} aria-pressed={p2 === id} onClick={() => tap2(id)}>{label}</button>
              ))}
            </div>
            {p2 != null && !ok2 && <div key={`m2-${ex.n}`} className="fb err sns-msg"><Rich text={ex.why} /></div>}
          </div>
        )}
      </div>

      {won && (
        <div className="banner nw-banner sns-win" ref={endRef}>
          {WIN}
          <p className="sns-why"><Rich text={ex.why} /></p>
          <button type="button" className="btn bp sns-new" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {lost && <div className="center nw-go" ref={endRef}><button type="button" className="btn bp nw-new sns-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button type="button" className="btn nw-other sns-other" onClick={fresh}>תרגיל אחר</button></div>}
    </div>
  );
}
