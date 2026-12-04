'use client';
/* Proofs v3: "המשפטים" — a sheet that slides up over the lesson (✕ closes it, the lesson stays behind). One group per
   kind (משפטים, נובע מהמשפט, הגדרות, רואים בציור…), the current chapter first; older chapters (grade 9: "מכיתה ח׳")
   in a closed group. Each entry opens the 4-part card: the wording with אם / אז in two colours · a drawing with only
   that pattern marked · "מתי משתמשים" · one example row. A grade-9 shape card has two columns: properties |
   "כדי להוכיח… מספיק אחד מאלה". "בחנו את עצמכם" runs the memory questions of the chapter. */
import React, { useEffect, useRef, useState } from 'react';
import Figure, { marksOfClaims } from './Figure.jsx';
import Pick from './Pick.jsx';
import { Wording } from './ProofBoard.jsx';
import { MathText, Claim, IcClose, IcDown, TriSign } from './ui.jsx';
import { GROUPS } from './model/reasons.js';

/** The 4-part card. */
export function TheoremCard({ card, R }) {
  if (card.kind === 'shape') {
    return (
      <div className="pv3-card is-shape">
        <div className="pv3-shape-cols">
          <div className="pv3-shape-col is-if"><p className="pv3-shape-h">אם זו {card.short}, אז…</p><ul>{card.props.map((x, i) => <li key={i}><MathText s={x} /></li>)}</ul></div>
          <div className="pv3-shape-col is-then"><p className="pv3-shape-h">כדי להוכיח {card.short}, מספיק אחד מאלה:</p><ul>{card.suffices.map((x, i) => <li key={i}><MathText s={x} /></li>)}</ul></div>
        </div>
        {card.fig && <div className="pv3-stage is-small"><Figure fig={card.fig} marks={marksOfClaims(card.fig, card.marks || [])} label={card.short} compact /></div>}
      </div>
    );
  }
  return (
    <div className="pv3-card">
      {card.plain && <p className="pv3-card-plain"><span className="pv3-card-k">במילים פשוטות</span><MathText s={card.plain} /></p>}
      {card.fig && <div className="pv3-stage is-small"><Figure fig={card.fig} marks={marksOfClaims(card.fig, card.marks || [])} label={`ציור: ${card.short}`} compact /></div>}
      <p className="pv3-card-full"><span className="pv3-card-k">הניסוח המלא</span><Wording card={card} /></p>
      {card.when && <p className="pv3-card-when"><span className="pv3-card-k">מתי משתמשים</span><MathText s={card.when} /></p>}
      {card.example && (
        <p className="pv3-card-ex"><span className="pv3-card-k">דוגמה</span><Claim c={card.example.claim} /><span className="pv3-rchip is-static">{R[card.example.reason] ? R[card.example.reason].short : card.example.reason}</span></p>
      )}
    </div>
  );
}

function Entry({ card, R, open, onToggle, refFn }) {
  return (
    <div className={`pv3-entry${open ? ' is-open' : ''}`} ref={refFn}>
      <button type="button" className="pv3-entry-h" aria-expanded={open} onClick={onToggle}>
        <span className="pv3-entry-ic"><TriSign /></span>
        <span className="pv3-entry-tx"><b>{card.short}</b><span><MathText s={card.plain || card.full} /></span></span>
        <IcDown className="pv3-ic pv3-entry-go" />
      </button>
      {open && <TheoremCard card={card} R={R} />}
    </div>
  );
}

