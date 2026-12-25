'use client';
/* Shared screen parts of the statistics "תרגול נוסף" types (qtypes st-2-3-g, st-2-4-b, st-2-5-b; list: ./more.jsx).
   Glued: Hebrew with [[math]] and **key words** (bold, in the topic's colour; ../new/rich.jsx) (a math piece stays on one line with its "ב-" / "ו-" … and the punctuation after it).
   NumStep: ONE step-card of number boxes with ONE "בדיקה" (data-kp-ok, the site keypad: data-kp-scope + data-kp-mode).
     Its fixed .step-label names every stats row. A check with a box empty / not a number → a yellow note (not
     counted). Right boxes lock green (class "ok": mp-runtime keeps them); wrong boxes get "bad" and ONE new "fb err"
     holds a line per wrong box (one row per check). All right → the boxes go (no leftover box for mp-runtime to
     paint), `solved` is drawn, the step-card turns "done" and onEnd('done'). 3 wrong checks → "הצגת התשובה"
     (onEnd('shown'), nothing sent). Double taps: "בדיקה" again within 400ms with the same values after a wrong try
     = the same try; "הצגת התשובה" ignores taps for 400ms after it appears (window capture listener: mp-runtime
     listens on the document in the capture phase). Held Enter = one check.
   A row with `frac: true` (qtypes st-3-1-g, st-3-1-c, st-4-1-c) is a stacked fraction: two boxes (numerator over
   denominator, one bar); its value in `vals` is [n, d] (num-check.js checkMixed reads it).
   showAfter (default 3): after how many wrong checks the answer button comes (0 = there from the start).
   Styles: src/styles/qt-st-num.css (classes stn-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-st-num.css';
import { M, keyWords } from '../new/rich';

export const AGAIN_MS = 400;
export const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
export const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
export const kpOpen = () => typeof document !== 'undefined' && document.documentElement.classList.contains('kp-open');
const focusQuiet = (el, select) => {
  if (!el || !el.isConnected) return;
  try { el.focus({ preventScroll: true }); if (select) el.select(); } catch (e) {}
};

export function Glued({ text }) {
  const seg = String(text).split(/(\[\[.*?\]\])/);
  const out = [];
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s.startsWith('[[')) { out.push(s); continue; }
    const before = /(?:^|\s)((?:וב-|ב-|כ-|מ-|ש-|ו-|ל-|ה-|\()?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;?)]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    out.push(<span className="stn-glue" key={i}>{pre}<M s={s.slice(2, -2).replace(/ /g, ' ')} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{keyWords(x)}</React.Fragment> : x));
}

/* no keypad: bring el fully on screen, keeping `keep` at least 70px from the top */
export function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - 70);
  if (over > 0) window.scrollBy({ top: over, behavior: fine() ? 'smooth' : 'instant' });
}
function topLimit() {
  try {
    if (kpOpen() && window.matchMedia('(max-height: 700px)').matches) return 8;
    const tb = document.querySelector('.mp-topbar');
    return (tb ? Math.max(0, tb.getBoundingClientRect().bottom) : 0) + 12;
  } catch (e) { return 70; }
}
/* with the site keypad open: the lowest of `els` that fits sits above the keypad, `keep` stays under the top bar */
export function keepAboveKeypad(els, keep) {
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
/** a new exercise: its tab panel just under the top bar (never the page top) */
export function toPanel(el) {
  try {
    const p = el && (el.closest('[role="tabpanel"]') || el);
    if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
  } catch (e) {}
}

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };

/** tool (optional; fixes board #209): (box) => a helper of the step's one box, drawn between the title and the box while the step is open;
    box.fill(text) writes into it. The helper carries data-mp-aid (src/lib/mp-runtime.js), e.g. components/eqbox/PythSteps.jsx.
    rows: [{ name, unit }]; check(vals) → { empty } | { missing, note } | { ok: [bool], msgs: [text] } */
