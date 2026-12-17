'use client';
/* "אין פתרון או כל מספר" (qtypes es-4-2-a): a chip of tab "תרגול נוסף" in chapter "4. פתרון משוואות"
   (ChapterHost.jsx's ChapterMore; link ?ch=4. פתרון משוואות&sub=תרגול נוסף&type=no-solution).
   Step 1: the student solves the equation in the shared EqBox (read-only through its props). When x vanishes
   (EqBox's line is one number = one number, ./noSolution.js readLine) step 1 is done and step 2 asks what that
   line says: פתרון אחד / אין פתרון / כל מספר הוא פתרון. One pick: a wrong pick shows its reason and the right
   option, and the exercise ends without banner or count. A one-solution equation ends as a normal solve.
   EqBox's own ask block is hidden by our CSS (it offers 2 options with unlimited tries); while step 2 waits
   its tools row (undo…) is hidden too: the question is about THIS line.
   Logic: ./noSolution.js. Styles: src/styles/qt-es-4-2-a.css (classes nsl-*). Brief: design/qtypes-build/
   _night-build/brief-es-4-2-a.md. */
import React, { useEffect, useRef, useState } from 'react';
import EqBox from '../../components/eqbox/EqBox';
import { Rich } from '../new/rich';
import { deck as makeDeck, readLine, pickCheck, q2, TAG, ASK, RULE_T, RULE, RULE_BTN, LABELS, HINT, WIN, OPTS } from './noSolution';
import '@/styles/qt-es-4-2-a.css';

const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const QUIET_MS = 450;   // presses on the options right after step 2 appears = a double tap on EqBox's ✓ / "פשט"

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

let ruleSeen = false;   // the rule panel is open on the first exercise of the page load only