export default function TheoremSheet({ chapters, R, focusId, onClose, memory = [], onMemory }) {
  const [open, setOpen] = useState(() => new Set(focusId ? [focusId] : []));
  const [olderOpen, setOlderOpen] = useState(false);
  const [quiz, setQuiz] = useState(null);         // { list, i }
  const close = useRef(null), refs = useRef({});
  useEffect(() => {
    if (close.current) close.current.focus();
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    const html = document.documentElement; html.classList.add('pv3-sheet-open');
    return () => { window.removeEventListener('keydown', k); html.classList.remove('pv3-sheet-open'); };
  }, [onClose]);
  useEffect(() => {
    if (!focusId) return;
    const el = refs.current[focusId];
    if (el && el.scrollIntoView) { try { el.scrollIntoView({ block: 'start' }); } catch { /* old browsers */ } }
  }, [focusId]);
  const toggle = (id) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const [cur, ...older] = chapters;
  const groupsOf = (ch) => GROUPS.map((g) => ({ ...g, cards: (ch.cards || []).map((id) => R[id]).filter((c) => c && c.group === g.id) })).filter((g) => g.cards.length);
  const startQuiz = () => {
    const list = [...memory].sort((a, b) => (a.id < b.id ? -1 : 1));
    // one of each card first, then the rest: a short, mixed set
    const seen = new Set(), first = [], rest = [];
    for (const m of list) (seen.has(m.theorem) ? rest : (seen.add(m.theorem), first)).push(m);
    setQuiz({ list: [...first, ...rest].slice(0, 6), i: 0, right: 0 });
  };

  return (
    <div className="pv3-sheet-bg" onClick={onClose}>
      <div className="pv3-sheet" role="dialog" aria-modal="true" aria-labelledby="pv3-th-t" onClick={(e) => e.stopPropagation()}>
        <div className="pv3-sheet-h">
          <span className="pv3-sheet-ic"><TriSign /></span>
          <div><h2 id="pv3-th-t" className="pv3-sheet-t">המשפטים</h2>{cur && <p className="pv3-sheet-s">{cur.name}</p>}</div>
          <button ref={close} type="button" className="pv3-x" onClick={onClose} aria-label="סגירה"><IcClose /></button>
        </div>
        <div className="pv3-sheet-b">
          {quiz ? (
            quiz.i < quiz.list.length ? (
              <Pick key={quiz.list[quiz.i].id} q={quiz.list[quiz.i]} once label={`בחנו את עצמכם · ${quiz.i + 1} מתוך ${quiz.list.length}`}
                onDone={(right) => { if (onMemory) onMemory(quiz.list[quiz.i].theorem, right); setQuiz({ ...quiz, i: quiz.i + 1, right: quiz.right + (right ? 1 : 0) }); }} />
            ) : (
              <div className="pv3-quiz-end">
                <p className="pv3-quiz-n">{quiz.right} מתוך {quiz.list.length}</p>
                <p>{quiz.right === quiz.list.length ? 'כל הכבוד — המשפטים איתכם.' : 'כדאי לפתוח את הכרטיסים של מה שלא הצליח, ולנסות שוב מחר.'}</p>
                <button type="button" className="pv3-main" onClick={() => setQuiz(null)}><span>חזרה למשפטים</span></button>
              </div>
            )
          ) : (
            <>
              {memory.length > 0 && <button type="button" className="pv3-quiz-go" onClick={startQuiz}>בחנו את עצמכם</button>}
              {cur && groupsOf(cur).map((g) => (
                <div key={g.id} className="pv3-group">
                  <p className="pv3-group-t">{g.he}</p>
                  {g.cards.map((c) => <Entry key={c.id} card={c} R={R} open={open.has(c.id)} onToggle={() => toggle(c.id)} refFn={(el) => { refs.current[c.id] = el; }} />)}
                </div>
              ))}
              {older.length > 0 && (
                <div className="pv3-group is-older">
                  <button type="button" className="pv3-older-h" aria-expanded={olderOpen} onClick={() => setOlderOpen(!olderOpen)}>{older[0].grade === 8 && cur && cur.grade === 9 ? 'מכיתה ח׳' : 'מפרקים קודמים'}<IcDown /></button>
                  {olderOpen && older.flatMap((ch) => groupsOf(ch).flatMap((g) => g.cards)).filter((c, i, a) => a.findIndex((x) => x.id === c.id) === i).map((c) => <Entry key={c.id} card={c} R={R} open={open.has(c.id)} onToggle={() => toggle(c.id)} refFn={() => {}} />)}
                </div>
              )}
              <p className="pv3-sheet-note">כאן רק משפטים, הגדרות ותכונות. חישובים לא נמצאים כאן.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
