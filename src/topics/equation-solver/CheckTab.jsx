'use client';
/* Tab "בדקו את הביטוי" of chapter "1. ביטוי אלגברי" (qtypes es-1-2-b, "בדקו את הביטוי של עומר").
   A story, the expression עומר wrote for it, and a number for x. Step by step:
   1. the value from the story, 2. the value of Omer's expression, 3. was Omer right?
   4. (only when he was wrong) a correct expression, checked by value.
   Logic: ./checkExpr.js. Styles: src/styles/topic-fixes.css (classes ox-*, plus the chapter's wx-*).
   Feedback uses the site's shared classes (.fb.err, .feedback-warn, .step-card.done, .choice-btn,
   .banner) so mp-runtime plays the sounds, colours the boxes and nudges an empty "בדיקה". */
import React, { useEffect, useRef, useState } from 'react';
import { Ex } from './WordsChapter';
import { checkDeck, checkStory, checkOmer, checkVerdict, checkFix } from './checkExpr';

/** Omer's note: long expressions get a smaller size so they never touch the paper's margin on a phone.
    + and − are drawn with spaces around them, so each one counts as an extra character. */
const noteSize = (e) => { const w = e.length + (e.match(/[-+*/]/g) || []).length; return w > 15 ? ' is-xlong' : w > 11 ? ' is-long' : ''; };

/* math that may hold "=" ("x=40"): one left-to-right run */
function M({ s }) {
  const sides = String(s).split('=');
  if (sides.length === 1) return <Ex s={s} />;
  return (
    <span dir="ltr" className="wx-ex ox-eq">
      {sides.map((p, i) => <React.Fragment key={i}>{i > 0 && <span className="wx-op">=</span>}<Ex s={p.trim()} /></React.Fragment>)}
    </span>
  );
}
/* Hebrew text with [[math]] inside */
function T({ text }) {
  return String(text).split(/(\[\[.*?\]\])/).map((seg, i) =>
    seg.startsWith('[[') ? <M key={i} s={seg.slice(2, -2)} /> : <React.Fragment key={i}>{seg}</React.Fragment>);
}
/* a value with its unit; a negative value is drawn left-to-right with the real minus sign */
function Val({ v, unit }) {
  return <span className="ox-v"><Ex s={String(v)} />{unit ? <span className="ox-u"> {unit}</span> : null}</span>;
}

const BOX = { type: 'text', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };

