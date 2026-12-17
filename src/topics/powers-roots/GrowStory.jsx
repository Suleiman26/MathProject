'use client';
/* "חיידקים שמכפילים את עצמם" (qtypes pr-1-2-c): a chip of tab "תרגול נוסף" in chapter "1. הבנת חזקות"
   (src/components/MoreTab.jsx via ./more.jsx Ch1More; link ?ch=1. הבנת חזקות&sub=תרגול נוסף&type=pr-1-2-c).
   A growth story that starts from ONE thing and is multiplied by the same number at every stage.
   Step-card 1 "כתבו כחזקה": a base box with a small raised exponent box. Step-card 2 (after step 1 is right)
   "חשבו את התוצאה": the value. Each step-card has its own fixed .step-label (it names the stats rows) and its
   own ONE message slot. After the last right answer: the step turns "done", the banner 120ms later, and a row
   shows the amount stage after stage. "הצגת התשובה" (after 3 wrong tries in a step) ends the card, sends nothing.
   Double taps: "בדיקה" twice within 400ms after a wrong try with the same values = ONE try (a window capture
   listener: mp-runtime listens on the document in the capture phase); "הצגת התשובה" / "תרגיל חדש" ignore taps
   for 400ms after they appear. Held Enter = one check.
   Logic: ./grow-story.js. Styles: src/styles/qt-pr-1-2-c.css (classes pbc-). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-1-2-c.css';
import { M } from '../new/rich';
import { makeDeck, storyOf, checkPower, checkValue, solvedLine, ladder, lesson, countLine, TEXT } from './grow-story';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const AGAIN_MS = 400;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => typeof document !== 'undefined' && document.documentElement.classList.contains('kp-open');
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const focusQuiet = (el, select) => {
  if (!el || !el.isConnected) return;
  try { el.focus({ preventScroll: true }); if (select) el.select(); } catch (e) {}
};
const nb = (s) => String(s).replace(/ /g, ' ');

function topLimit() {
  try {
    if (kpOpen() && window.matchMedia('(max-height: 700px)').matches) return 8;
    const tb = document.querySelector('.mp-topbar');
    return (tb ? Math.max(0, tb.getBoundingClientRect().bottom) : 0) + 12;
  } catch (e) { return 70; }
}
/* keypad open: the lowest of `els` that fits above the keypad, `keep` (the boxes) under the top limit */
function keepAboveKeypad(els, keep) {
  const r = document.documentElement;
  if (!r.classList.contains('kp-open')) return;
  const kp = parseFloat(getComputedStyle(r).getPropertyValue('--kp-h')) || 0;
  const bottom = window.innerHeight - kp - 12;
  const room = keep && keep.isConnected ? keep.getBoundingClientRect().top - topLimit() : Infinity;
  let d = null;
  for (const el of els) {
    if (!el || !el.isConnected) continue;
    const over = el.getBoundingClientRect().bottom - bottom;
    if (over <= room) { d = over > 0 ? over : Math.min(0, room); break; }
  }
  if (d === null) d = room === Infinity ? 0 : room;
  if (Math.abs(d) >= 1) window.scrollBy(0, d);
}
function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - topLimit());
  if (over > 0) window.scrollBy({ top: over, behavior: fine() ? 'smooth' : 'instant' });
}

/* Hebrew with [[math]]: the math piece stays on one line with "ב-" / "ל-" / "מ-" / "ו-" before it and the
   punctuation after it */
