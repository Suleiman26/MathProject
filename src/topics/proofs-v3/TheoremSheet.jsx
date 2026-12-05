'use client';
/* Proofs v3: "המשפטים" — a sheet that slides up over the lesson (✕ closes it, the lesson stays behind). One group per
   kind — the chapter's theorems first (משפטים, נובע מהמשפט, then הגדרות, משותף לשני המשולשים…), a theorem and its converse
   side by side — the current chapter first; older chapters (grade 9: "מכיתה ח׳")
   in a closed group. Each entry opens the 4-part card: the wording with אם / אז in two colours · a drawing with only
   that pattern marked · "מתי משתמשים" · one example row. A grade-9 shape card has two columns: properties |
   "כדי להוכיח… מספיק אחד מאלה". "בחנו את עצמכם" runs 6 memory questions of the chapter: one of each kind first
   ("מספיק או לא?" first of all), a new mix every day. */
import React, { useEffect, useRef, useState } from 'react';
import Figure, { marksOfClaims } from './Figure.jsx';
import Pick from './Pick.jsx';
import { Wording } from './ProofBoard.jsx';
import { MathText, Claim, IcClose, IcDown, TriSign } from './ui.jsx';
import { GROUPS } from './model/reasons.js';
import { valuesOfCalc } from './model/calc.js';
import { shuffled } from './model/problem.js';
import { nowISO } from './state.js';

// the sheet's order: the theorems and what follows from them first, then definitions and the rest
const SHEET_GROUPS = [...GROUPS.filter((g) => g.id === 'theorem' || g.id === 'follows'), ...GROUPS.filter((g) => g.id !== 'theorem' && g.id !== 'follows')];