export default function CheckTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = checkDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [step, setStep] = useState(0);            // 0 story, 1 Omer, 2 verdict, 3 fix, 4 finished
  const [vals, setVals] = useState(['', '', '']); // the boxes of steps 0, 1 and 3
  const [pick, setPick] = useState(null);         // the verdict chip last pressed: true = "צדק"
  const [msg, setMsg] = useState(null);           // { kind: 'err' | 'warn', text } of the current step
  const [tries, setTries] = useState(0);          // wrong tries in the current step
  const [shown, setShown] = useState([]);         // steps whose answer was shown
  const [count, setCount] = useState(0);
  const inputs = useRef([]);
  const cards = useRef([]);
  const first = useRef(true);

  const boxOf = (s) => (s === 3 ? 2 : s);
  const done = (s) => step > s;
  const finished = step === 4 || (step === 3 && ex.right);
  const anyShown = shown.length > 0;

  // a new step: bring it into view, and on a computer put the cursor in its box
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const c = cards.current[Math.min(step, 3)];
    if (step < 4 && !(step === 3 && ex.right) && c) {
      try { c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
      const inp = inputs.current[boxOf(step)];
      if (inp && fine()) setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 60);
    }
  }, [step, ex]);

  function type(i, v) {
    setVals((vs) => vs.map((x, k) => (k === i ? v : x)));
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function advance() {
    setMsg(null); setTries(0); setPick(null);
    const next = step + 1;
    setStep(next);
    if (next === 4 || (next === 3 && ex.right)) {
      if (!anyShown) setCount((n) => n + 1);
    }
  }
  function verify() {
    if (finished) return;
    const i = boxOf(step), v = vals[i];
    if (!v.trim()) return;                       // nothing typed: the runtime points at the empty box
    const res = step === 0 ? checkStory(v, ex) : step === 1 ? checkOmer(v, ex, tries) : checkFix(v, ex);
    if (res.ok) { advance(); return; }
    if (res.format) {
      setMsg({ kind: 'warn', text: res.msg });
      if (inputs.current[i]) inputs.current[i].focus();
      return;
    }
    setTries((n) => n + 1);
    setMsg({ kind: 'err', text: res.msg });
  }
  function choose(saysRight) {
    if (step !== 2) return;
    setPick(saysRight);
    const res = checkVerdict(saysRight, ex);
    if (res.ok) { advance(); return; }
    setTries((n) => n + 1);
    setMsg({ kind: 'err', text: res.msg });
  }
  function reveal() {
    const i = boxOf(step);
    const value = step === 0 ? String(ex.storyVal) : step === 1 ? String(ex.omerVal) : ex.ans;
    setVals((vs) => vs.map((x, k) => (k === i ? value : x)));
    setShown((s) => [...s, step]);
    setMsg(null); setTries(0);
    setStep(step + 1);
  }
  function fresh() {
    const e = deck.current();
    setEx(e); setStep(0); setVals(['', '', '']); setPick(null); setMsg(null); setTries(0); setShown([]);
    first.current = true;
    // the new exercise on screen: its card just under the top bar (scrolling to the page top hid it on phones, advisor)
    setTimeout(() => { try { const p = document.querySelector('#root [role="tabpanel"]'); const y = p ? p.getBoundingClientRect().top + window.scrollY - 68 : 0; window.scrollTo({ top: Math.max(0, y), behavior: 'instant' }); } catch (err) {} }, 80);
  }

  const X = `[[x=${ex.x}]]`;
  const feedback = (s) => (step === s && msg
    ? <div className={msg.kind === 'err' ? 'fb err' : 'feedback-warn wx-warn'}><T text={msg.text} /></div>
    : null);
  const showBtn = (s) => (step === s && tries >= 3
    ? <button className="btn wx-show ox-show" onClick={reveal}>הצגת התשובה</button>
    : null);
  const stepClass = (s) => `step-card ox-step${done(s) ? (shown.includes(s) ? ' ox-shown' : ' done') : ''}`;
  const head = (s, title, tail) => (
    <div className="ox-head">
      <span className="ox-n" aria-hidden="true">{done(s) && !shown.includes(s) ? <Tick /> : s + 1}</span>
      <span className="ox-t">{title}</span>
      {tail ? <span className="ox-tail">{tail}</span> : null}
    </div>
  );
  const numberStep = (s, title, ask, value) => (
    <div className={stepClass(s)} ref={(el) => { cards.current[s] = el; }}>
      {head(s, title, done(s) ? <Val v={value} unit={ex.unit} /> : null)}
      {!done(s) && (
        <>
          <p className="ox-q"><T text={ask} /></p>
          <div className="ans-row ox-row" data-kp-scope="">
            <span className="ox-field">
              <input
                {...BOX} ref={(el) => { inputs.current[s] = el; }}
                className="ox-in ox-num" value={vals[s]} maxLength={12}
                onChange={(e) => type(s, e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); verify(); } }}
                placeholder="מספר" aria-label={title} data-kp-mode="num"
              />
              <span className="ox-unit">{ex.unit}</span>
            </span>
            <button className="btn bp ox-check" data-kp-ok="" onClick={verify}>בדיקה</button>
          </div>
          {feedback(s)}
          {showBtn(s)}
        </>
      )}
    </div>
  );

  const verdictKnown = step > 2;
  const fixed = step === 4 && !shown.includes(3);

  return (
    <>
      <div className="card wx-card ox-card">
        <div className="wx-top">
          <span className="card-t wx-tag">{ex.tag}</span>
          {count > 0 && <span className="wx-count">{count === 1 ? 'בדקתם ביטוי אחד' : `בדקתם ${count} ביטויים`}</span>}
        </div>
        <p className="wx-story"><T text={ex.tale} /></p>

        <figure className={`ox-note${verdictKnown ? (ex.right ? ' is-right' : ' is-wrong') : ''}`}>
          <figcaption className="ox-who">
            <span className="ox-av" aria-hidden="true">ע</span>
            <span>עומר כתב ביטוי אלגברי {ex.aim}:</span>
          </figcaption>
          <div className="ox-paper">
            <div className={`ox-expr${noteSize(ex.omer)}`}><Ex s={ex.omer} /></div>
            {verdictKnown && <span className="ox-stamp">{ex.right ? 'נכון' : 'לא נכון'}</span>}
            {step === 4 && (
              <div className="ox-fix">
                <span className="ox-fix-t">{fixed ? 'התיקון שלכם' : 'ביטוי נכון'}</span>
                <Ex s={fixed ? vals[2] : ex.ans} />
              </div>
            )}
          </div>
        </figure>

        <p className="wx-ask ox-ask"><T text={`הציבו ${X} בסיפור ובביטוי של עומר, ובדקו אם הוא צדק.`} /></p>
      </div>

      <div className="ox-steps">
        {numberStep(0, 'בסיפור', `לפי הסיפור, כש-${X}: ${ex.q}`, ex.storyVal)}

        {step >= 1 && numberStep(1, 'בביטוי של עומר', `הציבו ${X} בביטוי של עומר, [[${ex.omer}]]. כמה יוצא?`, ex.omerVal)}

        {step >= 2 && (
          <div className={stepClass(2)} ref={(el) => { cards.current[2] = el; }}>
            {head(2, verdictKnown ? (ex.right ? 'עומר צדק' : 'עומר טעה') : 'מה גיליתם?')}
            <div className={`ox-vs${verdictKnown ? (ex.right ? ' eq' : ' ne') : ''}`}>
              <div className="ox-tile"><span className="ox-tile-t">בסיפור</span><Val v={ex.storyVal} unit={ex.unit} /></div>
              <span className="ox-sign" aria-label={verdictKnown ? (ex.right ? 'שווה' : 'לא שווה') : 'שווה?'}>{verdictKnown ? (ex.right ? '=' : '≠') : '?'}</span>
              <div className="ox-tile"><span className="ox-tile-t">אצל עומר</span><Val v={ex.omerVal} unit={ex.unit} /></div>
            </div>
            {!verdictKnown && (
              <>
                <p className="ox-q">האם הביטוי של עומר מתאים לסיפור?</p>
                <div className="choice-row ox-choices">
                  {[[true, 'עומר צדק'], [false, 'עומר טעה']].map(([v, label]) => (
                    <button key={label} className={`choice-btn${pick === v ? (v === ex.right ? ' correct' : ' wrong') : ''}`} onClick={() => choose(v)}>{label}</button>
                  ))}
                </div>
                {feedback(2)}
              </>
            )}
          </div>
        )}

        {step >= 3 && !ex.right && (
          <div className={stepClass(3)} ref={(el) => { cards.current[3] = el; }}>
            {head(3, 'תקנו את הביטוי', done(3) ? <Ex s={shown.includes(3) ? ex.ans : vals[2]} /> : null)}
            {!done(3) && (
              <>
                <p className="ox-q"><T text={`כתבו ביטוי אלגברי נכון ${ex.aim}.`} /></p>
                <div className="ans-row ox-row" data-kp-scope="">
                  <input
                    {...BOX} ref={(el) => { inputs.current[2] = el; }}
                    className="ox-in ox-expr-in" value={vals[2]} maxLength={30}
                    onChange={(e) => type(2, e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); verify(); } }}
                    placeholder="ביטוי עם x" aria-label="הביטוי הנכון"
                    data-kp-mode="math" data-kp-extras="× ÷"
                  />
                  <button className="btn bp ox-check" data-kp-ok="" onClick={verify}>בדיקה</button>
                </div>
                {feedback(3)}
                {!msg && <p className="ox-tip"><T text={`כדי לבדוק את עצמכם: הציבו ${X} בביטוי שלכם. צריך לצאת ${ex.storyVal}, כמו בסיפור.`} /></p>}
                {showBtn(3)}
              </>
            )}
          </div>
        )}
      </div>

      {finished && !anyShown && (
        <div className="banner wx-banner ox-banner">
          {ex.right ? 'כל הכבוד! עומר צדק' : 'כל הכבוד! מצאתם את הטעות ותיקנתם אותה'}
          <div className="wx-lines">
            <div className="wx-line"><span>בסיפור</span><b><Val v={ex.storyVal} unit={ex.unit} /></b></div>
            <div className="wx-line"><span>אצל עומר</span><b><Val v={ex.omerVal} unit={ex.unit} /></b></div>
            {!ex.right && <div className="wx-line"><span>הביטוי הנכון</span><b><Ex s={ex.ans} /></b></div>}
          </div>
          {ex.right ? <Same ex={ex} /> : <p className="ox-why"><span className="ox-why-t">הטעות של עומר: </span><T text={ex.why} /></p>}
          <button className="btn bp" onClick={fresh}>סיפור חדש</button>
        </div>
      )}
      {finished && anyShown && (
        <div className="card ox-end">
          <div className="wx-answer">
            <div className="wx-answer-t">התשובה</div>
            <div className="wx-line"><span>בסיפור</span><b><Val v={ex.storyVal} unit={ex.unit} /></b></div>
            <div className="wx-line"><span>אצל עומר</span><b><Val v={ex.omerVal} unit={ex.unit} /></b></div>
            {!ex.right && <div className="wx-line"><span>הביטוי הנכון</span><b><Ex s={ex.ans} /></b></div>}
            {ex.right ? <Same ex={ex} /> : <p><span className="ox-why-t">הטעות של עומר: </span><T text={ex.why} /></p>}
          </div>
          <div className="center wx-go"><button className="btn bp wx-new" onClick={fresh}>סיפור חדש</button></div>
        </div>
      )}
      {!finished && (
        <div className="center wx-skip">
          <button className="btn wx-other" onClick={fresh}>סיפור אחר</button>
        </div>
      )}
    </>
  );
}

/* Omer was right: his form and the story's form side by side, as one equality */
function Same({ ex }) {
  return (
    <div className="ox-same">
      <p className="ox-why">עומר כתב את הביטוי בדרך אחרת, וזה בסדר: שני הביטויים שווים.</p>
      <div className="ox-same-eq" dir="ltr"><Ex s={ex.omer} /><span className="wx-op">=</span><Ex s={ex.ans} /></div>
    </div>
  );
}

function Tick() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}
