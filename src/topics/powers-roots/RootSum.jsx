'use client';
/* "שורש של סכום" (qtypes pr-4-3-a): a chip of tab "תרגול נוסף" in chapter "4. שורשים", group
   "ג. פעולות עם שורשים" (src/components/MoreTab.jsx via ./more.jsx Ch4More;
   link ?ch=4. שורשים&sub=תרגול נוסף&type=pr-4-3-a).
   Two equalities, one after the other (the second appears when the first closes): the root of a product
   (true) and the root of a sum / difference (false), every root the shared <Root> (bar over the whole inside).
   Each is its own step-card, its fixed .step-label ("שורש של מכפלה" / "שורש של סכום" / "שורש של הפרש") names
   its stats rows. Under EACH side its own number box (site keypad: data-kp-scope per card / data-kp-mode /
   data-kp-ok), "בדיקה": right → a "fb ok" line with both values (an ok row; the boxes become numbers);
   wrong → a NEW "fb err" (key per try); 3 wrong → "הצגת התשובה" (not counted). Then "נכון" / "לא נכון"
   (choice-btn): right → correct (+ the card "done" when both parts were found); wrong → wrong + a NEW fb err,
   the right one outlined (psm-reveal). Both cards perfect → the banner comes in the same render as the
   last card's "done" (one "win"); otherwise an end card (not counted).
   Double taps: "בדיקה" twice with the same values after a wrong try = ONE try; "הצגת התשובה" / "תרגיל חדש" /
   "תרגיל אחר" ignore taps for 400ms after they appear (window capture listeners). Held Enter = one check.
   Logic: ./root-sum.js. Styles: src/styles/qt-pr-4-3-a.css (classes psm-*). */
import React, { useEffect, useId, useRef, useState } from 'react';
import '@/styles/qt-pr-4-3-a.css';
import { M } from '../new/rich';
import { makeDeck, LABEL, checkSides, sidesLine, judgeLine, judgeWrong, lesson, countLine, TEXT } from './root-sum';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false, maxLength: 4, 'data-kp-mode': 'num' };
const AGAIN_MS = 400;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => typeof document !== 'undefined' && document.documentElement.classList.contains('kp-open');
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const focusQuiet = (el, select) => { if (!el || !el.isConnected) return; try { el.focus({ preventScroll: true }); if (select) el.select(); } catch (e) {} };
const nb = (s) => String(s).replace(/ /g, '\u00a0');

function topLimit() {
  try {
    if (kpOpen() && window.matchMedia('(max-height: 700px)').matches) return 8;
    const tb = document.querySelector('.mp-topbar');
    return (tb ? Math.max(0, tb.getBoundingClientRect().bottom) : 0) + 12;
  } catch (e) { return 70; }
}
/* keypad open: the lowest of `els` that fits sits above the keypad, `keep` (the exercise row) stays in view */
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
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - 70);
  if (over > 0) window.scrollBy({ top: over, behavior: fine() ? 'smooth' : 'instant' });
}

/* Hebrew with [[math]]: a math piece stays on one line with the prefix before it ("ש-", "ל-", "מ-"…) and the
   punctuation after it */