export function NumStep({ label, rows, check, solved, onEnd, texts, tool, showAfter = 3 }) {
  const [vals, setVals] = useState(() => rows.map((r) => (r.frac ? ['', ''] : '')));
  const [oks, setOks] = useState(() => rows.map(() => false));
  const [bad, setBad] = useState(() => rows.map(() => false));
  const [msg, setMsg] = useState(null);         // { kind: 'err' | 'warn', lines, seq }
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState('open'); // 'open' | 'done' | 'shown'
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const live = useRef('');
  const wrap = useRef(null);
  const ask = useRef(null);
  const goRef = useRef(null);
  const msgRef = useRef(null);
  const ins = useRef([]);
  const dens = useRef([]); // the denominator box of a fraction row
  live.current = vals.map((v) => (Array.isArray(v) ? v.join('/') : v)).join('|');

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.stn-check, .stn-show');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('stn-check')) { const g = again.current; block = !!g && n - g.at < AGAIN_MS && g.v === live.current; }
      else block = n - showAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => {
      if (kpOpen()) keepAboveKeypad([msgRef.current, goRef.current], ask.current);
      else bringUp(msgRef.current, ask.current);
    }, 160);
    return () => clearTimeout(t);
  }, [msg]);

  function say(kind, lines) { seq.current += 1; setMsg({ kind, lines, seq: seq.current }); }
  function end(st) { setMsg(null); setBad(rows.map(() => false)); setStatus(st); onEnd(st); }

  function verify() {
    if (status !== 'open') return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === live.current) return;
    const r = check(vals);
    if (r.empty) { if (msg) setMsg(null); return; }
    if (r.note) {
      say('warn', [r.note]);
      if (fine()) focusQuiet(ins.current[r.missing[0]], true);
      return;
    }
    setOks(r.ok);
    if (r.ok.every(Boolean)) { end('done'); return; }
    again.current = { at: now(), v: live.current };
    if (tries + 1 === showAfter) showAt.current = now();
    setTries((n) => n + 1);
    // the same wrong value again: the shake plays again
    r.ok.forEach((x, i) => {
      if (x || !bad[i]) return;
      [ins.current[i], rows[i].frac && dens.current[i]].forEach((el) => { if (el) { el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); } });
    });
    setBad(r.ok.map((x) => !x));
    say('err', r.msgs);
    if (fine()) focusQuiet(ins.current[r.ok.findIndex((x) => !x)], true);
  }
  function edit(i, v, part) {
    setVals((vs) => vs.map((o, k) => (k !== i ? o : part == null ? v : o.map((x, j) => (j === part ? v : x)))));
    setBad((b) => b.map((o, k) => (k === i ? false : o)));
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function show() {
    if (status !== 'open' || now() - showAt.current < AGAIN_MS) return;
    end('shown');
  }

  const open = status === 'open';
  return (
    <div className={`step-card stn-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' stn-was-shown' : ''}${open && tool ? ' has-tool' : ''}`} ref={wrap}>
      <div className="step-label stn-label">{label}</div>
      {open && tool && tool({ fill: (v) => { edit(0, v); setMsg(null); } })}
      {open && (
        <div className="stn-ask" data-kp-scope="" ref={ask}>
          <div className="stn-rows">
            {rows.map((row, i) => (
              row.frac ? (
                <label className={`stn-row stn-row--fr${oks[i] ? ' is-ok' : ''}`} key={i}>
                  <span className="stn-name">{row.name}</span>
                  <span className="stn-frac" dir="ltr">
                    {[0, 1].map((k) => (
                      <input
                        {...BOX} key={k} ref={(el) => { (k ? dens : ins).current[i] = el; }} value={vals[i][k]} maxLength={4} readOnly={oks[i]}
                        className={`stn-in stn-in--fr${oks[i] ? ' ok' : ''}${bad[i] ? ' bad' : ''}`}
                        onChange={(x) => edit(i, x.target.value, k)}
                        onKeyDown={(x) => { if (x.key === 'Enter') { x.preventDefault(); if (!x.repeat) verify(); } }}
                        aria-label={`${row.name}: ${k ? 'מכנה' : 'מונה'}`} data-kp-mode="num"
                      />
                    )).reduce((a, el) => (a.length ? [...a, <span className="stn-bar" aria-hidden="true" key="bar" />, el] : [el]), [])}
                  </span>
                </label>
              ) : (
              <label className={`stn-row${oks[i] ? ' is-ok' : ''}`} key={i}>
                <span className="stn-name">{row.name}</span>
                <input
                  {...BOX} ref={(el) => { ins.current[i] = el; }} value={vals[i]} maxLength={9} readOnly={oks[i]}
                  className={`stn-in${oks[i] ? ' ok' : ''}${bad[i] ? ' bad' : ''}`}
                  onChange={(x) => edit(i, x.target.value)}
                  onKeyDown={(x) => { if (x.key === 'Enter') { x.preventDefault(); if (!x.repeat) verify(); } }}
                  aria-label={row.name} data-kp-mode="num"
                />
                {row.unit ? <span className="stn-unit">{row.unit}</span> : <span className="stn-unit" aria-hidden="true" />}
              </label>
              )
            ))}
          </div>
          <div className={`stn-go${tries >= showAfter ? ' has-show' : ''}`} ref={goRef}>
            <button type="button" className="btn bp stn-check" data-kp-ok="" onClick={verify}>{texts.check}</button>
            {tries >= showAfter && <button type="button" className="btn stn-show" onClick={show}>{texts.show}</button>}
          </div>
          {msg && (
            <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err stn-fb' : 'feedback-warn stn-warn'}>
              {msg.lines.map((ln, k) => <p className="stn-fb-ln" key={k}><Glued text={ln} /></p>)}
            </div>
          )}
        </div>
      )}
      {!open && <div className="stn-solved">{status === 'done' && <span className="stn-tick" aria-hidden="true">✓</span>}{solved}</div>}
    </div>
  );
}