function Glued({ text }) {
  const seg = String(text).split(/(\[\[.*?\]\])/);
  const out = [];
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s.startsWith('[[')) { out.push(s); continue; }
    const before = /(?:^|\s)((?:ב-|ל-|מ-|ו-)?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;?]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    out.push(<span className="pbc-glue" key={i}>{pre}<M s={nb(s.slice(2, -2))} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

let ideaShown = false;

export default function GrowStory() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState('pow');   // 'pow' | 'val' | 'done' | 'shown'
  const [base, setBase] = useState('');
  const [exp, setExp] = useState('');
  const [val, setVal] = useState('');
  const [marks, setMarks] = useState({ base: null, exp: null, val: null }); // 'bad' per box
  const [msg, setMsg] = useState(null);         // the ONE message of the open step { kind, text, seq }
  const [tries, setTries] = useState(0);        // counted wrong tries of the open step
  const [win, setWin] = useState(false);
  const [powOk, setPowOk] = useState(false);   // step 1 solved by the student (stays done if step 2 is shown)
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const live = useRef('');
  const winT = useRef(null);
  const wrap = useRef(null);
  const top = useRef(null);
  const baseRef = useRef(null);
  const expRef = useRef(null);
  const valRef = useRef(null);
  const rowRef = useRef(null);
  const goRef = useRef(null);
  const msgRef = useRef(null);
  const step2 = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  const S = storyOf(it);
  live.current = phase === 'pow' ? `${base}|${exp}` : val;

  useEffect(() => { ideaShown = true; }, []);
  useEffect(() => () => clearTimeout(winT.current), []);

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.pbc-check, .pbc-show, .pbc-next');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('pbc-check')) {
        const g = again.current;
        block = !!g && n - g.at < AGAIN_MS && g.v === live.current;
      } else if (t.classList.contains('pbc-show')) block = n - showAt.current < AGAIN_MS;
      else block = n - endAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => {
      if (kpOpen()) keepAboveKeypad([msgRef.current, goRef.current], rowRef.current);
      else bringUp(msgRef.current, rowRef.current);
    }, 160);
    return () => clearTimeout(t);
  }, [msg]);

  // step 2 opens: bring it on screen (step 1's solved line kept); on a computer the cursor in its box
  useEffect(() => {
    if (phase !== 'val') return undefined;
    const t = setTimeout(() => {
      bringUp(step2.current, null);
      if (fine()) focusQuiet(valRef.current);
    }, 200);
    return () => clearTimeout(t);
  }, [phase]);

  // the end: the keypad closes and the top bar comes back; the solved step must not sit under it, then the
  // closing card comes on screen
  useEffect(() => {
    if (phase !== 'done' && phase !== 'shown') return undefined;
    const t = setTimeout(() => {
      try {
        const st = step2.current || top.current;
        if (st && st.isConnected) {
          const tb = document.querySelector('.mp-topbar');
          const limit = (tb ? tb.getBoundingClientRect().height : 0) + 12;
          const y = st.getBoundingClientRect().top;
          if (y < limit) window.scrollBy(0, y - limit);
        }
        bringUp(end.current, st);
        if (fine()) focusQuiet(next.current);
      } catch (e) {}
    }, 260);
    return () => clearTimeout(t);
  }, [phase]);

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }
  function point(el) {
    if (!el) return;
    focusQuiet(el);
    el.classList.remove('mp-need'); void el.offsetWidth; el.classList.add('mp-need');
    setTimeout(() => el.classList.remove('mp-need'), 1400);
  }
  function wrong(r, bads) {
    again.current = { at: now(), v: live.current };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    // the same wrong box again: the shake plays again
    for (const el of bads) if (el && el.classList.contains('bad')) { el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); }
    say('err', r.msg);
  }

  function verify() {
    if (phase !== 'pow' && phase !== 'val') return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === live.current) return;
    if (phase === 'pow') {
      const r = checkPower(it, base, exp, tries);
      if (r.empty) {
        if (msg) setMsg(null);
        if (r.empty !== 'both') point(r.empty === 'base' ? baseRef.current : expRef.current);
        return;
      }
      if (r.note) { say('warn', r.note); if (fine()) focusQuiet(r.box === 'base' ? baseRef.current : expRef.current, true); return; }
      if (r.ok) {
        setMsg(null); setMarks({ base: null, exp: null, val: null });
        setTries(0); again.current = null; showAt.current = -1e9;
        setPowOk(true); setPhase('val');
        return;
      }
      setMarks({ base: r.baseOk ? null : 'bad', exp: r.expOk ? null : 'bad', val: null });
      wrong(r, [!r.baseOk && baseRef.current, !r.expOk && expRef.current]);
      if (fine()) focusQuiet(!r.baseOk ? baseRef.current : expRef.current, true);
      return;
    }
    const r = checkValue(it, val, tries);
    if (r.empty) { if (msg) setMsg(null); return; } // the page itself points at the empty box
    if (r.note) { say('warn', r.note); if (fine()) focusQuiet(valRef.current, true); return; }
    if (r.ok) {
      setMsg(null); setMarks({ base: null, exp: null, val: null });
      endAt.current = now();
      setPhase('done');
      clearTimeout(winT.current);
      winT.current = setTimeout(() => { setWin(true); setCount((n) => n + 1); }, 120);
      return;
    }
    setMarks({ base: null, exp: null, val: 'bad' });
    wrong(r, [valRef.current]);
    if (fine()) focusQuiet(valRef.current, true);
  }
  function edit(which, v) {
    ({ base: setBase, exp: setExp, val: setVal })[which](v);
    setMarks((m) => ({ ...m, [which]: null }));
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function show() {
    if ((phase !== 'pow' && phase !== 'val') || now() - showAt.current < AGAIN_MS) return;
    setMsg(null); setMarks({ base: null, exp: null, val: null });
    endAt.current = now();
    setPhase('shown');
  }
  function fresh() {
    if ((phase === 'done' || phase === 'shown') && now() - endAt.current < AGAIN_MS) return;
    clearTimeout(winT.current);
    setIt(deck.current());
    setRound((n) => n + 1);
    setBase(''); setExp(''); setVal('');
    setMarks({ base: null, exp: null, val: null });
    setMsg(null); setTries(0); setPhase('pow'); setWin(false); setPowOk(false);
    again.current = null; showAt.current = -1e9;
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine()) focusQuiet(baseRef.current);
      } catch (e) {}
    }, 80);
  }

  const enter = (fn) => (x) => { if (x.key === 'Enter') { x.preventDefault(); if (!x.repeat) fn(); } };
  const input = (which, value, ref, label, cls, max, onKey) => (
    <input
      {...BOX} ref={ref} value={value} maxLength={max}
      className={`pbc-in ${cls}${marks[which] ? ` ${marks[which]}` : ''}`}
      onChange={(x) => edit(which, x.target.value)}
      onKeyDown={onKey}
      aria-label={label} data-kp-mode="num"
    />
  );
  const message = msg && (
    <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err pbc-fb' : 'feedback-warn pbc-warn'}>
      <Glued text={msg.text} />
    </div>
  );
  const buttons = (
    <div className={`pbc-go${tries >= 3 ? ' has-show' : ''}`} ref={goRef}>
      <button type="button" className="btn bp pbc-check" data-kp-ok="" onClick={verify}>{TEXT.check}</button>
      {tries >= 3 && <button type="button" className="btn pbc-show" onClick={show}>{TEXT.show}</button>}
    </div>
  );
  const over = phase === 'done' || phase === 'shown';
  const powDone = phase !== 'pow';
  const state = phase === 'shown' ? 'shown' : phase === 'done' ? (win ? 'done' : 'wait') : 'open';

  return (
    <div className="pbc" ref={wrap}>
      <div className="card pbc-card" ref={top}>
        <div className="pbc-top">
          <span className="card-t pbc-tag">{TEXT.title}</span>
          {count > 0 && <span className="pbc-count">{countLine(count)}</span>}
        </div>
        <p className="pbc-intro">{TEXT.intro}</p>
        <div className="pbc-body" key={round}>
          <div className="pbc-story">
            <p className="pbc-text">{S.text}</p>
            <p className="pbc-q">{S.q(it.k)}</p>
          </div>

          <div className={`step-card pbc-step${powOk ? ' done' : ''}${phase === 'shown' && !powOk ? ' pbc-was-shown' : ''}`}>
            <div className="step-label">{TEXT.label1}</div>
            {phase === 'pow' ? (
              <div className="pbc-ask" data-kp-scope="">
                <div className="pbc-pow" dir="ltr" ref={rowRef}>
                  <label className="pbc-field">
                    {input('base', base, baseRef, TEXT.base, 'pbc-base', 5, enter(() => { if (!exp.trim() && expRef.current) expRef.current.focus(); else verify(); }))}
                    <span className="pbc-fl" aria-hidden="true">{TEXT.base}</span>
                  </label>
                  <label className="pbc-field pbc-fexp">
                    {input('exp', exp, expRef, TEXT.exp, 'pbc-exp', 3, enter(verify))}
                    <span className="pbc-fl" aria-hidden="true">{TEXT.exp}</span>
                  </label>
                </div>
                {buttons}
                {message}
              </div>
            ) : (
              <p className={powOk ? 'pbc-done' : 'pbc-shown'}>
                {powOk && <span className="pbc-tick" aria-hidden="true">✓</span>}
                <M s={`${it.b}^${it.k}`} />
              </p>
            )}
          </div>

          {powDone && (
            <div ref={step2} className={`step-card pbc-step pbc-step2${phase === 'done' ? ' done' : ''}${phase === 'shown' ? ' pbc-was-shown' : ''}`}>
              <div className="step-label">{TEXT.label2}</div>
              {phase === 'val' ? (
                <div className="pbc-ask" data-kp-scope="">
                  <div className="pbc-vrow" dir="ltr" ref={rowRef}>
                    <M s={nb(`${it.b}^${it.k} =`)} />
                    {input('val', val, valRef, TEXT.val, 'pbc-val', 7, enter(verify))}
                  </div>
                  {buttons}
                  {message}
                </div>
              ) : (
                <p className={phase === 'shown' ? 'pbc-shown' : 'pbc-done'}>
                  {phase !== 'shown' && <span className="pbc-tick" aria-hidden="true">✓</span>}
                  <M s={nb(solvedLine(it))} />
                </p>
              )}
              {over && (
                <div className="pbc-ladder">
                  <div className="pbc-lh">{S.head}:</div>
                  <ol className="pbc-lr" dir="ltr">
                    {ladder(it).map((r) => (
                      <li key={r.i} className={r.i === it.k ? 'is-last' : ''} style={{ '--i': r.i }}>
                        <small>{r.i}</small><b>{r.v}</b>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {state === 'done' && (
        <div className="banner pbc-banner" ref={end}>
          <p className="pbc-lesson"><Glued text={lesson(it)} /></p>
          <button type="button" className="btn bp pbc-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="card pbc-end" ref={end}>
          <p className="pbc-lesson"><Glued text={lesson(it)} /></p>
          <div className="center"><button type="button" className="btn bp pbc-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {state === 'open' && (
        <div className="center pbc-skip">
          <button type="button" className="btn pbc-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
