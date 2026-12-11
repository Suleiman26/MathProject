'use client';
/* "איזו תשובה נכונה?" (qtypes pr-2-1-a): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות"
   (src/components/MoreTab.jsx via ./more.jsx Ch2More;
   link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-1-a).
   One multiplication of powers with the same base and four answers: the right one and the three classic
   mistakes. A tap is the answer. A wrong tap is marked red and closed, its own message shows inside the
   step; after the third wrong tap the right answer is shown (outlined, not counted as solved).
   Logic: ./which-right.js. Styles: src/styles/qt-pr-2-1-a.css (classes pmc-*). Feedback uses the site's
   shared classes (.choice-btn.correct/.wrong, .fb.err, .step-card.done, .banner) so mp-runtime plays the
   sounds and counts the answers; the step's fixed .step-label names the step in the stats. */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-2-1-a.css';
import { M } from '../new/rich';
import { makeDeck, question, questionAria, solvedLine, lesson, trapText, countLine, TEXT } from './which-right';

/* Hebrew with [[math]]: a math piece stays on one line with the "ב-" / "ל-" / "(" before it and the
   punctuation after it, so no line starts with a comma or ends with a lone "ב-" (RTL wrapping). */
function Glued({ text }) {
  const seg = String(text).split(/(\[\[.*?\]\])/);
  const out = [];
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s.startsWith('[[')) { out.push(s); continue; }
    const before = /(?:^|\s)((?:ב-|ל-|\()?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;)]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    out.push(<span className="pmc-glue" key={i}>{pre}<M s={s.slice(2, -2)} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

/* the solved line: one piece per "=", so it wraps only before an "=" (and stays left to right) */
function Solved({ text, lineRef }) {
  const parts = text.slice(2, -2).split(' = ');
  return (
    <p className="pmc-line" dir="ltr" ref={lineRef}>
      {parts.map((p, i) => <M key={i} s={i ? `= ${p}` : p} />)}
    </p>
  );
}

const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };

/* bring el fully on screen (above the site keypad if it is open), but keep `keep` at least 70px from the
   top (under the top bar). Instant on touch: an animated scroll makes iPhone Safari send taps to old places. */
function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  const r = document.documentElement;
  const kp = r.classList.contains('kp-open') ? (parseFloat(getComputedStyle(r).getPropertyValue('--kp-h')) || 0) : 0;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - kp - 12);
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - 70);
  if (over > 0) window.scrollBy({ top: over, behavior: fine() ? 'smooth' : 'instant' });
}