/** The 4-part card. */
export function TheoremCard({ card, R, noPlain = false }) {
  if (card.kind === 'shape') {
    return (
      <div className="pv3-card is-shape">
        <div className="pv3-shape-cols">
          {/* `gender`: 'm' → "אם זה דלתון" (דלתון, טרפז, מלבן, ריבוע); 'f' or none → "אם זו מקבילית" */}
          <div className="pv3-shape-col is-if"><p className="pv3-shape-h">אם {card.this || (card.gender === 'm' ? 'זה' : 'זו')} {card.short}, אז…</p><ul>{card.props.map((x, i) => <li key={i}><MathText s={x} /></li>)}</ul></div>
          {/* "כדי להוכיח שמרובע הוא מלבן, מספיק אחד מאלה" (check 3 g9d #22); `sufficesHead` when the list is not a set of
              alternatives (a trapezoid needs one condition; check 3 g9c U1), and `notes` = how-to lines under it */}
          <div className="pv3-shape-col is-then"><p className="pv3-shape-h">{card.sufficesHead || `כדי להוכיח ${card.short.startsWith('משולש ') ? `שמשולש הוא ${card.short.slice(6)}` : `שמרובע הוא ${card.short}`}, מספיק אחד מאלה:`}</p><ul>{card.suffices.map((x, i) => <li key={i}><MathText s={x} /></li>)}</ul>{card.note && <p className="pv3-shape-note"><MathText s={card.note} /></p>}{(card.notes || []).map((x, i) => <p key={`n${i}`} className="pv3-shape-note"><MathText s={x} /></p>)}</div>
        </div>
        {card.fig && <div className="pv3-stage is-small"><Figure fig={card.fig} marks={marksOfClaims(card.fig, card.marks || [])} values={valuesOfCalc({ marks: card.marks || [] }, card.fig)} label={card.short} compact /></div>}
      </div>
    );
  }
  return (
    <div className="pv3-card">
      {card.plain && !noPlain && <p className="pv3-card-plain"><span className="pv3-card-k">במילים פשוטות</span><MathText s={card.plain} /></p>}
      {card.fig && <div className="pv3-stage is-small"><Figure fig={card.fig} marks={marksOfClaims(card.fig, card.marks || [])} values={valuesOfCalc({ marks: card.marks || [] }, card.fig)} label={`ציור: ${card.short}`} compact /></div>}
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
      {open && <TheoremCard card={card} R={R} noPlain />}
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
  // a theorem and its converse(s) sit together (in the theorem's group), as one pair
  const groupsOf = (ch) => {
    const all = (ch.cards || []).map((id) => R[id]).filter(Boolean);
    const conv = (c) => all.filter((x) => x.converseOf === c.id);
    const placed = new Set();
    return SHEET_GROUPS.map((g) => {
      const items = [];
      for (const c of all.filter((x) => x.group === g.id)) {
        if (placed.has(c.id) || (c.converseOf && all.some((x) => x.id === c.converseOf))) continue;
        placed.add(c.id);
        const cs = conv(c).filter((x) => !placed.has(x.id));
        cs.forEach((x) => placed.add(x.id));
        items.push(cs.length ? { pair: [c, ...cs] } : { card: c });
      }
      return { ...g, items };
    }).filter((g) => g.items.length);
  };
  const startQuiz = () => {
    // a new mix every day: one of each kind first ("is it enough?" first of all), each card at most once while it can be
    const day = nowISO().slice(0, 10);
    const KINDS = ['enough', 'complete', 'which', 'follows'];
    const by = Object.fromEntries(KINDS.map((k) => [k, shuffled(memory.filter((m) => m.kind === k), `${day}:${k}`)]));
    const out = [], cards = new Set();
    for (let round = 0; out.length < 6 && round < 8; round++) {
      for (const k of KINDS) {
        if (out.length >= 6) break;
        const list = by[k];
        const i = list.findIndex((m) => !cards.has(m.theorem));
        const m = i >= 0 ? list.splice(i, 1)[0] : round > 1 ? list.shift() : null;
        if (m) { out.push(m); cards.add(m.theorem); }
      }
    }
    const rest = shuffled(memory.filter((m) => !out.includes(m) && !KINDS.includes(m.kind)), day);
    setQuiz({ list: [...out, ...rest].slice(0, 6), i: 0, right: 0 });
  };
  const entry = (c, refOn = true) => <Entry key={c.id} card={c} R={R} open={open.has(c.id)} onToggle={() => toggle(c.id)} refFn={refOn ? (el) => { refs.current[c.id] = el; } : () => {}} />;

  return (
    <div className="pv3-sheet-bg" onClick={onClose}>
      <div className="pv3-sheet" role="dialog" aria-modal="true" aria-labelledby="pv3-th-t" onClick={(e) => e.stopPropagation()}>
        <div className="pv3-sheet-h">
          <span className="pv3-sheet-ic"><TriSign /></span>
          <div><h2 id="pv3-th-t" className="pv3-sheet-t">המשפטים</h2>{cur && <p className="pv3-sheet-s"><MathText s={cur.name} /></p>}</div>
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
                  {g.items.map((it) => (it.pair
                    ? (
                      <div key={it.pair[0].id} className="pv3-pair" role="group" aria-label={`${it.pair[0].short} והמשפט ההפוך`}>
                        <p className="pv3-pair-t">משפט ← והמשפט ההפוך שלו</p>
                        <div className="pv3-pair-b">{it.pair.map((c, k) => <div key={c.id} className={`pv3-pair-c${k ? ' is-conv' : ''}`}>{k > 0 && <span className="pv3-pair-k">הפוך</span>}{entry(c)}</div>)}</div>
                      </div>
                    )
                    : entry(it.card)))}
                </div>
              ))}
              {older.length > 0 && (
                <div className="pv3-group is-older">
                  <button type="button" className="pv3-older-h" aria-expanded={olderOpen} onClick={() => setOlderOpen(!olderOpen)}>{older[0].grade === 8 && cur && cur.grade === 9 ? 'מכיתה ח׳' : 'מפרקים קודמים'}<IcDown /></button>
                  {olderOpen && older.flatMap((ch) => groupsOf(ch).flatMap((g) => g.items.flatMap((it) => it.pair || [it.card]))).filter((c, i, a) => a.findIndex((x) => x.id === c.id) === i).map((c) => entry(c, false))}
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
