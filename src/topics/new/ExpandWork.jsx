'use client';
/* Opening brackets in two written steps (fixes board #175, Sulaiman): the student writes the whole line, like
   in a notebook —   (x − 2)(3x + 4) = 3x² + 4x − 6x − 8      ← step 1: every term of the opened brackets
                                     = 3x² − 2x − 8           ← step 2: like terms collected
   Logic (checked by node): ./expand-work.js. Wrong steps use the site's answer classes (fb err) like the other
   step-by-step chapters; a finished step shows as .step-done; a note that is not a mistake (already collected,
   brackets left, a typo) uses feedback-warn and is not counted.
   data-kp-mode="math": the phone keypad offers x, ², brackets. data-kp-scope / data-kp-ok: its ✓ presses this
   step's own check button. */
import React, { useEffect, useRef, useState } from 'react';
import { checkExpand, checkCombine, isLinear, readTerms, termsText } from './expand-work';
import { M, Rich } from './rich';

const BOX = { type: 'text', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false, 'data-kp-mode': 'math', dir: 'ltr', maxLength: 80 };
const STEPS = [
  { t: 'פתחו סוגריים: כתבו את כל האיברים',
    help: <>כל מכפלה היא איבר נפרד, ועוד לא מכנסים. את <M s="x^2" /> אפשר להקליד גם כך: <bdi dir="ltr" className="nw-xp-code">x^2</bdi></> },
  { t: 'כנסו איברים דומים', help: null },
];
const HELP_LINEAR = 'כל מכפלה היא איבר נפרד, ועוד לא מכנסים.';   // no x² in the question (board #182)

function Msg({ m }) {
  if (!m) return null;
  return m.warn ? <div className="feedback-warn nw-warn"><Rich text={m.warn} /></div> : <div className="fb err"><Rich text={m.err} /></div>;
}

export default function ExpandWork({ xp, hint, locked, onWin, onMiss }) {
  const [stage, setStage] = useState(0);              // 0: step 1, 1: step 2, 2: done
  const [src, setSrc] = useState(['', '']);
  const [msg, setMsg] = useState(null);
  const [done, setDone] = useState([null, null]);     // the accepted lines, as math text
  const box = useRef(null);
  const linear = isLinear(xp.terms);
  // step 2 opens right under step 1: on a computer the cursor moves there (a phone keeps its keypad flow)
  useEffect(() => {
    if (stage !== 1 || !box.current) return;
    try { if (window.matchMedia('(pointer: fine)').matches) box.current.focus({ preventScroll: true }); } catch (e) {}
  }, [stage]);

  function check() {
    if (locked || stage > 1) return;
    const s = src[stage];
    if (!s.trim()) { setMsg({ warn: stage === 0 ? 'כתבו כאן את כל האיברים שמתקבלים מפתיחת הסוגריים.' : 'כתבו כאן את הביטוי אחרי כינוס איברים דומים.' }); return; }
    const r = stage === 0 ? checkExpand(s, xp.terms, xp.expr) : checkCombine(s, xp.result, linear);
    if (r.ok) {
      setDone((d) => d.map((v, i) => (i === stage ? termsText(r.terms) : v)));
      setMsg(null);
      setStage(stage + 1);
      if (stage === 1) onWin();
      return;
    }
    if (r.format) { setMsg({ warn: r.msg }); return; }
    setMsg({ err: r.msg || hint });
    onMiss();
  }
  const type = (v) => { setSrc((o) => o.map((x, i) => (i === stage ? v : x))); if (msg) setMsg(null); };
  // what the student typed, drawn as maths (x^2 → x²), once it reads as an expression
  const typed = stage < 2 && /\^|\*/.test(src[stage]) ? readTerms(src[stage]) : null;

  return (
    <div className="nw-xp">
      {[0, 1].map((i) => i <= stage && (
        <div key={i} className={`nw-xp-step${i < stage ? ' is-past' : ''}`} data-kp-scope="">
          <div className="nw-qi-t">
            <span className={`nw-qi-num${i < stage ? ' nw-xp-ok' : ''}`} aria-hidden="true">{i < stage ? '✓' : i + 1}</span>
            <span className="nw-qi-tt">שלב {i + 1}: {STEPS[i].t}</span>
          </div>
          <div className="nw-xp-line" dir="ltr">
            <span className="nw-xp-lhs"><M s={i === 0 ? `${xp.expr} =` : '='} /></span>
            {i < stage
              ? <span className="nw-xp-done step-done"><M s={done[i]} /></span>
              : <input {...BOX} ref={i === 1 ? box : undefined} className="nw-wk-in nw-xp-in" value={src[i]} readOnly={locked}
                  aria-label={`שלב ${i + 1}: ${STEPS[i].t}`}
                  onChange={(e) => type(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); check(); } }} />}
          </div>
          {i === stage && typed && typed.ok && <div className="nw-xp-show" aria-hidden="true"><M s={termsText(typed.terms)} /></div>}
          {i === stage && STEPS[i].help && <p className="nw-xp-help">{linear ? HELP_LINEAR : STEPS[i].help}</p>}
          {i === stage && !locked && <div className="nw-qi-act"><button type="button" className="btn bp nw-qi-go" data-kp-ok="" onClick={check}>בדיקה</button></div>}
          {i === stage && !locked && <Msg m={msg} />}
        </div>
      ))}
    </div>
  );
}
