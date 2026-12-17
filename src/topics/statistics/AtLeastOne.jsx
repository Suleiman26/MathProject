'use client';
/* "לפחות 6 אחד" (qtypes st-4-1-e): a chip of tab "תרגול נוסף" in chapter "4. הסתברות: מאורע משלים ודו-שלבי"
   (no groups; list ./more.jsx; link …&type=st-4-1-e). Step 1 is the type's own step (frame kind 'own'): the 6 × 6
   table of the outcomes of two dice; a tap on a cell toggles it, a tap on a row / column head marks the whole row /
   column (all of it on; if it is all on already, off). A live count, "בדיקה" (one stats row per check): right →
   the step-card turns "done"; wrong → a NEW fb err; 3 wrong → "הצגת התשובה" (the right cells, nothing sent).
   Once over, the table stays (read-only) with the right cells lit and the shared cell(s) darker.
   Step 2: a num step (the probability, one fraction). Double taps: "בדיקה" again within 400ms with the same cells
   = the same try; "הצגת התשובה" ignores taps for 400ms after it appears (window capture listener: mp-runtime
   listens on the document in the capture phase). Held Enter = one check.
   Frame: ./more-run.jsx. Logic: ./at-least-one.js. Styles: src/styles/qt-st-4-1-e.css (sl6-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-st-4-1-e.css';
import StepRun, { RUN_TEXT } from './more-run';
import { Glued, bringUp, now, AGAIN_MS } from './more-ui';
import { M } from '../new/rich';
import { makeDeck, TEXT, titleOf, D, cellKey, hits, story, checkCells, solved1, ROWS, check2, solved2, lesson } from './at-least-one';

const sigOf = (sel) => [...sel].sort().join(' ');

function GridStep({ it, onEnd }) {
  const [sel, setSel] = useState(() => new Set());
  const [status, setStatus] = useState('open');
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(null);
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const selNow = useRef('');
  const wrap = useRef(null);
  const msgRef = useRef(null);
  selNow.current = sigOf(sel);
  const open = status === 'open';
  const h = hits(it);

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.sl6-check, .sl6-show');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const k = now();
      const g = again.current;
      const block = t.classList.contains('sl6-check') ? !!g && k - g.at < AGAIN_MS && g.s === selNow.current : k - showAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, wrap.current), 160);
    return () => clearTimeout(t);
  }, [msg]);

  function change(next) {
    if (!open) return;
    setSel(next);
    if (msg) setMsg(null);
  }
  const toggle = (c) => { const s = new Set(sel); if (s.has(c)) s.delete(c); else s.add(c); change(s); };
  function band(keys) {
    const s = new Set(sel);
    const all = keys.every((c) => s.has(c));
    keys.forEach((c) => (all ? s.delete(c) : s.add(c)));
    change(s);
  }
  function verify() {
    if (!open) return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.s === selNow.current) return;
    if (!sel.size) return;
    const r = checkCells(it, sel);
    if (r.ok) { setMsg(null); setStatus('done'); onEnd('done'); return; }
    again.current = { at: now(), s: selNow.current };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    seq.current += 1;
    setMsg({ text: r.msg, seq: seq.current });
  }
  function show() {
    if (!open || now() - showAt.current < AGAIN_MS) return;
    setSel(new Set(it.target)); setMsg(null); setStatus('shown'); onEnd('shown');
  }

  const want = new Set(it.target);
  const cellCls = (i, j) => {
    const c = cellKey(i, j);
    if (open) return sel.has(c) ? ' is-on' : '';
    if (!want.has(c)) return ' is-dim';
    return h.includes(i) && h.includes(j) ? ' is-both' : ' is-on';
  };
  return (
    <div className={`step-card sl6-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' sl6-was-shown' : ''}`} ref={wrap}>
      <div className="step-label sl6-label">{TEXT.label1}</div>
      <p className="sl6-cap">{TEXT.caption}</p>
      <div className="sl6-grid" dir="ltr" role="group" aria-label={TEXT.label1} onKeyDown={(e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }}>
        <span className="sl6-corner" aria-hidden="true" />
        {D.map((j) => (
          <button key={`c${j}`} type="button" className="sl6-head" disabled={!open} aria-label={`כל העמודה של ${j}`}
            onClick={() => band(D.map((i) => cellKey(i, j)))}>{j}</button>
        ))}
        {D.map((i) => (
          <React.Fragment key={`r${i}`}>
            <button type="button" className="sl6-head" disabled={!open} aria-label={`כל השורה של ${i}`}
              onClick={() => band(D.map((j) => cellKey(i, j)))}>{i}</button>
            {D.map((j) => (
              <button key={j} type="button" className={`sl6-cell${cellCls(i, j)}`} disabled={!open} aria-pressed={sel.has(cellKey(i, j))}
                aria-label={`${i} ו-${j}`} onClick={() => toggle(cellKey(i, j))}>{i},{j}</button>
            ))}
          </React.Fragment>
        ))}
      </div>
      {open && (
        <>
          <p className="sl6-count" aria-live="polite">{TEXT.count}: <M s={String(sel.size)} /> {sel.size === 1 ? 'תא' : 'תאים'}</p>
          <div className="sl6-go">
            <button type="button" className="btn bp sl6-check" onClick={verify} disabled={!sel.size}>{RUN_TEXT.check}</button>
            {tries >= 3 && <button type="button" className="btn sl6-show" onClick={show}>{RUN_TEXT.show}</button>}
          </div>
        </>
      )}
      {msg && <div key={msg.seq} ref={msgRef} className="fb err sl6-fb"><Glued text={msg.text} /></div>}
      {!open && (
        <div className="stn-solved sl6-solved">
          {status === 'done' && <span className="stn-tick" aria-hidden="true">✓</span>}
          <p className="srn-solved-ln"><Glued text={solved1(it)} /></p>
        </div>
      )}
    </div>
  );
}

export default function AtLeastOne() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="sl6"
      view={(it) => ({
        title: titleOf(it),
        head: <p className="srn-q"><Glued text={story(it)} /></p>,
        steps: [
          { kind: 'own', Comp: GridStep, props: { it } },
          {
            kind: 'num', label: TEXT.label2, rows: ROWS, check: (v) => check2(it, v),
            solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
          },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
