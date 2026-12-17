'use client';
/* "כפל או חיבור?" (qtypes pr-3-1-b): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "א. כפל פשוט"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-1-b).
   Four equalities (addition, multiplication, two letters); each row has "נכון" / "לא נכון" (choice-btn).
   A tap answers the row: right → "correct" (+ for a false one, what is right to write); wrong → "wrong",
   a NEW "fb err" message in the row and the right button outlined (pmo-reveal, never "correct"); the row closes.
   ONE step-card, its fixed .step-label names every stats row (one row per tap). All four right → the step
   turns "done" and the banner comes in the same render (one "win"); otherwise an end card (not counted).
   No text box, so no site keypad (no data-kp-scope). Double taps: a closed row's buttons are disabled;
   "תרגיל חדש" / "תרגיל אחר" ignore taps for 400ms after they appear (window capture listener: mp-runtime
   listens on the document in the capture phase). Held Enter = one answer.
   Logic: ./mul-or-add.js. Styles: src/styles/qt-pr-3-1-b.css (classes pmo-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-3-1-b.css';
import { M } from '../new/rich';
import { makeDeck, shownMath, fixLine, wrongText, lesson, countLine, TEXT } from './mul-or-add';

const AGAIN_MS = 400;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/* Hebrew with [[math]]: a math piece stays on one line with the "ו-" / "ב-" before it and the punctuation after it */
function Glued({ text }) {
  const seg = String(text).split(/(\[\[.*?\]\])/);
  const out = [];
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s.startsWith('[[')) { out.push(s); continue; }
    const before = /(?:^|\s)((?:ו-|ב-|ל-|מ-)?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;?)]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    out.push(<span className="pmo-glue" key={i}>{pre}<M s={s.slice(2, -2)} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - 70);
  if (over > 0) window.scrollBy({ top: over, behavior: fine() ? 'smooth' : 'instant' });
}

export default function MulOrAdd() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [card, setCard] = useState(() => deck.current());
  const [marks, setMarks] = useState([null, null, null, null]); // per row: null | { said, ok }
  const [count, setCount] = useState(0);
  const wrap = useRef(null);
  const top = useRef(null);
  const rowsRef = useRef([]);
  const end = useRef(null);
  const next = useRef(null);
  const endAt = useRef(-1e9);
  const freshAt = useRef(-1e9);

  const closed = marks.filter(Boolean).length;
  const over = closed === 4;
  const perfect = over && marks.every((m) => m.ok);

  // double taps: the buttons that appear under a finger ignore taps for 400ms
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.pmo-next, .pmo-other');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      const block = t.classList.contains('pmo-next') ? n - endAt.current < AGAIN_MS : n - freshAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  useEffect(() => {
    if (!over) return undefined;
    endAt.current = now();
    const t = setTimeout(() => {
      bringUp(end.current, top.current);
      if (fine() && next.current) { try { next.current.focus({ preventScroll: true }); } catch (e) {} }
    }, 60);
    return () => clearTimeout(t);
  }, [over]);

  function mark(i, said, e) {
    if (marks[i]) return;
    const ok = said === card.rows[i].truth;
    const m = marks.slice();
    m[i] = { said, ok };
    setMarks(m);
    if (m.every((x) => x && x.ok)) setCount((c) => c + 1);
    else if (!ok) setTimeout(() => bringUp(rowsRef.current[i]), 60);
    // a keyboard answer: the focus moves on to the next open row
    if (e && e.detail === 0) {
      const k = [1, 2, 3].map((d) => (i + d) % 4).find((j) => !m[j]);
      if (k !== undefined) setTimeout(() => { const b = rowsRef.current[k] && rowsRef.current[k].querySelector('button'); if (b) b.focus(); }, 0);
    }
  }
  function onKey(e) { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }

  function fresh() {
    if (over && now() - endAt.current < AGAIN_MS) return;
    setCard(deck.current());
    setMarks([null, null, null, null]);
    freshAt.current = now();
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine() && top.current) top.current.focus({ preventScroll: true });
      } catch (e) {}
    }, 80);
  }

  const btnCls = (i, said) => {
    const mk = marks[i];
    if (!mk) return '';
    if (mk.said === said) return mk.ok ? ' correct' : ' wrong';
    if (!mk.ok && said === card.rows[i].truth) return ' pmo-reveal';
    return ' pmo-off';
  };

  return (
    <div className="pmo" ref={wrap} onKeyDown={onKey}>
      <div className="card pmo-card" ref={top} tabIndex={-1}>
        <div className="pmo-top">
          <span className="card-t pmo-tag">{TEXT.title}</span>
          {count > 0 && <span className="pmo-count">{countLine(count)}</span>}
        </div>
        <p className="pmo-intro">{TEXT.intro}</p>
        <div className={`step-card pmo-step${perfect ? ' done' : ''}`} key={card.key}>
          <div className="step-label pmo-label">{TEXT.label}</div>
          <ol className="pmo-rows">
            {card.rows.map((st, i) => {
              const mk = marks[i];
              const fix = mk && mk.ok ? fixLine(st, card.v, card.w) : null;
              return (
                <li key={i} className={`pmo-row${mk ? (mk.ok ? ' is-ok' : ' is-bad') : ''}`} ref={(el) => { rowsRef.current[i] = el; }}>
                  <div className="pmo-eq" role="img" aria-label={shownMath(st)}><M s={shownMath(st)} /></div>
                  <div className="pmo-btns" role="group" aria-label={`שוויון ${i + 1}`}>
                    <button type="button" className={`choice-btn pmo-b${btnCls(i, true)}`} disabled={!!mk} onClick={(e) => mark(i, true, e)}>{TEXT.yes}</button>
                    <button type="button" className={`choice-btn pmo-b${btnCls(i, false)}`} disabled={!!mk} onClick={(e) => mark(i, false, e)}>{TEXT.no}</button>
                  </div>
                  {mk && !mk.ok && <div key="m" className="fb err pmo-fb"><Glued text={wrongText(st, card.v, card.w)} /></div>}
                  {fix && <p className="pmo-fix"><Glued text={fix} /></p>}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {over && perfect && (
        <div className="banner pmo-banner" ref={end}>
          <p className="pmo-lesson">{TEXT.win} <Glued text={lesson(card.v)} /></p>
          <button type="button" className="btn bp pmo-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {over && !perfect && (
        <div className="card pmo-end" ref={end}>
          <p className="pmo-lesson"><Glued text={lesson(card.v)} /></p>
          <div className="center"><button type="button" className="btn bp pmo-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {!over && (
        <div className="center pmo-skip">
          <button type="button" className="btn pmo-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
