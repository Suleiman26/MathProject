'use client';
/* Proofs v3: a calculation question ("חשבו את ∢ACD") — the student types a number.

   ── SCHEMA (content authors write only this) ─────────────────────────────────────────────────────────────────
   {
     kind: 'num',                        // required: this is a calculation, not a proof / a choice
     id: 'x-c1',                         // unique in the chapter
     fig,                                // figure({ points, draw, tris, angles, scale? }); lengths are measured × scale
     given: '∢A = 50° ו־∢B = 70°.',      // the given, written once (shown in the נתון card)
     facts: [val(ang('A'), 50, '°'), …], // the given as claims; the content test checks every one on the drawing
     marks?: [claims],                   // what the drawing shows (default: facts). A `val` writes its number on it
     ask: 'חשבו את ∢ACD.',               // the question (shown as "צריך לחשב")
     of?: ang('ACD') | seg('DE'),        // the term asked: gets "?" on the drawing; the test checks answer = its measure
     answer: 120,                        // the number
     unit: '°' | '',                     // '°' for angles, '' for lengths (no cm: the drawing has no units)
     steps: [                            // the solution, shown after solving (and step by step by hint 3)
       { text: '∢ACD = ∢A + ∢B', claim?: eq(…) | val(…), reason?: 'exterior-angle' },
       { text: '∢ACD = 50° + 70° = 120°', claim?: val(ang('ACD'), 120, '°') },
     ],                                  // claim: checked TRUE on the drawing; reason: an existing card id (tap → card)
     look?: ['∢A', '∢B', '∢ACD'],        // hint 1 lights these (default: the given numbers + `of`)
     lookAsk?: 'מה הקשר בין …?',         // hint 1's question (default: a general one)
     tool?: 'exterior-angle',            // hint 2's card (default: the first step reason that is not 'given')
     wrong?: { '60': 'זו הזווית הצמודה …' }, // a likely wrong number → its ONE calm sentence (else a general one)
   }
   Where it can be used:
   · in a lesson: `calc:[…]` — shown in משלימים after the short `pick` questions and before the two proof questions;
   · as a לבד item: put it in `alone:[…]` next to the proofs (it counts like a proof: done without "הראו לי" = clean);
   · in a question-only lesson (`kind:'pick'`): mixed into its `pick:[…]` list;
   · as an exam / master part: `parts:[{ label:'א', goal, rows }, { label:'ב', kind:'num', ask, of, answer, unit, steps,
     given?:'נתון גם …', facts?:[…] }]` — the part gets the exam's drawing and given (model/calc.js examParts).
   ──────────────────────────────────────────────────────────────────────────────────────────────────────────────

   The screen (same order as the proof board): נתון + "צריך לחשב" · the drawing (the given numbers on it, "?" on the
   asked part) · "מה עושים עכשיו" · after solving: the solution steps with their reasons (tap a reason → its card) ·
   the thumb zone: the feedback line, the answer field (big, inputmode="decimal"), a small "רמז", one main button.
   Hints (free): 1 where to look → 2 which tool (opens its card) → 3 "הראו לי" shows the steps one at a time
   (a question finished with hint 3 counts as "shown", like a proof line). Wrong number: one calm sentence; the 2nd
   wrong opens hint 2 by itself; the 3rd shows the way and the answer, and the question moves on. */
import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import Figure from './Figure.jsx';
import { HelpStrip } from './ProofBoard.jsx';
import { MathText, IcBulb, IcNext, IcCheck } from './ui.jsx';
import { termText } from './model/claims.js';
import { marksFor } from './model/problem.js';
import { AFTER } from './model/mistakes.js';
import { parseNum, isRight, wrongOf, lookOfCalc, askOfCalc, toolOfCalc, valuesOfCalc, marksOfCalc, answerText } from './model/calc.js';