function Glued({ text }) {
  const seg = String(text).split(/(\[\[.*?\]\])/);
  const out = [];
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s.startsWith('[[')) { out.push(s); continue; }
    const before = /(?:^|\s)((?:וב-|ב-|כ-|מ-|ש-|ו-|ל-)?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;?)]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    out.push(<span className="psm-glue" key={i}>{pre}<M s={s.slice(2, -2)} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

/* one equality: type both sides, then judge it */
function Row({ r, onClose, cardRef }) {
  const [l, setL] = useState('');
  const [v, setV] = useState('');
  const [bad, setBad] = useState(false);
  const [msg, setMsg] = useState(null);
  const [tries, setTries] = useState(0);
  const [calc, setCalc] = useState('open'); // 'open' | 'done' | 'shown'
  const [pick, setPick] = useState(null);   // true = "נכון", false = "לא נכון"
  const sid = useId();
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const live = useRef({ l: '', v: '' });
  const box = useRef(null);
  const rowRef = useRef(null);
  const lRef = useRef(null);
  const vRef = useRef(null);
  const goRef = useRef(null);
  const msgRef = useRef(null);
  const judgeRef = useRef(null);
  live.current = { l, v };

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.psm-check, .psm-show');
      if (!t || !box.current || !box.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('psm-check')) {
        const g = again.current;
        block = !!g && n - g.at < AGAIN_MS && g.l === live.current.l && g.v === live.current.v;
      } else block = n - showAt.current < AGAIN_MS;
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
  useEffect(() => {
    if (calc === 'open') return undefined;
    const t = setTimeout(() => bringUp(judgeRef.current, rowRef.current), 260);
    return () => clearTimeout(t);
  }, [calc]);

  function say(kind, text) { seq.current += 1; setMsg({ kind, text, seq: seq.current }); }
  function verify() {
    if (calc !== 'open') return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.l === l && g.v === v) return;
    const res = checkSides(r, l, v);
    if (res.empty) { if (msg) setMsg(null); return; }
    if (res.note) {
      say('warn', res.note);
      if (fine()) focusQuiet(!String(l).trim() ? lRef.current : vRef.current, true);
      return;
    }
    if (res.ok) { setMsg(null); setBad(false); setCalc('done'); return; }
    again.current = { at: now(), l, v };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    setBad(true);
    say('err', res.msg);
    if (fine()) focusQuiet(lRef.current, true);
  }
  function edit(which, x) {
    (which === 'l' ? setL : setV)(x);
    setBad(false);
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function enter(which, e) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (e.repeat) return;
    if (which === 'l' && !String(v).trim()) { focusQuiet(vRef.current); return; }
    verify();
  }
  function show() {
    if (calc !== 'open' || now() - showAt.current < AGAIN_MS) return;
    setMsg(null); setBad(false); setCalc('shown');
  }
  function judge(said) {
    if (calc === 'open' || pick !== null) return;
    setPick(said);
    onClose(calc === 'done' && said === r.truth);
  }

  const perfect = calc === 'done' && pick === r.truth;
  const cls = (said) => {
    if (pick === null) return '';
    if (said === pick) return said === r.truth ? ' correct' : ' wrong';
    return said === r.truth ? ' psm-reveal' : ' psm-off';
  };
  const [lhs, rhs] = [r.lhs, r.rhs];

  return (
    <div className={`step-card psm-step${perfect ? ' done' : ''}${calc === 'shown' ? ' psm-was-shown' : ''}`} ref={(el) => { box.current = el; if (cardRef) cardRef(el); }}
      data-kp-scope={calc === 'open' ? '' : undefined}>
      <div className="step-label psm-label">{LABEL[r.kind]}</div>
      <div className={`psm-grid${calc === 'open' ? '' : ' is-closed'}`} dir="ltr" ref={rowRef}>
        <span className="psm-side"><M s={nb(lhs)} /></span>
        <span className="psm-eq" aria-hidden="true">=</span>
        <span className="psm-side"><M s={nb(rhs)} /></span>
        {calc === 'open' ? (
          <>
            <label className="psm-cell">
              <span className="psm-cap" dir="rtl">{TEXT.leftCap}</span>
              <input {...BOX} ref={lRef} value={l} className={`psm-in${bad ? ' bad' : ''}`} onChange={(e) => edit('l', e.target.value)}
                onKeyDown={(e) => enter('l', e)} aria-describedby={`${sid}-q`} />
            </label>
            <span />
            <label className="psm-cell">
              <span className="psm-cap" dir="rtl">{TEXT.rightCap}</span>
              <input {...BOX} ref={vRef} value={v} className={`psm-in${bad ? ' bad' : ''}`} onChange={(e) => edit('v', e.target.value)}
                onKeyDown={(e) => enter('v', e)} aria-describedby={`${sid}-q`} />
            </label>
          </>
        ) : (
          <>
            <span className="psm-val"><M s={String(r.left)} /></span>
            <span className={`psm-rel${pick === null ? '' : ' is-on'}`} aria-hidden="true">{pick === null ? '' : r.truth ? '=' : '≠'}</span>
            <span className="psm-val"><M s={String(r.right)} /></span>
          </>
        )}
      </div>
      <span className="psm-sr" id={`${sid}-q`}>{`${lhs} = ${rhs}`}</span>
      {calc === 'open' && (
        <div className="psm-ask">
          <div className={`psm-go${tries >= 3 ? ' has-show' : ''}`} ref={goRef}>
            <button type="button" className="btn bp psm-check" data-kp-ok="" onClick={verify}>{TEXT.check}</button>
            {tries >= 3 && <button type="button" className="btn psm-show" onClick={show}>{TEXT.show}</button>}
          </div>
          {msg && (
            <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err psm-fb' : 'feedback-warn psm-warn'}>
              <Glued text={msg.text} />
            </div>
          )}
        </div>
      )}
      {calc === 'done' && <div className="fb ok psm-ok"><Glued text={sidesLine(r)} /></div>}
      {calc !== 'open' && (
        <div className="psm-judge" ref={judgeRef}>
          <p className="psm-ask-j">{TEXT.judge}</p>
          <div className="psm-opts" role="group" aria-label={TEXT.judge}>
            <button type="button" className={`choice-btn psm-opt${cls(true)}`} disabled={pick !== null} onClick={() => judge(true)}>{TEXT.yes}</button>
            <button type="button" className={`choice-btn psm-opt${cls(false)}`} disabled={pick !== null} onClick={() => judge(false)}>{TEXT.no}</button>
          </div>
          {pick !== null && pick !== r.truth && <div key="w" className="fb err psm-fb"><Glued text={judgeWrong(r)} /></div>}
          {pick !== null && <p className={`psm-after${pick === r.truth ? ' is-ok' : ''}`}><Glued text={judgeLine(r)} /></p>}
        </div>
      )}
    </div>
  );
}

