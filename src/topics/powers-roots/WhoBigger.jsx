'use client';
/* "מי גדול יותר?" (qtypes pr-3-6-h): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ו. חזקה שלילית"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-6-h).
   A fact line (x > 1 or 0 < x < 1). Step 1 ("מי גדול יותר?"): two big choice-btn with the two powers. Right →
   "correct"; wrong → "wrong" + a NEW "fb err" hint, the right one outlined (never "correct": not counted).
   Step 2 ("בודקים בהצבה"): x = 2 / 3 / ½ / ⅓; one box per power for its value (a whole number, or the
   denominator of 1/□). Site keypad (data-kp-scope, data-kp-ok). Right → "done" + the comparison line. Wrong →
   a NEW "fb err" (counted). 3 tries → "הצגת התשובה". Step 1 right first time and step 2 solved → banner
   ("win"); otherwise an end card. Double taps: answered pills are disabled; "בדיקה" twice within 400ms with the
   same values = one try; "הצגת התשובה" / "תרגיל חדש" / "תרגיל אחר" ignore taps for 400ms after they appear
   (window capture listener: mp-runtime listens on the document in the capture phase). Held Enter = one check.
   Logic: ./who-bigger.js. Styles: src/styles/qt-pr-3-6-h.css (classes pgb-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-3-6-h.css';
import { M } from '../new/rich';
import { makeDeck, winner, valueAt, sample, fact, pw, pickHint, check, compareLine, lesson, countLine, TEXT } from './who-bigger';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false, maxLength: 3 };
const AGAIN_MS = 400;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => typeof document !== 'undefined' && document.documentElement.classList.contains('kp-open');
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const focusQuiet = (el) => { if (el && el.isConnected) { try { el.focus({ preventScroll: true }); } catch (e) {} } };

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
    const before = /(?:^|\s)((?:ו-|ב-|ל-|מ-|כש-|\()?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;?)]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    out.push(<span className="pgb-glue" key={i}>{pre}<M s={s.slice(2, -2)} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

export default function WhoBigger() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [card, setCard] = useState(() => deck.current());
  const [s1, setS1] = useState('open');          // 'open' | 'done' | 'missed'
  const [vals, setVals] = useState(['', '']);
  const [bad, setBad] = useState(-1);            // the red box
  const [msg, setMsg] = useState(null);
  const [tries, setTries] = useState(0);
  const [s2, setS2] = useState('open');          // 'open' | 'done' | 'shown'
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const endAt = useRef(-1e9);
  const freshAt = useRef(-1e9);
  const live = useRef(vals);
  const wrap = useRef(null);
  const top = useRef(null);
  const step2 = useRef(null);
  const msgRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  live.current = vals;
  const { it, v, order } = card;
  const w = winner(it);
  const over = s2 !== 'open';
  const perfect = s1 === 'done' && s2 === 'done';

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.pgb-check, .pgb-show, .pgb-next, .pgb-other');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('pgb-check')) {
        const g = again.current;
        block = !!g && n - g.at < AGAIN_MS && g.v === live.current.join('|');
      } else if (t.classList.contains('pgb-show')) block = n - showAt.current < AGAIN_MS;
      else if (t.classList.contains('pgb-next')) block = n - endAt.current < AGAIN_MS;
      else block = n - freshAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);
  useEffect(() => {
    if (s1 === 'open') return undefined;
    const t = setTimeout(() => bringUp(step2.current, top.current), 60);
    return () => clearTimeout(t);
  }, [s1]);
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, step2.current || top.current), 160);
    return () => clearTimeout(t);
  }, [msg]);
  useEffect(() => {
    if (!over) return undefined;
    endAt.current = now();
    const t = setTimeout(() => { bringUp(end.current, step2.current); if (fine()) focusQuiet(next.current); }, 260);
    return () => clearTimeout(t);
  }, [over]);

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }
  function pick(e) {
    if (s1 !== 'open') return;
    if (e === w) { setS1('done'); return; }
    setS1('missed');
    say('pick', pickHint(it, v));
  }
  function verify() {
    if (s2 !== 'open' || s1 === 'open') return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === vals.join('|')) return;
    const r = check(it, v, order, vals);
    if (r.empty) { if (msg) setMsg(null); return; }
    if (r.note) { say('warn', r.note); return; }
    if (r.ok) {
      setMsg(null); setBad(-1);
      setS2('done');
      if (s1 === 'done') setCount((n) => n + 1);
      return;
    }
    again.current = { at: now(), v: vals.join('|') };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    setBad(r.bad);
    say('err', r.msg);
  }
  function edit(i, val) {
    setVals((a) => { const n = a.slice(); n[i] = val; return n; });
    setBad(-1);
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function show() {
    if (s2 !== 'open' || now() - showAt.current < AGAIN_MS) return;
    setMsg(null); setBad(-1);
    setS2('shown');
  }
  function fresh() {
    if (over && now() - endAt.current < AGAIN_MS) return;
    setCard(deck.current());
    setS1('open'); setVals(['', '']); setBad(-1); setMsg(null); setTries(0); setS2('open');
    again.current = null; showAt.current = -1e9; freshAt.current = now();
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine() && top.current) top.current.focus({ preventScroll: true });
      } catch (e) {}
    }, 80);
  }
  const onKey = (e) => {
    if (e.key !== 'Enter') return;
    if (e.target && e.target.tagName === 'INPUT') { e.preventDefault(); if (!e.repeat) verify(); return; }
    if (e.repeat) e.preventDefault();
  };
  const optCls = (e) => {
    if (s1 === 'open') return '';
    if (e === w) return s1 === 'done' ? ' correct' : ' pgb-reveal';
    return s1 === 'missed' ? ' wrong' : ' pgb-off';
  };
  const valRow = (e, i) => {
    const val = valueAt(it, e);
    const input = (
      <input {...BOX} value={vals[i]} className={`pgb-in${bad === i ? ' bad' : ''}`} onChange={(x) => edit(i, x.target.value)}
        aria-label={`הערך של ${v} בחזקת ${e}`} data-kp-mode="num" />
    );
    return (
      <div className="pgb-vrow" dir="ltr" key={i}>
        <M s={`${pw(v, e)} =`} />
        {val.frac ? <span className="nw-fr pgb-fr"><span>1</span><span>{input}</span></span> : input}
      </div>
    );
  };

  return (
    <div className="pgb" ref={wrap} onKeyDown={onKey}>
      <div className="card pgb-card" ref={top} tabIndex={-1} key={card.key}>
        <div className="pgb-top">
          <span className="card-t pgb-tag">{TEXT.title}</span>
          {count > 0 && <span className="pgb-count">{countLine(count)}</span>}
        </div>
        <p className="pgb-intro">{TEXT.intro}</p>
        <p className="pgb-fact">נתון ש-<M s={fact(it, v).replace(/ /g, ' ')} /></p>
        <div className={`step-card pgb-step${s1 === 'done' ? ' done' : ''}${s1 === 'missed' ? ' pgb-missed' : ''}`}>
          <div className="step-label pgb-label">{TEXT.pick}</div>
          <div className="pgb-opts" role="group" aria-label={TEXT.pick} dir="ltr">
            {order.map((e) => (
              <button key={e} type="button" className={`choice-btn pgb-opt${optCls(e)}`} disabled={s1 !== 'open'}
                aria-label={`${v} בחזקת ${e}`} onClick={() => pick(e)}><M s={pw(v, e)} /></button>
            ))}
          </div>
          {msg && msg.kind === 'pick' && s1 === 'missed' && <div key={msg.seq} className="fb err pgb-fb"><Glued text={msg.text} /></div>}
        </div>

        {s1 !== 'open' && (
          <div className={`step-card pgb-step2${s2 === 'done' ? ' done' : ''}${s2 === 'shown' ? ' pgb-was-shown' : ''}`} ref={step2}>
            <div className="step-label pgb-label">{TEXT.sub}</div>
            <p className="pgb-put">מציבים <M s={`${v} = ${sample(it)}`.replace(/ /g, ' ')} /> ומחשבים כל חזקה:</p>
            {s2 === 'open' ? (
              <div className="pgb-ask" data-kp-scope="">
                <div className="pgb-vals">{order.map(valRow)}</div>
                <div className="pgb-go">
                  <button type="button" className="btn bp pgb-check" data-kp-ok="" onClick={verify}>{TEXT.check}</button>
                  {tries >= 3 && <button type="button" className="btn pgb-show" onClick={show}>{TEXT.show}</button>}
                </div>
                {msg && msg.kind !== 'pick' && (
                  <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err pgb-fb' : 'feedback-warn pgb-warn'}>
                    <Glued text={msg.text} />
                  </div>
                )}
              </div>
            ) : (
              <div className={`pgb-solved${s2 === 'shown' ? ' is-shown' : ''}`}>
                <div className="pgb-vals">
                  {order.map((e, i) => {
                    const val = valueAt(it, e);
                    return <div className="pgb-vrow" dir="ltr" key={i}><M s={`${pw(v, e)} = ${val.frac ? `{1|${val.n}}` : val.n}`.replace(/ /g, ' ')} /></div>;
                  })}
                </div>
                <p className="pgb-line"><Glued text={compareLine(it, v)} /></p>
              </div>
            )}
          </div>
        )}
      </div>

      {over && perfect && (
        <div className="banner pgb-banner" ref={end}>
          <p className="pgb-lesson">{TEXT.win} <Glued text={lesson(v)} /></p>
          <button type="button" className="btn bp pgb-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {over && !perfect && (
        <div className="card pgb-end" ref={end}>
          <p className="pgb-lesson"><Glued text={lesson(v)} /></p>
          <div className="center"><button type="button" className="btn bp pgb-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {!over && (
        <div className="center pgb-skip"><button type="button" className="btn pgb-other" onClick={fresh}>{TEXT.other}</button></div>
      )}
    </div>
  );
}
