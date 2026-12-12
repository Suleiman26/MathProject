'use client';
/* Ch. 2 › "מעורב: פירוק לגורמים" (fixes board #177): only factoring, the chapter's three kinds in random order.
   Step 1: which method fits. Step 2: write the whole factorisation. Logic and tests: ./mix-factor.js.
   Same cards, buttons and answer classes as the topic's other practice (SubSection3A), so the site's stats,
   sounds and phone keypad work as they do there. A note that is not a mistake uses feedback-warn (not counted). */
import React, { useEffect, useRef, useState } from 'react';
import { METHODS, makeMix, nextKind, checkMethod, checkFactored, exprText, solution } from './mix-factor';

const L = ({ children }) => <bdi dir="ltr" className="ea-m">{children}</bdi>;
const HINT = {
  common: 'מוציאים לפני הסוגריים את הגורם הגדול ביותר שמחלק את כל האיברים.',
  trinomial: 'מחפשים שני מספרים: המכפלה שלהם היא המספר החופשי, והסכום שלהם הוא המקדם של x.',
  formula: 'מזהים את a ואת b, ומציבים בנוסחה המתאימה.',
};

function Msg({ m }) {
  if (!m) return null;
  return <div className={m.kind === 'note' ? 'feedback-warn' : m.kind === 'ok' ? 'feedback-ok' : 'feedback-err'} style={{ marginTop: 10, textAlign: 'center' }}>{m.text}</div>;
}

export default function MixFactor({ level, makeFormula }) {
  const draw = (bag, last) => { const r = nextKind(bag, last); return { ex: makeMix(level, r.kind, makeFormula), bag: r.bag }; };
  const [cur, setCur] = useState(() => draw([], null));
  const [chosen, setChosen] = useState(null);
  const [wrong, setWrong] = useState(null);
  const [inp, setInp] = useState('');
  const [msg, setMsg] = useState(null);          // { kind: 'err' | 'note' | 'ok', text }
  const [misses, setMisses] = useState(0);       // in step 2
  const [end, setEnd] = useState(null);          // 'solved' | 'shown'
  const box = useRef(null);
  const { ex } = cur;
  // step 2 opens under step 1: on a computer the cursor moves there (a phone keeps its keypad flow)
  useEffect(() => {
    if (!chosen || !box.current) return;
    try { if (window.matchMedia('(pointer: fine)').matches) box.current.focus({ preventScroll: true }); } catch (e) {}
  }, [chosen]);

  function next() { setCur(draw(cur.bag, ex.kind)); setChosen(null); setWrong(null); setInp(''); setMsg(null); setMisses(0); setEnd(null); }
  function choose(k) {
    if (chosen) return;
    const r = checkMethod(ex, k);
    if (!r.ok) { setWrong(k); setMsg({ kind: 'err', text: '✗ ' + r.why }); return; }
    setWrong(null); setChosen(k); setMsg(r.note ? { kind: 'ok', text: '✓ ' + r.note } : null);
  }
  function check() {
    if (end) return;
    const r = checkFactored(inp, ex);
    if (r.code === 'ok') { setMsg(null); setEnd('solved'); return; }
    if (r.code === 'empty') { setMsg({ kind: 'note', text: 'כתבו כאן את הביטוי אחרי הפירוק.' }); return; }
    if (r.code === 'syntax') { setMsg({ kind: 'note', text: 'הביטוי לא כתוב נכון. בדקו את הסוגריים ואת הסימנים.' }); return; }
    if (r.code === 'open') { setMsg({ kind: 'note', text: 'זה אותו ביטוי, אבל הוא עוד לא כתוב כמכפלה.' }); return; }
    setMisses((n) => n + 1);
    if (r.code === 'partial') { setMsg({ kind: 'err', text: '✗ המכפלה נכונה, אבל הפירוק לא מלא: אפשר עוד לפרק את מה שבסוגריים.' }); return; }
    setMsg({ kind: 'err', text: r.opened
      ? <>✗ כשפותחים את הסוגריים שכתבתם מתקבל <L>{r.opened}</L>, ולא <L>{exprText(ex.c)}</L>. {misses > 0 && HINT[chosen]}</>
      : <>✗ לא נכון. {HINT[chosen]}</> });
  }

  return (
    <div className="ea-mix">
      <div className="eq-card">
        <div className="phase-title">פרקו לגורמים:</div>
        <div className="eq-row" style={{ fontSize: 24 }}><bdi dir="ltr">{exprText(ex.c)}</bdi></div>
      </div>

      <div className="eq-card" style={{ opacity: chosen ? 0.6 : 1 }}>
        <div className="phase-title">שלב 1 — איזו שיטה מתאימה?</div>
        <div className="ea-mix-opts" role="group" aria-label="שיטת הפירוק">
          {METHODS.map((o) => (
            <button key={o.k} type="button" disabled={!!chosen} aria-pressed={chosen === o.k}
              className={`btn-formula${chosen === o.k ? ' selected' : ''}${wrong === o.k ? ' wrong-pick' : ''}`}
              onClick={() => choose(o.k)}>{o.label}</button>))}
        </div>
        {!chosen && <Msg m={msg} />}
      </div>

      {chosen && (
        <div className="eq-card" style={{ opacity: end ? 0.6 : 1 }} data-kp-scope="">
          <div className="phase-title">שלב 2 — כתבו את הביטוי כמכפלה:</div>
          <div className="ea-mix-line" dir="ltr">
            <input ref={box} type="text" className="math-input ea-mix-in" dir="ltr" data-kp-mode="math" maxLength={40}
              autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label="הפירוק לגורמים"
              value={inp} disabled={!!end} onChange={(e) => { setInp(e.target.value); if (msg) setMsg(null); }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); check(); } }} />
            {!end && <button type="button" className="btn btn-success" data-kp-ok="" onClick={check}>✓ בדוק</button>}
          </div>
          {!end && <Msg m={msg} />}
          {!end && misses >= 3 && <div className="ea-mix-show"><button type="button" className="btn" onClick={() => { setMsg(null); setEnd('shown'); }}>הצגת הפתרון</button></div>}
        </div>)}

      {end === 'solved' && <div className="success-banner">✅ מצוין! <bdi dir="ltr">{exprText(ex.c)} = {ex.answer}</bdi></div>}
      {end === 'shown' && (
        <div className="eq-card ea-mix-sol">
          <div className="phase-title">הפתרון</div>
          {solution(ex).map((s, i) => <p key={i}>{s.split(/[\u2066\u2069]/).map((t, k) => (k % 2 ? <L key={k}>{t}</L> : t))}</p>)}
          <p className="ea-mix-ans"><bdi dir="ltr">{exprText(ex.c)} = {ex.answer}</bdi></p>
        </div>)}
      {end && <div style={{ textAlign: 'center', marginTop: 14 }}><button type="button" className="btn btn-new" onClick={next}>תרגיל חדש ↺</button></div>}
    </div>);
}