let ideaShown = false;

export default function RootSum() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [card, setCard] = useState(() => deck.current());
  const [res, setRes] = useState([]);   // per closed row: was it perfect?
  const [count, setCount] = useState(0);
  const wrap = useRef(null);
  const top = useRef(null);
  const second = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  const endAt = useRef(-1e9);
  const freshAt = useRef(-1e9);

  useEffect(() => { ideaShown = true; }, []);
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.psm-next, .psm-other');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      const block = t.classList.contains('psm-next') ? n - endAt.current < AGAIN_MS : n - freshAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  const over = res.length === 2;
  const perfect = over && res.every(Boolean);
  useEffect(() => {
    if (res.length !== 1) return undefined;
    const t = setTimeout(() => {
      bringUp(second.current, top.current);
      if (fine() && second.current) focusQuiet(second.current.querySelector('input'));
    }, 320);
    return () => clearTimeout(t);
  }, [res.length]);
  useEffect(() => {
    if (!over) return undefined;
    endAt.current = now();
    const t = setTimeout(() => {
      bringUp(end.current, second.current);
      if (fine()) focusQuiet(next.current);
    }, 60);
    return () => clearTimeout(t);
  }, [over]);

  const resNow = useRef([]);
  resNow.current = res;
  function closed(ok) {
    const y = [...resNow.current, ok];
    resNow.current = y;
    setRes(y);
    if (y.length === 2 && y.every(Boolean)) setCount((n) => n + 1);
  }
  function fresh() {
    if (over && now() - endAt.current < AGAIN_MS) return;
    setCard(deck.current());
    setRes([]); resNow.current = [];
    freshAt.current = now();
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine() && top.current) focusQuiet(top.current.querySelector('input'));
      } catch (e) {}
    }, 80);
  }

  return (
    <div className="psm" ref={wrap} onKeyDown={(e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }}>
      <div className="card psm-card" ref={top} key={card.key}>
        <div className="psm-top">
          <span className="card-t psm-tag">{TEXT.title}</span>
          {count > 0 && <span className="psm-count">{countLine(count)}</span>}
        </div>
        <p className="psm-intro">{TEXT.intro}</p>
        <Row key="r0" r={card.rows[0]} onClose={closed} />
        {res.length >= 1 && <Row key="r1" r={card.rows[1]} onClose={closed} cardRef={(el) => { second.current = el; }} />}
      </div>

      {over && perfect && (
        <div className="banner psm-banner" ref={end}>
          <p className="psm-lesson">{TEXT.win} <Glued text={lesson(card)} /></p>
          <button type="button" className="btn bp psm-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {over && !perfect && (
        <div className="card psm-end" ref={end}>
          <p className="psm-lesson"><Glued text={lesson(card)} /></p>
          <div className="center"><button type="button" className="btn bp psm-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {!over && (
        <div className="center psm-skip">
          <button type="button" className="btn psm-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
