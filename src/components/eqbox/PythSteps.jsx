'use client';
/* PythSteps: "מוסיפים משוואה" — a helper of ONE answer box whose number is found with the Pythagorean theorem (fixes board #208, #209,
   Sulaiman: let the student add an equation, and then solve it line by line). Typing the answer directly stays possible.

   The quiet button opens it in the same step card, between the drawing and the answer box (the button itself stands on the title's line,
   so it is on the screen above the phone keypad too):
     1. the student writes the equation with the numbers of this exercise. Any right form is taken: judged by meaning (./pyth-core.js)
     2. the squares are worked out, a box for each
     3. x² alone: the shared EqBox (goal "square"). When only the two numbers have to be joined, its operation box stays away
     4. the root; x is a length, so only the positive one
   Every line stays on the screen. At the end x goes into the exercise's own box, and the student checks the answer there, as always.

   USAGE (StepRun num step: `tool` gets the box's own fill): { kind: 'num', …, tool: (box) => <PythSteps spec={spec} {...box} /> }
     spec   what is known and what x is: see ./pyth-core.js
     fill   (text) => void: puts x into the answer box
   data-mp-aid: a helper inside an exercise. Its mistakes get the usual sound, colour and message, but nothing here is counted: the
   exercise stays one exercise (src/lib/mp-runtime.js). Styles: src/styles/pyth-steps.css (prefix pys-). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/pyth-steps.css';
import EqBox from './EqBox';
import * as P from './pyth-core';
import { Glued, bringUp, keepAboveKeypad, kpOpen, fine, now, AGAIN_MS } from '../../topics/statistics/more-ui';
import { M } from '../../topics/new/rich';
import { readNum } from '../../topics/statistics/num-check';

export const TEXT = { open: 'מוסיפים משוואה', openShort: 'משוואה', close: 'סוגרים', ok: 'אישור',
  done: 'התשובה כבר כתובה למטה. לחצו על בדיקה' };
const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const Eq = ({ s }) => <span className="pys-eq" dir="ltr"><M s={P.pretty(s)} /></span>;
const Plus = () => <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14" /></svg>;
const Shut = () => <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18" /></svg>;

/** what was done, above its line. EqBox's note "מפשטים: 225 − 81" is plain text: its maths part is drawn left to right */
function Did({ text }) {
  const k = text.indexOf(': ');
  return <span className="pys-did">{k < 0 ? text : <>{text.slice(0, k + 2)}<bdi dir="ltr">{text.slice(k + 2)}</bdi></>}</span>;
}