export default function WhichRight() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [card, setCard] = useState(() => deck.current());
  const [wrong, setWrong] = useState([]);       // the shown places tapped wrong, in order
  const [state, setState] = useState('open');   // 'open' | 'done' (solved) | 'shown' (3 wrong: answer shown)
  const [count, setCount] = useState(0);
  const top = useRef(null);
  const opts = useRef(null);
  const msgRef = useRef(null);
  const line = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  const btns = useRef([]);

  const { it } = card;
  const last = wrong.length ? wrong[wrong.length - 1] : null;
  const msg = state !== 'done' && last !== null ? trapText(it, card.opts[last].kind) : null;

  // each wrong tap: its message on screen (the four answers stay in view); after the third, as much of the
  // solved line and the end card as fits while the shown answer stays under the top bar
  useEffect(() => {
    if (last === null) return undefined;
    const shownAt = card.opts.findIndex((o) => o.kind === 'right');
    const t = setTimeout(() => (state === 'shown'
      ? bringUp(end.current, btns.current[shownAt])
      : bringUp(msgRef.current, opts.current)), 60);
    return () => clearTimeout(t);
  }, [wrong.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // solved: the closing banner on screen, the solved line kept in view; on a computer the cursor waits on "תרגיל חדש"
  useEffect(() => {
    if (state !== 'done') return undefined;
    const t = setTimeout(() => {
      bringUp(end.current, line.current);
      if (fine() && next.current) { try { next.current.focus({ preventScroll: true }); } catch (e) {} }
    }, 60);
    return () => clearTimeout(t);
  }, [state]);

  function pick(i, e) {
    if (state !== 'open' || wrong.includes(i)) return;
    const o = card.opts[i];
    if (o.kind === 'right') {
      setState('done');
      setCount((n) => n + 1);
      return;
    }
    const w = [...wrong, i];
    setWrong(w);
    if (w.length >= 3) {
      setState('shown');
      if (fine() && e && e.detail === 0) setTimeout(() => { try { end.current && end.current.querySelector('button').focus({ preventScroll: true }); } catch (x) {} }, 60);
      return;
    }
    // a keyboard tap: the closed button loses focus, so it moves to the next open answer
    if (e && e.detail === 0) {
      const k = [1, 2, 3].map((d) => (i + d) % 4).find((j) => !w.includes(j));
      setTimeout(() => { try { btns.current[k] && btns.current[k].focus(); } catch (x) {} }, 0);
    }
  }

  function fresh() {
    setCard(deck.current());
    setWrong([]);
    setState('open');
    // the new exercise just under the top bar (never the page top); on a computer the card holds the focus
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine() && top.current) top.current.focus({ preventScroll: true });
      } catch (e) {}
    }, 80);
  }

  const answer = card.opts.findIndex((o) => o.kind === 'right');
  const cls = (i) => {
    if (wrong.includes(i)) return ' wrong';
    if (i === answer && state === 'done') return ' correct';
    if (i === answer && state === 'shown') return ' pmc-reveal';
    return state === 'open' ? '' : ' pmc-off';
  };

  return (
    <div className="pmc">
      <div className="card pmc-card" ref={top} tabIndex={-1}>
        <div className="pmc-top">
          <span className="card-t pmc-tag">{TEXT.title}</span>
          {count > 0 && <span className="pmc-count">{countLine(count)}</span>}
        </div>
        <p className="pmc-intro">{TEXT.intro}</p>
        <div className={`step-card pmc-step${state === 'done' ? ' done' : ''}${state === 'shown' ? ' pmc-shown' : ''}`} key={card.key}>
          <div className="step-label pmc-label">{TEXT.label}</div>
          <div className="eq-box pmc-eq" role="img" aria-label={questionAria(it)}>
            <M s={question(it)} className="pmc-x" />
          </div>
          <div className="pmc-opts" ref={opts} role="group" aria-label={TEXT.label}>
            {card.opts.map((o, i) => (
              <button
                key={i} type="button" ref={(b) => { btns.current[i] = b; }}
                className={`choice-btn pmc-opt${cls(i)}`}
                disabled={state !== 'open' || wrong.includes(i)}
                aria-label={o.aria}
                onClick={(e) => pick(i, e)}
              ><M s={o.s} /></button>
            ))}
          </div>
          {msg && <div key={`m${wrong.length}`} ref={msgRef} className="fb err pmc-fb"><Glued text={msg} /></div>}
          {state !== 'open' && <Solved text={solvedLine(it)} lineRef={line} />}
        </div>
      </div>

      {state === 'done' && (
        <div className="banner pmc-banner" ref={end}>
          <p className="pmc-lesson"><Glued text={lesson(it)} /></p>
          <button type="button" className="btn bp" ref={next} onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {state === 'shown' && (
        <div className="card pmc-end" ref={end}>
          <p className="pmc-lesson"><Glued text={lesson(it)} /></p>
          <div className="center"><button type="button" className="btn bp" onClick={fresh}>תרגיל חדש</button></div>
        </div>
      )}
      {state === 'open' && (
        <div className="center pmc-skip">
          <button type="button" className="btn pmc-other" onClick={fresh}>תרגיל אחר</button>
        </div>
      )}
    </div>
  );
}
