'use client';
/* "מפושט עד הסוף?" (qtypes pr-4-2-h): a chip of tab "תרגול נוסף" in chapter "4. שורשים", group "ב. פישוט שורשים"
   (src/components/MoreTab.jsx via ./more.jsx Ch4More; link ?ch=4. שורשים&sub=תרגול נוסף&type=pr-4-2-h).
   Four writings c√R as big toggle tiles (aria-pressed; every root the shared <Root> via M).
   Step 1 ("אילו מפושטות עד הסוף?"): mark the finished ones, "בדיקה". Nothing marked → feedback-warn (not counted);
   wrong → a NEW "fb err" (counted) about one wrong tile; 3 wrong → "הצגת התשובה" (the right tiles outlined, not
   counted). Step 2 ("פשטו את האחרות"): one row per other tile, c√R = [ ]√[ ] (the second box under the root bar),
   site keypad (data-kp-scope / data-kp-ok), ONE "בדיקה" for all rows (one stats row per check); wrong rows marked;
   3 wrong → "הצגת התשובה". Both found → the banner in the same render as step 2's "done"; otherwise an end card.
   Double taps: a "בדיקה" with the same marks / values within 400ms after a wrong try = ONE try; "הצגת התשובה",
   "תרגיל חדש", "תרגיל אחר" ignore taps for 400ms after they appear (window capture listener). Held Enter = one check.
   Logic: ./simplest-root.js. Styles: src/styles/qt-pr-4-2-h.css (classes pfd-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-4-2-h.css';
import { M } from '../new/rich';
import { Root } from '@/components/Root';
import { makeDeck, check1, check2, answerLine, lesson, countLine, TEXT } from './simplest-root';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false, maxLength: 3, 'data-kp-mode': 'num' };
const AGAIN_MS = 400;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => typeof document !== 'undefined' && document.documentElement.classList.contains('kp-open');
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const focusQuiet = (el) => { if (el && el.isConnected) { try { el.focus({ preventScroll: true }); } catch (e) {} } };
const nb = (s) => String(s).replace(/ /g, ' ');

function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  let bottom = window.innerHeight - 12;
  if (kpOpen()) bottom -= parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kp-h')) || 0;
  let over = el.getBoundingClientRect().bottom - bottom;
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - 70);
  if (over > 0) window.scrollBy({ top: over, behavior: fine() && !kpOpen() ? 'smooth' : 'instant' });
}

function Glued({ text }) {
  const seg = String(text).split(/(\[\[.*?\]\])/);
  const out = [];
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s.startsWith('[[')) { out.push(s); continue; }
    const before = /(?:^|\s)((?:ו-|ב-|ל-|מ-|כ-|ש-)?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;?)]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    out.push(<span className="pfd-glue" key={i}>{pre}<M s={s.slice(2, -2)} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

let ideaShown = false;

export default function SimplestRoot() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [card, setCard] = useState(() => deck.current());
  const [marks, setMarks] = useState([false, false, false, false]);
  const [s1, setS1] = useState('open');          // 'open' | 'done' | 'shown'
  const [t1, setT1] = useState(0);
  const [vals, setVals] = useState([]);
  const [badRows, setBadRows] = useState([]);
  const [okRows, setOkRows] = useState([]);    // after a wrong check: the rows that were right (class "ok": mp-runtime keeps their colour)
  const [s2, setS2] = useState('open');
  const [t2, setT2] = useState(0);
  const [msg, setMsg] = useState(null);           // { step, kind: 'err' | 'warn', text, seq }
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const freshAt = useRef(-1e9);
  const live = useRef({ marks, vals });
  const wrap = useRef(null);
  const top = useRef(null);
  const tiles = useRef(null);
  const step2 = useRef(null);
  const rowsRef = useRef(null);
  const msgRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  live.current = { marks, vals };

  const items = card.items;
  const rows = items.filter((x) => !x.simple);
  const over = s2 !== 'open';
  const perfect = s1 === 'done' && s2 === 'done';

  useEffect(() => { ideaShown = true; }, []);
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.pfd-check, .pfd-show, .pfd-next, .pfd-other');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('pfd-check')) {
        const g = again.current;
        const cur = g && (g.step === 1 ? live.current.marks.join('|') : live.current.vals.join('|'));
        block = !!g && n - g.at < AGAIN_MS && g.v === cur;
      } else if (t.classList.contains('pfd-show')) block = n - showAt.current < AGAIN_MS;
      else if (t.classList.contains('pfd-other')) block = n - freshAt.current < AGAIN_MS;
      else block = n - endAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, msg.step === 1 ? tiles.current : rowsRef.current), 160);
    return () => clearTimeout(t);
  }, [msg]);
  useEffect(() => {
    if (s1 === 'open') return undefined;
    const t = setTimeout(() => {
      bringUp(step2.current, top.current);
      if (fine()) focusQuiet(step2.current && step2.current.querySelector('.pfd-in'));
    }, 140);
    return () => clearTimeout(t);
  }, [s1]);
  useEffect(() => {
    if (s2 === 'open') return undefined;
    endAt.current = now();
    const t = setTimeout(() => { bringUp(end.current, step2.current); if (fine()) focusQuiet(next.current); }, 260);
    return () => clearTimeout(t);
  }, [s2]);

  function say(step, kind, text) { seq.current += 1; setMsg({ step, kind, text, seq: seq.current }); }
  function toggle(i) {
    if (s1 !== 'open') return;
    setMarks((m) => m.map((x, j) => (j === i ? !x : x)));
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function verify1() {
    if (s1 !== 'open') return;
    const g = again.current;
    if (g && g.step === 1 && now() - g.at < AGAIN_MS && g.v === marks.join('|')) return;
    const r = check1(items, marks);
    if (r.note) { say(1, 'warn', r.note); return; }
    if (r.ok) { setMsg(null); setS1('done'); again.current = null; return; }
    again.current = { step: 1, at: now(), v: marks.join('|') };
    if (t1 + 1 === 3) showAt.current = now();
    setT1((n) => n + 1);
    say(1, 'err', r.msg);
  }
  function show1() {
    if (s1 !== 'open' || now() - showAt.current < AGAIN_MS) return;
    setMsg(null); setS1('shown'); again.current = null;
  }
  function verify2() {
    if (s2 !== 'open') return;
    const g = again.current;
    if (g && g.step === 2 && now() - g.at < AGAIN_MS && g.v === vals.join('|')) return;
    const r = check2(rows, vals);
    if (r.empty) { if (msg) setMsg(null); return; }
    if (r.note) { say(2, 'warn', r.note); return; }
    if (r.ok) {
      setMsg(null); setBadRows([]); setOkRows([]); setS2('done');
      if (s1 === 'done') setCount((n) => n + 1);
      return;
    }
    again.current = { step: 2, at: now(), v: vals.join('|') };
    if (t2 + 1 === 3) showAt.current = now();
    setT2((n) => n + 1);
    setBadRows(r.bad);
    setOkRows(rows.map((_, j) => j).filter((j) => !r.bad.includes(j)));
    say(2, 'err', r.msg);
  }
  function show2() {
    if (s2 !== 'open' || now() - showAt.current < AGAIN_MS) return;
    setMsg(null); setBadRows([]); setOkRows([]); setS2('shown');
  }
  function edit(i, v) {
    setVals((a) => { const n = a.slice(); n[i] = v; return n; });
    setBadRows((b) => (b.length ? b.filter((x) => x !== Math.floor(i / 2)) : b));
    setOkRows((b) => (b.length ? b.filter((x) => x !== Math.floor(i / 2)) : b));
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  const onKey = (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) verify2(); } };
  function fresh() {
    if (over && now() - endAt.current < AGAIN_MS) return;
    setCard(deck.current());
    setMarks([false, false, false, false]); setS1('open'); setT1(0);
    setVals([]); setBadRows([]); setOkRows([]); setS2('open'); setT2(0); setMsg(null);
    again.current = null; showAt.current = -1e9; freshAt.current = now();
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  const tileCls = (it, i) => {
    if (s1 === 'open') return marks[i] ? ' is-on' : '';
    if (s1 === 'done') return it.simple ? ' is-simple' : ' is-todo';
    return it.simple ? ' is-simple pfd-reveal' : ' is-todo';
  };
  /* a plain function, not a component: the message element must not be re-created on every render (stats) */
  const msgFor = (step) => (msg && msg.step === step ? (
    <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err pfd-fb' : 'feedback-warn pfd-warn'}><Glued text={msg.text} /></div>
  ) : null);

  return (
    <div className="pfd" ref={wrap} onKeyDown={(e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }}>
      <div className="card pfd-card" ref={top}>
        <div className="pfd-top">
          <span className="card-t pfd-tag">{TEXT.title}</span>
          {count > 0 && <span className="pfd-count">{countLine(count)}</span>}
        </div>
        <p className="pfd-intro">{TEXT.intro}</p>

        <div key={card.key}>
          <div className={`step-card pfd-step${s1 === 'done' ? ' done' : ''}${s1 === 'shown' ? ' pfd-was-shown' : ''}`}>
            <div className="step-label pfd-label">{TEXT.label1}</div>
            <div className="pfd-tiles" ref={tiles} role="group" aria-label={TEXT.label1}>
              {items.map((it, i) => (
                <button key={i} type="button" className={`pfd-tile${tileCls(it, i)}`} aria-pressed={s1 === 'open' ? marks[i] : it.simple}
                  disabled={s1 !== 'open'} onClick={() => toggle(i)}>
                  <span className="pfd-tick" aria-hidden="true" />
                  <M s={it.disp} className="pfd-expr" />
                  {s1 !== 'open' && <span className="pfd-cap">{it.simple ? TEXT.simple : TEXT.todo}</span>}
                </button>
              ))}
            </div>
            {s1 === 'open' && (
              <div className="pfd-go">
                <button type="button" className="btn bp pfd-check" onClick={verify1}>{TEXT.check}</button>
                {t1 >= 3 && <button type="button" className="btn pfd-show" onClick={show1}>{TEXT.show}</button>}
              </div>
            )}
            {s1 === 'open' && msgFor(1)}
          </div>

          {s1 !== 'open' && (
            <div ref={step2} className={`step-card pfd-step2${s2 === 'done' ? ' done' : ''}${s2 === 'shown' ? ' pfd-was-shown' : ''}`}>
              <div className="step-label pfd-label">{TEXT.label2}</div>
              {s2 === 'open' ? (
                <div className="pfd-ask" data-kp-scope="">
                  <div className="pfd-rows" ref={rowsRef}>
                    {rows.map((it, j) => (
                      <div key={j} className={`pfd-row${badRows.includes(j) ? ' is-bad' : ''}`} dir="ltr">
                        <M s={nb(`${it.disp} =`)} className="pfd-q" />
                        <input {...BOX} value={vals[2 * j] || ''} className={`pfd-in${badRows.includes(j) ? ' bad' : okRows.includes(j) ? ' ok' : ''}`}
                          onChange={(e) => edit(2 * j, e.target.value)} onKeyDown={onKey} aria-label={`${it.disp}: המספר שלפני השורש`} />
                        <Root row className="pfd-rad">
                          <input {...BOX} value={vals[2 * j + 1] || ''} className={`pfd-in${badRows.includes(j) ? ' bad' : okRows.includes(j) ? ' ok' : ''}`}
                            onChange={(e) => edit(2 * j + 1, e.target.value)} onKeyDown={onKey} aria-label={`${it.disp}: המספר שבתוך השורש`} />
                        </Root>
                      </div>
                    ))}
                  </div>
                  <div className="pfd-go">
                    <button type="button" className="btn bp pfd-check" data-kp-ok="" onClick={verify2}>{TEXT.check}</button>
                    {t2 >= 3 && <button type="button" className="btn pfd-show" onClick={show2}>{TEXT.show}</button>}
                  </div>
                  {msgFor(2)}
                </div>
              ) : (
                <div className={`pfd-done${s2 === 'done' ? ' is-ok' : ''}`}>
                  {rows.map((it, j) => <p key={j} className="pfd-line"><M s={answerLine(it)} /></p>)}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {over && perfect && (
        <div className="banner pfd-banner" ref={end}>
          <p className="pfd-lesson">{TEXT.win} <Glued text={lesson(items)} /></p>
          <button type="button" className="btn bp pfd-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {over && !perfect && (
        <div className="card pfd-end" ref={end}>
          <p className="pfd-lesson"><Glued text={lesson(items)} /></p>
          <div className="center"><button type="button" className="btn bp pfd-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {!over && (
        <div className="center pfd-skip"><button type="button" className="btn pfd-other" onClick={fresh}>{TEXT.other}</button></div>
      )}
    </div>
  );
}