export default function NoSolutionTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [ruleOpen, setRuleOpen] = useState(() => !ruleSeen);
  const [line, setLine] = useState(null);       // { line, kind } once x vanished
  const [res1, setRes1] = useState(null);       // null | 'done'
  const [pick, setPick] = useState(null);       // { id, ok, msg }
  const [solved, setSolved] = useState(false);  // a one-solution equation solved in the tool
  const [count, setCount] = useState(0);
  const cardRef = useRef(null);
  const s1Ref = useRef(null);
  const s2Ref = useRef(null);
  const qRef = useRef(null);
  const at2 = useRef(0);                        // when step 2 appeared
  const won = solved || !!(pick && pick.ok);
  const over = won || !!pick;

  useEffect(() => { ruleSeen = true; }, []);

  // presses on an option in the first moments of step 2 are swallowed before anything sees them (mp-runtime
  // listens on the document in the capture phase, so the guard sits on the window)
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.nsl-opt');
      if (!t || !cardRef.current || !cardRef.current.contains(t)) return;
      if (performance.now() - at2.current < QUIET_MS) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  // step 2 appears: the keypad closes by itself (EqBox drops its number box); then step 2 comes into view,
  // its top never above the top bar; on a computer the question takes the focus (never an option)
  useEffect(() => {
    if (!line) return undefined;
    at2.current = performance.now();
    const t = setTimeout(() => {
      if (fine()) { try { qRef.current && qRef.current.focus({ preventScroll: true }); } catch (e) {} }
      show(s2Ref.current);
    }, 480);
    return () => clearTimeout(t);
  }, [line]); // eslint-disable-line react-hooks/exhaustive-deps

  // the bottom of el 8px above the screen bottom, but the top of step 2 (or el) never above the top bar + 8
  function show(el) {
    try {
      if (!el) return;
      const tb = document.querySelector('.mp-topbar');
      const bar = (tb ? tb.getBoundingClientRect().height : 0) + 8;
      const r = el.getBoundingClientRect();
      const top = (s2Ref.current || el).getBoundingClientRect().top;
      const by = Math.min(r.bottom - (window.innerHeight - 8), top - bar);
      if (by > 1) window.scrollBy({ top: by, behavior: still() ? 'auto' : 'smooth' });
    } catch (e) {}
  }
  // the exercise is over in step 1: the keypad closes and the top bar slides back in over the tool
  function clearBar() {
    setTimeout(() => {
      try {
        const st = s1Ref.current;
        if (!st) return;
        const tb = document.querySelector('.mp-topbar');
        const limit = (tb ? tb.getBoundingClientRect().height : 0) + 12;
        const t = st.getBoundingClientRect().top;
        if (t < limit) window.scrollBy(0, t - limit);
      } catch (e) {}
    }, 80);
  }

  function onStep(step) {
    const r = readLine(step && step.eq);
    if (r && !line) { setLine(r); setRes1('done'); }
  }
  function onSolved(result) {
    if (!result || result.kind !== 'value' || solved) return;
    setRes1('done'); setSolved(true); setCount((n) => n + 1);
    clearBar();
    setTimeout(() => { try { const b = cardRef.current && cardRef.current.nextElementSibling; show(b && b.querySelector('.btn.bp')); } catch (e) {} }, 520);
  }
  function choose(id) {
    if (pick || !line) return;
    if (performance.now() - at2.current < QUIET_MS) return;
    const r = pickCheck(id, line.line, line.kind);
    setPick({ id, ...r });
    if (r.ok) setCount((n) => n + 1);
    setTimeout(() => {
      try {
        const end = r.ok ? cardRef.current && cardRef.current.nextElementSibling && cardRef.current.nextElementSibling.querySelector('.btn.bp')
          : cardRef.current && cardRef.current.parentNode.querySelector('.nsl-new');
        show(end || (s2Ref.current && s2Ref.current.querySelector('.nsl-msg')));
      } catch (e) {}
    }, 80);
  }
  // a new exercise: its card just under the top bar (never the page top)
  function fresh() {
    setEx(deck.current()); setLine(null); setRes1(null); setPick(null); setSolved(false); setRuleOpen(false);
    setTimeout(() => {
      try {
        const p = cardRef.current && cardRef.current.closest('[role="tabpanel"]');
        if (!p) return;
        const y = Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68);
        if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  const optClass = (o) => {
    let c = 'btn nsl-opt';
    if (pick && pick.id === o.id) c += pick.ok ? ' is-on' : ' is-miss';
    else if (pick && !pick.ok && o.id === line.kind) c += ' is-key';
    return c;
  };

  return (
    <>
      <div className={`card nw-card nsl-card${line && !pick ? ' nsl-picking' : ''}${over ? ' nsl-over' : ''}`} ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">{TAG}</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask"><Rich text={ASK} /></p>

        {ruleOpen ? (
          <div className="nsl-rule" id={`nsl-rule-${ex.n}`}>
            <b className="nsl-rule-t"><Rich text={RULE_T} /></b>
            {RULE.map((p, i) => <p key={i}><Rich text={p} /></p>)}
          </div>
        ) : null}
        {ex.n > 1 || !ruleOpen ? (
          <button type="button" className="nsl-rule-btn" aria-expanded={ruleOpen} onClick={() => setRuleOpen((o) => !o)}>
            <Rich text={RULE_BTN} />
          </button>
        ) : null}

        <div className={`step-card nsl-step${res1 === 'done' ? ' done' : ''}`} key={`s1-${ex.n}`} ref={s1Ref}>
          <span className="step-label nsl-lbl">{LABELS[1]}</span>
          <EqBox key={ex.n} equation={ex.eq} bare showDone={false} showGoal={false} hint={HINT} onStep={onStep} onSolved={onSolved} />
        </div>

        {line && (
          <div className={`step-card nsl-step nsl-step2${pick && pick.ok ? ' done' : ''}`} key={`s2-${ex.n}`} ref={s2Ref}>
            <span className="step-label nsl-lbl">{LABELS[2]}</span>
            <p className="nsl-q" tabIndex={-1} ref={qRef}><Rich text={q2(line.line)} /></p>
            <div className="nsl-opts" role="group" aria-label="מה אומרת השורה">
              {OPTS.map((o) => (
                <button type="button" key={`${ex.n}-${o.id}`} className={optClass(o)} disabled={!!pick} onClick={() => choose(o.id)}>{o.label}</button>
              ))}
            </div>
            {pick && !pick.ok && <div key={`m-${ex.n}`} className="fb err nsl-msg"><Rich text={pick.msg} /></div>}
          </div>
        )}

        {pick && !pick.ok && <Steps steps={ex.steps} />}
      </div>

      {won && (
        <div className="banner nw-banner">
          {WIN}
          <Steps steps={ex.steps} />
          <button type="button" className="btn bp" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {pick && !pick.ok && <div className="center nw-go"><button type="button" className="btn bp nw-new nsl-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button type="button" className="btn nw-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
