'use client';
/* "פותרים בשלבים" (Sulaiman, board #190 / #191 / #193): beside an answer box "x = ?" the student may solve the
   equation step by step in the shared EqBox, inside the same card. Typing the answer directly stays possible.
   Closed: one quiet button. Open: the EqBox; when it is solved, onSolved gets the value as text and the page writes
   it into its answer box, so the student still answers the question with its own "בדיקה".

   USAGE: mount it between the question and the answer row (the solving ends right above the answer):
     <SolveInSteps key={ex.n} equation={typed} standard={ex.eq} locked={over} onSolved={(v) => setXv(v)} />
   PROPS
     equation   the equation to solve, a string; the student's own accepted one when they typed it
     standard   the exercise's own form (the same root): used when the tool cannot take `equation` as typed
     write      the page has no equation yet: { ask: 'rich', check: (src) => ({ ok, eq } | { ok: false, format?, msg }),
                letter: 't' (default x), extras } → the student first writes it here, then solves it
     openText   what the button says when the student writes the equation first (default "פותרים בשלבים")
     doneText   the closing line, when the answer does not go into a box (a column, a slider)
     tone       'topic': the tool in the topic's own colour (EqBox tone)
     locked     the exercise is over: an unfinished tool goes away, a finished one stays to be read
     onSolved   (text) => void: "6", "-3", "1.25"
   Everything in here is help (data-mp-aid, src/lib/mp-runtime.js): a refused move or a wrong equation gets its message
   but is never counted; the exercise's own check is what counts (the same rule as ./PythSteps.jsx).
   In the page's own scrolling use answerBox / stepHead (./solve-steps.js): the tool has boxes of its own.
   Logic: ./solve-steps.js. Styles: src/styles/solve-in-steps.css (prefix sis-). */
import React, { useId, useMemo, useRef, useState } from 'react';
import EqBox from './EqBox';
import { Rich } from '../../topics/new/rich';
import { pickEquation, valueText, answerBox } from './solve-steps';
import '@/styles/solve-in-steps.css';

const TEXT = {
  open: 'פותרים בשלבים',
  close: 'סוגרים את השלבים',
  brackets: 'לחצו על הסוגריים ועל ״פתח סוגריים״. אחר כך: אותה פעולה בשני האגפים',
  other: 'כתבנו את המשוואה בצורה אחרת, עם אותו פתרון',
  done: 'התשובה כבר כתובה למטה. לחצו על בדיקה',
  go: 'ממשיכים לפתרון',
};
const media = (q) => { try { return window.matchMedia(q).matches; } catch (e) { return false; } };
const moveBy = (by) => { if (Math.abs(by) > 2) window.scrollBy({ top: by, behavior: media('(prefers-reduced-motion: reduce)') ? 'auto' : 'smooth' }); };
const topBar = () => { const b = document.querySelector('.mp-topbar'); return (b ? Math.max(0, b.getBoundingClientRect().bottom) : 0) + 10; };

export default function SolveInSteps({ equation, standard, write, locked = false, onSolved, openText = TEXT.open, doneText = TEXT.done, tone }) {
  const [open, setOpen] = useState(false);
  const [born, setBorn] = useState(false);      // the tool stays mounted when it is closed: its steps are kept
  const [solved, setSolved] = useState(false);
  const [src, setSrc] = useState('');
  const [mine, setMine] = useState('');         // the equation the student wrote here
  const [msg, setMsg] = useState(null);
  const root = useRef(null);
  const id = useId();
  const given = write ? mine : equation;
  const waits = !!write && !mine;               // no equation yet: it is written first
  const eq = useMemo(() => (waits ? null : pickEquation(given, standard)), [waits, given, standard]);
  if (locked && !solved) return null;
  if (!waits && !eq) return null;

  const later = (fn) => setTimeout(() => { try { if (root.current) fn(root.current); } catch (e) {} }, 60);
  function toggle() {
    const to = !open;
    setOpen(to); setBorn(true);
    if (!to) return;
    enter(waits);
  }
  /** the tool (or the box for the equation) just appeared: bring it into view. With the phone keypad open its box
      takes the keypad over (EqBox then keeps its op box, the equation and ✓ above it) */
  function enter(writes) {
    later((el) => {
      const box = el.querySelector(writes ? '.sis-in' : '.eqb-num');
      const kp = document.documentElement.classList.contains('kp-open');
      const r = el.getBoundingClientRect();
      if (!kp) moveBy(Math.max(0, Math.min(r.bottom - window.innerHeight + 12, r.top - topBar())));
      if (kp || media('(pointer: fine)')) box?.focus({ preventScroll: true });
      if (kp && writes) moveBy(r.top - topBar());
    });
  }
  function accept() {
    const r = write.check(src);
    if (!r.ok) {
      setMsg(r);
      later((el) => {   // the message and the button under it stay above the keypad
        const kp = document.querySelector('.kp:not(.kp-ghost)');
        const end = el.querySelector('.sis-go').getBoundingClientRect().bottom + 12 - (kp ? kp.getBoundingClientRect().top : window.innerHeight);
        moveBy(Math.max(0, Math.min(end, el.querySelector('.sis-in').getBoundingClientRect().top - topBar())));
      });
      return;
    }
    setMsg(null); setMine(r.eq);
    enter(false);
  }
  function finish(r) {
    const v = valueText(r);
    if (!v) return;
    setSolved(true);
    onSolved && onSolved(v);
    later((el) => {
      const step = el.closest('.step-card') || el.parentElement;
      const box = answerBox(step);
      if (!box) return;
      // the answer box and the page's own check button (with room for a message between them)
      moveBy(Math.max(0, box.getBoundingClientRect().bottom + 170 - window.innerHeight));
      if (media('(pointer: fine)')) box.focus({ preventScroll: true });
    });
  }

  return (
    <div className={`sis${open ? ' is-open' : ''}`} ref={root} data-mp-aid="">
      {!locked && (
        <button type="button" className="sis-btn" aria-expanded={open} aria-controls={id} onClick={toggle}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 5h-9M20 12h-6M20 19h-3" /><path d="m4 9 3.5 3.5L11 9" transform={open ? 'rotate(180 7.5 10.8)' : undefined} /></svg>
          {!open ? openText : openText === TEXT.open ? TEXT.close : 'סוגרים'}
        </button>
      )}
      <div id={id} className="sis-body" hidden={!open}>
        {born && waits && (
          <div className="sis-write" data-kp-scope="">
            <p className="sis-ask"><Rich text={write.ask} /></p>
            <input type="text" className="sis-in" dir="ltr" value={src} maxLength={60} placeholder="… = …" aria-label="המשוואה"
              autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
              data-kp-mode="math" data-kp-extras={write.extras} data-kp-var={write.letter}
              onChange={(e) => { setSrc(e.target.value); setMsg(null); }}
              onKeyDown={(e) => { if (e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat) accept(); }} />
            {msg && <p className={`sis-msg${msg.format ? ' is-warn' : ''}`} role="status"><Rich text={msg.msg} /></p>}
            <button type="button" className="sis-go" data-kp-ok="" onClick={accept}>{TEXT.go}</button>
          </div>
        )}
        {born && eq && (
          <>
            {!eq.own && given && <p className="sis-note">{TEXT.other}</p>}
            <EqBox key={eq.equation} bare equation={eq.equation} numbers={eq.decimal ? 'decimal' : 'fraction'} showGoal={false} tone={tone}
              hint={eq.brackets ? TEXT.brackets : undefined} onSolved={finish} />
            {solved && !locked && <p className="sis-done">{doneText}</p>}
          </>
        )}
      </div>
    </div>
  );
}