export default function Calc({ q, R, label = null, mode = 'practice', before = [], onOpenCard, onDone, doneLabel = 'הבא' }) {
  const fig = q.fig;
  const steps = q.steps || [];
  const [val, setVal] = useState('');
  const [tries, setTries] = useState(0);
  const [hint, setHint] = useState(0);
  const [help, setHelp] = useState(null);           // hint 2's card, in place under the steps (not the full sheet)
  const [open, setOpen] = useState(0);                 // solution steps shown by "הראו לי"
  const [fb, setFb] = useState(null);                  // { tone:'ok'|'warn'|'info', text }
  const [solved, setSolved] = useState(false);
  const stats = useRef({ shown: false, hints: 0, mistakes: 0 });
  const inputRef = useRef(null);
  const fieldId = useId();

  const marks = useMemo(() => marksFor({ fig, facts: marksOfCalc(q), rows: [] }, []), [q, fig]);
  const values = useMemo(() => valuesOfCalc(q, fig, { solved }), [q, fig, solved]);
  const focus = !solved && hint >= 1 ? lookOfCalc(q, fig) : [];
  const shownSteps = solved ? steps.length : open;
  // a step just shown by "הראו לי" comes into view above the thumb zone
  const tableRef = useRef(null);
  useEffect(() => {
    const t = tableRef.current; if (!t || !open || solved) return;
    const rows = t.querySelectorAll('.pv3-row'), el = rows[rows.length - 1];
    const thumb = t.parentElement && t.parentElement.querySelector('.pv3-thumb');
    if (!el || !thumb) return;
    // after the paint (the new row and the hint line change the heights): lift the row above the thumb zone
    const id = requestAnimationFrame(() => {
      const gap = el.getBoundingClientRect().bottom - thumb.getBoundingClientRect().top + 12;
      if (gap > 0) { try { window.scrollBy({ top: gap, behavior: 'smooth' }); } catch { window.scrollBy(0, gap); } }
    });
    return () => cancelAnimationFrame(id);
  }, [open, solved]);
  const tool = toolOfCalc(q);

  // the site keypad opens over the bottom of the screen: bring the drawing up under the top bar, so the numbers and the
  // "?" stay in view while typing (check 3 g9b #14, g9c U7). Instant on purpose (iPhone Safari and animated scrolls).
  const boardRef = useRef(null);
  useEffect(() => {
    if (typeof MutationObserver === 'undefined') return undefined;
    const root = document.documentElement;
    let was = root.classList.contains('kp-open'), t = 0;
    const lift = () => {
      const b = boardRef.current; if (!b) return;
      const st = b.querySelector('.pv3-stage'), th = b.querySelector('.pv3-thumb'), top = document.querySelector('.pv3-top');
      if (!st || !th) return;
      const r = st.getBoundingClientRect(), tt = top ? top.getBoundingClientRect().bottom : 0;
      if (r.bottom > th.getBoundingClientRect().top - 4 || r.top < tt) window.scrollBy(0, r.top - tt - 6);
    };
    const mo = new MutationObserver(() => {
      const now = root.classList.contains('kp-open');
      if (now && !was) { clearTimeout(t); t = setTimeout(lift, 120); }
      was = now;
    });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => { mo.disconnect(); clearTimeout(t); };
  }, []);
  // a tap in the answer box puts the caret at the END of the number (check 3 g9c B2: the caret landed before "110",
  // ⌫ did nothing and new digits went in front → "1100"); a selected number (after a wrong answer) stays selected
  const caretEnd = () => {
    const el = inputRef.current;
    setTimeout(() => {
      try { if (el && el.selectionStart === el.selectionEnd && el.selectionEnd !== el.value.length) el.setSelectionRange(el.value.length, el.value.length); } catch { /* old */ }
    }, 0);
  };

  // the site's phone keypad (src/components/Keypad.jsx) learns the verdict from the "mp:fb" event: wrong → it stays
  // open with the number selected; right → the field goes away and it closes
  const tell = (kind) => { try { window.dispatchEvent(new CustomEvent('mp:fb', { detail: { kind, el: inputRef.current } })); } catch { /* old */ } };
  function check() {
    if (solved) return;
    const x = parseNum(val);
    if (x == null) { setFb({ tone: 'warn', text: wrongOf(q, val).text }); tell('bad'); return; }
    if (isRight(q, x)) {
      tell('ok');
      setSolved(true);
      setFb({ tone: 'ok', text: `נכון! ${q.of ? `${termText(q.of)} = ` : ''}${answerText(q)}.` });
      return;
    }
    stats.current.mistakes += 1;
    const n = tries + 1; setTries(n);
    if (n >= AFTER.show) {
      stats.current.shown = true;
      tell('ok');
      setSolved(true);
      setHelp(null);
      setFb({ tone: 'info', text: `התשובה: **${q.of ? `${termText(q.of)} = ` : ''}${answerText(q)}**. הנה הדרך — קראו אותה שלב אחרי שלב.` });
      return;
    }
    setFb({ tone: 'warn', text: wrongOf(q, val).text });
    tell('bad');
    // the help that opens by itself is help too: it counts as a hint (the master question's "no hints" rule)
    if (n >= AFTER.tool) { setHint((h) => Math.max(h, 2)); if (tool && R[tool]) { setHelp(tool); if (hint < 2) stats.current.hints += 1; } }
  }

  function askHint() {
    if (solved) return;
    stats.current.hints += 1;
    const h = hint + 1; setHint(h);
    if (h === 1) { setFb({ tone: 'info', text: askOfCalc(q) }); return; }
    if (h === 2 && tool && R[tool]) {
      setFb({ tone: 'info', text: `הכלי לשאלה הזו: **${R[tool].short}**. הניסוח שלו מתחת לציור.` });
      setHelp(tool);
      return;
    }
    // hint 3 and on: one more step of the way
    stats.current.shown = true;
    const k = Math.min(steps.length, open + 1);
    setOpen(k);
    setHelp(null);                                     // the steps take the help strip's place (it pushed them away)
    setFb({ tone: 'info', text: k < steps.length ? 'הנה שלב מהדרך. נסו להמשיך לבד.' : 'זו כל הדרך. עכשיו כותבים את המספר.' });
  }

  const now = solved ? (stats.current.shown && tries >= AFTER.show ? 'הנה הדרך המלאה למטה.' : 'פתרתם! הדרך המלאה למטה.') : open > 0 ? 'ממשיכים מהשלב שלמטה, וכותבים את המספר.' : 'מחשבים, וכותבים את המספר למטה.';
  const hintLabel = hint === 0 ? 'רמז' : hint === 1 ? 'עוד רמז' : open === 0 ? 'הראו לי' : 'עוד שלב';
  const canHint = !solved && (hint < 2 || open < steps.length);

  return (
    <div className="pv3-board pv3-calc" ref={boardRef}>
      {label && <p className="pv3-pill-label">{label}</p>}
      <section className="pv3-given" aria-label="נתון ומה מחשבים">
        <p className="pv3-given-t"><span className="pv3-tag is-given">נתון</span><MathText s={q.given} /></p>
        {before.map((b) => <p key={b.label} className="pv3-before"><IcCheck /><b>{b.label}</b><MathText s={b.text} /></p>)}
        <p className="pv3-goal"><span className="pv3-tag is-goal">צריך לחשב</span><MathText s={q.ask} className="pv3-goal-c" /></p>
      </section>

      <div className="pv3-stage">
        <Figure fig={fig} marks={marks} focus={focus} values={values} label={`הציור: ${q.given}`} />
      </div>

      <p className="pv3-now" aria-live="polite"><b>מה עושים עכשיו: </b>{now}</p>

      {shownSteps > 0 && (
        <div ref={tableRef} className="pv3-table pv3-steps-tb" role="table" aria-label="הדרך">
          <p className="pv3-stage-t">הדרך</p>
          {steps.slice(0, shownSteps).map((s, i) => (
            <div key={i} role="row" className={`pv3-row is-done${!solved && i === shownSteps - 1 ? ' is-strip' : ''}`}>
              <span className="pv3-n" aria-hidden="true">{i + 1}</span>
              <span role="cell" className="pv3-claim"><MathText s={s.text} /></span>
              <span role="cell" className="pv3-reason">
                {s.reason && R[s.reason]
                  ? <button type="button" className="pv3-rchip" onClick={() => onOpenCard && onOpenCard(s.reason)} aria-label={`הנימוק: ${R[s.reason].short}. לפתוח את הכרטיס`}>{R[s.reason].short}</button>
                  : null}
              </span>
            </div>
          ))}
        </div>
      )}

      {help && R[help] && !solved && <HelpStrip card={R[help]} onOpenCard={onOpenCard} onClose={() => setHelp(null)} />}
      <div className="pv3-thumb pv3-calc-thumb" data-kp-scope="">
        {fb && <div className={`pv3-fb is-${fb.tone}`} role={fb.tone === 'warn' ? 'alert' : 'status'}><p><MathText s={fb.text} /></p></div>}
        {!solved && (
          <form className="pv3-answer" onSubmit={(e) => { e.preventDefault(); check(); }}>
            <label htmlFor={fieldId} className="pv3-answer-l">{q.of ? <MathText s={`${termText(q.of)} =`} /> : 'התשובה:'}</label>
            <span className="pv3-answer-box" dir="ltr">
              <input ref={inputRef} id={fieldId} className="pv3-answer-in" type="text" inputMode="decimal" enterKeyHint="done" autoComplete="off" autoCorrect="off" spellCheck={false}
                value={val} onChange={(e) => { setVal(e.target.value); if (fb && fb.tone === 'warn') setFb(null); }} placeholder="?"
                onPointerUp={caretEnd} onClick={caretEnd} onFocus={caretEnd} />
              {q.unit && <span className="pv3-answer-u" aria-hidden="true">{q.unit}</span>}
            </span>
          </form>
        )}
        <div className="pv3-foot">
          {!solved && (
            <button type="button" className="pv3-hint" onClick={askHint} disabled={!canHint}>
              <IcBulb /><span>{hintLabel}</span><span className="pv3-sr"> (רמז {Math.min(3, hint + 1)} מתוך 3)</span>
            </button>
          )}
          {!solved
            ? <button type="button" className="pv3-main" data-kp-ok="" onClick={check} disabled={!val.trim()}><span>בודקים</span><IcNext /></button>
            : <button type="button" className="pv3-main" onClick={() => onDone && onDone({ ...stats.current, mode })}><span>{doneLabel}</span><IcNext /></button>}
        </div>
      </div>
    </div>
  );
}