export default function PythSteps({ spec, fill }) {
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState('eq');        // eq → sq → iso → root → done
  const [text, setText] = useState('');
  const [lines, setLines] = useState([]);          // [{ s, d }]: a line, and what was done to reach it
  const [eq, setEq] = useState(null);              // { l: the letter, sq: the line of the squares (./pyth-core.js squaresOf) }
  const [box, setBox] = useState(['', '']);
  const [marks, setMarks] = useState([]);          // per box: 'ok' | 'bad'
  const [iso, setIso] = useState([]);              // the lines EqBox made
  const [n, setN] = useState(null);                // x² = n
  const [ans, setAns] = useState('');
  const [msg, setMsg] = useState(null);            // { err, text, seq }
  const seq = useRef(0), root = useRef(null), work = useRef(null), last = useRef({ at: -1e9, v: '' });

  const say = (t, err) => { seq.current += 1; setMsg({ err, text: t, seq: seq.current }); };
  const focusNow = (sel) => { const el = root.current && root.current.querySelector(sel); if (el) { try { el.focus({ preventScroll: true }); } catch (e) {} } };
  // each stage begins in its own box (phones: the site keypad opens on it)
  useEffect(() => {
    if (!open) return undefined;
    const t = setTimeout(() => {
      if (stage === 'eq') focusNow('.pys-in');
      else if (stage === 'sq') focusNow('.pys-box:not(.ok)');
      else if (stage === 'root') focusNow('.pys-box');
      if (kpOpen()) keepAboveKeypad([work.current], null); else bringUp(work.current, null);
    }, 90);
    return () => clearTimeout(t);
  }, [open, stage]);

  // a message is always in sight, together with the box it speaks about
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => { if (kpOpen()) keepAboveKeypad([work.current], null); else bringUp(work.current, null); }, 160);
    return () => clearTimeout(t);
  }, [msg]);

  /* a double tap is one try */
  const twice = (v) => { const g = last.current, same = now() - g.at < AGAIN_MS && g.v === v; last.current = { at: now(), v }; return same; };
  function toRoot(value, more) { setLines((x) => [...x, ...more]); setN(value); setIso([]); setMsg(null); setStage('root'); }
  function afterSquares(next, from) {
    const plain = P.plainText(next), more = from.length && from[from.length - 1].s === plain ? from : [...from, { s: plain, d: 'מחשבים את הריבועים' }], v = P.alone(next);
    if (v !== null) { toRoot(v, more); return; }
    setLines((x) => [...x, ...more]); setMsg(null); setStage('iso');
  }
  function checkEquation() {
    if (twice(text)) return;
    const r = P.checkEq(spec, text);
    if (r.note || r.msg) { say(r.note || r.msg, !!r.msg); return; }
    const read = P.readEq(text, spec.name), next = P.squaresOf(r.eq), l = r.eq.letter;
    const from = [{ s: read.text }, ...(r.eq.lifted ? [{ s: P.eqLine(r.eq), d: 'מעלים בריבוע את שני האגפים' }] : [])];
    setEq({ l, sq: next }); setBox(next.boxes.map(() => '')); setMarks([]);
    if (!next.boxes.length) { afterSquares(next, from); return; }
    setLines(from); setMsg(null); setStage('sq');
  }
  function checkSquares() {
    if (twice(box.join('|'))) return;
    const vals = box.map(readNum), m = eq.sq.boxes.map((c, i) => (vals[i] === null ? undefined : Math.abs(vals[i] - c.v) < 1e-6 ? 'ok' : 'bad'));
    setMarks(m);
    const bad = m.indexOf('bad'), empty = m.indexOf(undefined);
    if (bad >= 0) { say(P.squareMsg(eq.sq.boxes[bad], vals[bad]), true); return; }
    if (empty >= 0) { say(box[empty].trim() ? 'כתבו מספר בלבד' : 'כתבו כמה שווה כל ריבוע', false); focusNow('.pys-box:not(.ok)'); return; }
    afterSquares(eq.sq, []);
  }
  function rootDone() {
    if (twice(ans)) return;
    const v = readNum(ans);
    if (v === null) { say(ans.trim() ? 'כתבו מספר בלבד' : `כתבו כמה שווה [[${eq.l}]]`, false); return; }
    const r = P.checkRoot(spec, n, v, eq.l);
    if (r !== true) { say(r, true); setMarks(['bad']); return; }
    const exact = Math.abs(v * v - n) < 1e-6, out = P.D(v);
    setLines((x) => [...x, { s: `${eq.l} = √${P.D(n)} ${exact ? '=' : '≈'} ${out}`, d: 'מוציאים שורש. אורך הוא מספר חיובי, לכן לוקחים רק את השורש החיובי' }]);
    setMsg(null); setMarks([]); setStage('done'); fill(out);
    setTimeout(() => {
      const card = root.current && root.current.closest('.step-card'), go = card && card.querySelector('.stn-check');
      bringUp(card, null);
      if (go && fine()) { try { go.focus({ preventScroll: true }); } catch (e) {} }
    }, 120);
  }
  const enter = (f) => (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) f(); } };
  const edit = (f) => (e) => { f(e.target.value); setMsg(null); };
  const setAt = (i) => (v) => { setBox((b) => b.map((o, k) => (k === i ? v : o))); setMarks((m) => m.map((o, k) => (k === i && o === 'bad' ? undefined : o))); };

  const shown = [...lines, ...iso], old = stage === 'iso' ? shown.slice(0, -1) : shown;   // EqBox shows the last one itself
  const at = shown.length ? shown[shown.length - 1].s : '', joins = stage === 'iso' && P.joinsNow(at);   // x² stands alone, two numbers wait
  let b = -1;
  const cell = (c, i) => {
    const sign = c.g < 0 ? '−' : i ? '+' : '', k = c.box ? (b += 1) : -1;
    return (
      <React.Fragment key={`${i}${c.s || c.src}`}>
        {sign && <span className="pys-op">{sign}</span>}
        {c.box ? (
          <input {...BOX} className={`pys-box${marks[k] ? ` ${marks[k]}` : ''}`} value={box[k]} readOnly={marks[k] === 'ok'} maxLength={9} placeholder="?" data-kp-mode="num"
            aria-label={`${c.src} שווה`} onChange={edit(setAt(k))} onKeyDown={enter(checkSquares)} />
        ) : <Eq s={c.s} />}
      </React.Fragment>
    );
  };
  const ask = stage === 'eq' ? `כתבו משוואה לפי משפט פיתגורס. [[x]] הוא ${spec.what}` : stage === 'sq' ? 'כמה שווה כל ריבוע?'
    : stage === 'iso' ? (joins ? (/[−-]/.test(at) ? 'עכשיו מחסרים את המספרים' : 'עכשיו מחברים את המספרים') : `משאירים את [[${eq.l}^2]] לבד באגף אחד`)
    : stage === 'root' ? `איזה מספר חיובי בריבוע הוא [[${P.D(n)}]]?${spec.near ? ' עגלו לשתי ספרות אחרי הנקודה' : ''}` : null;
  return (
    <div className={`pys${open ? ' is-open' : ''}`} ref={root} data-mp-aid="" data-mp-keep="">
      <button type="button" className="pys-open" aria-expanded={open} aria-label={open ? 'סוגרים את המשוואה' : TEXT.open} onClick={() => { setOpen(!open); setMsg(null); }}>
        {open ? <Shut /> : <Plus />}<span className="pys-long">{open ? TEXT.close : TEXT.open}</span><span className="pys-short">{open ? TEXT.close : TEXT.openShort}</span>
      </button>
      {open && (
        <div className="pys-panel">
          {old.length > 0 && (
            <ol className="pys-lines">
              {old.map((x, i) => (
                <li key={`${i}${x.s}`} className={stage === 'done' && i === old.length - 1 ? 'is-end' : ''}>
                  {x.d && <Did text={x.d} />}
                  <Eq s={x.s} />
                </li>
              ))}
            </ol>
          )}
          <div className="pys-work" ref={work}>
            {ask && <p className="pys-ask"><Glued text={ask} /></p>}
            {stage === 'eq' && (
              <div className="pys-row" data-kp-scope="">
                <input {...BOX} className="pys-in" value={text} maxLength={32} data-kp-mode="math" placeholder="… = …" aria-label="המשוואה"
                  onChange={edit((v) => setText(v.replace(/\^2/g, '²')))} onKeyDown={enter(checkEquation)} />
                <button type="button" className="btn bp pys-ok" data-kp-ok="" onClick={checkEquation}>{TEXT.ok}</button>
              </div>
            )}
            {stage === 'sq' && (
              <div className="pys-row is-sq" data-kp-scope="">
                <div className="pys-cells" dir="ltr">{eq.sq.L.map(cell)}<span className="pys-op">=</span>{eq.sq.R.map(cell)}</div>
                <button type="button" className="btn bp pys-ok" data-kp-ok="" onClick={checkSquares}>{TEXT.ok}</button>
              </div>
            )}
            {stage === 'iso' && (
              <div className={`pys-box-tool${joins ? ' is-join' : ''}`}>
                <EqBox equation={P.plainText(eq.sq)} goal="square" chips={[`${eq.l}²`]} numbers="decimal" bare tone="topic" showDone={false}
                  hint={false} showGoal={false}
                  onStep={(s, all) => setIso(all.slice(1).map((x) => ({ s: P.decimals(x.eq), d: P.decimals(x.desc) })))}
                  onSolved={(r, all) => toRoot(r.value, all.slice(1).map((x) => ({ s: P.decimals(x.eq), d: P.decimals(x.desc) })))} />
              </div>
            )}
            {stage === 'root' && (
              <div className="pys-row is-sq" data-kp-scope="">
                <div className="pys-cells" dir="ltr">
                  <Eq s={`${eq.l} =`} />
                  <input {...BOX} className={`pys-box${marks[0] === 'bad' ? ' bad' : ''}`} value={ans} maxLength={9} placeholder="?" data-kp-mode="num" aria-label={`${eq.l} שווה`}
                    onChange={edit((v) => { setAns(v); setMarks([]); })} onKeyDown={enter(rootDone)} />
                </div>
                <button type="button" className="btn bp pys-ok" data-kp-ok="" onClick={rootDone}>{TEXT.ok}</button>
              </div>
            )}
            {msg && <div key={msg.seq} className={msg.err ? 'fb err pys-fb' : 'feedback-warn pys-warn'}><Glued text={msg.text} /></div>}
            {stage === 'done' && <p className="pys-ask is-end">{TEXT.done}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
