'use client';
/* "שורש של חזקה: מה נכון?" (qtypes pr-5-2-a): a chip of tab "תרגול נוסף" in chapter "5. הכל יחד" (no sub-units)
   (src/components/MoreTab.jsx via ./more.jsx Ch5More; link ?ch=5. הכל יחד&sub=תרגול נוסף&type=pr-5-2-a).
   LostCoef.jsx's flow. Step 1 ("בחרו את התשובה הנכונה"): √(16x³⁶) (the shared <Root> through M) and four answers
   (2×2 choice-btn). A wrong tap: red + a NEW "fb err" hint (key per try) that does not name the mistake; after the
   3rd wrong tap the right answer is outlined (never "correct": not counted). Step 2 ("מה הטעות בכל תשובה שגויה?"):
   each wrong answer gets a row of THIS card's three mistake names; a right name → "correct" + why line; a wrong
   name → "wrong" + its own message; after 2 wrong names the last is outlined. Each step-card's fixed .step-label
   names its stats rows. All found first time → step 2 "done" + banner in the same render; otherwise an end card.
   No text box (no keypad). Double taps: answered buttons are disabled; "תרגיל חדש" / "תרגיל אחר" ignore taps
   for 400ms after they appear (window capture listener). Held Enter = one answer.
   Logic: ./root-power.js. Styles: src/styles/qt-pr-5-2-a.css (classes prp-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-5-2-a.css';
import { M } from '../new/rich';
import { makeDeck, NAMES, question, questionAria, solvedLine, pickHint, whyLine, nameErr, lesson, countLine, TEXT } from './root-power';

const AGAIN_MS = 400;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

function Glued({ text }) {
  const seg = String(text).split(/(\[\[.*?\]\])/);
  const out = [];
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s.startsWith('[[')) { out.push(s); continue; }
    const before = /(?:^|\s)((?:ו-|ב-|ל-|מ-|\()?)$/.exec(out.length ? out[out.length - 1] : '');
    const pre = before ? before[1] : '';
    if (pre) out[out.length - 1] = out[out.length - 1].slice(0, -pre.length);
    const after = /^[,.:;?)]+/.exec(seg[i + 1] || '');
    const post = after ? after[0] : '';
    if (post) seg[i + 1] = seg[i + 1].slice(post.length);
    out.push(<span className="prp-glue" key={i}>{pre}<M s={s.slice(2, -2)} />{post}</span>);
  }
  return out.map((x, k) => (typeof x === 'string' ? <React.Fragment key={`t${k}`}>{x}</React.Fragment> : x));
}

function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - 70);
  if (over > 0) window.scrollBy({ top: over, behavior: fine() ? 'smooth' : 'instant' });
}

export default function RootPower() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [card, setCard] = useState(() => deck.current());
  const [wrong, setWrong] = useState([]);            // step 1: answer places tapped wrong
  const [s1, setS1] = useState('open');              // 'open' | 'done' | 'shown'
  const [names, setNames] = useState({});            // step 2: kind → { bad: [mistake ids], state: 'open'|'done'|'shown' }
  const [count, setCount] = useState(0);
  const wrap = useRef(null);
  const top = useRef(null);
  const opts = useRef(null);
  const hint = useRef(null);
  const step2 = useRef(null);
  const rowRefs = useRef({});
  const end = useRef(null);
  const next = useRef(null);
  const endAt = useRef(-1e9);
  const freshAt = useRef(-1e9);

  const { it, v } = card;
  const MISTAKES = card.names.map((id) => ({ id, label: NAMES[id] }));
  const wrongs = card.opts.filter((o) => o.kind !== 'right');
  const answer = card.opts.findIndex((o) => o.kind === 'right');
  const nameOf = (k) => names[k] || { bad: [], state: 'open' };
  const over = s1 !== 'open' && wrongs.every((o) => nameOf(o.kind).state !== 'open');
  const perfect = over && s1 === 'done' && wrongs.every((o) => nameOf(o.kind).state === 'done');

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.prp-next, .prp-other');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      const block = t.classList.contains('prp-next') ? n - endAt.current < AGAIN_MS : n - freshAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  // step 1 closed: step 2 comes into view (the exercise kept under the top bar)
  useEffect(() => {
    if (s1 === 'open') return undefined;
    const t = setTimeout(() => bringUp(step2.current && step2.current.querySelector('.prp-name'), top.current), 60);
    return () => clearTimeout(t);
  }, [s1]);
  useEffect(() => {
    if (!wrong.length || s1 !== 'open') return undefined;
    const t = setTimeout(() => bringUp(hint.current, opts.current), 60);
    return () => clearTimeout(t);
  }, [wrong.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!over) return undefined;
    endAt.current = now();
    const t = setTimeout(() => {
      bringUp(end.current, step2.current);
      if (fine() && next.current) { try { next.current.focus({ preventScroll: true }); } catch (e) {} }
    }, 60);
    return () => clearTimeout(t);
  }, [over]);

  function pick(i) {
    if (s1 !== 'open' || wrong.includes(i)) return;
    if (card.opts[i].kind === 'right') { setS1('done'); return; }
    const w = [...wrong, i];
    setWrong(w);
    if (w.length >= 3) setS1('shown');
  }
  function name(kind, id) {
    const cur = nameOf(kind);
    if (cur.state !== 'open' || cur.bad.includes(id)) return;
    let nx;
    if (id === kind) nx = { ...cur, state: 'done' };
    else {
      const bad = [...cur.bad, id];
      nx = { bad, state: bad.length >= 2 ? 'shown' : 'open' };
    }
    const all = { ...names, [kind]: nx };
    setNames(all);
    const done = wrongs.every((o) => (all[o.kind] || {}).state === 'done');
    if (done && s1 === 'done') setCount((c) => c + 1);
    if (nx.state === 'open') setTimeout(() => bringUp(rowRefs.current[kind]), 60);
  }
  function onKey(e) { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }

  function fresh() {
    if (over && now() - endAt.current < AGAIN_MS) return;
    setCard(deck.current());
    setWrong([]); setS1('open'); setNames({});
    freshAt.current = now();
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68), behavior: 'instant' });
        if (fine() && top.current) top.current.focus({ preventScroll: true });
      } catch (e) {}
    }, 80);
  }

  const optCls = (i) => {
    if (wrong.includes(i)) return ' wrong';
    if (i === answer && s1 === 'done') return ' correct';
    if (i === answer && s1 === 'shown') return ' prp-reveal';
    return s1 === 'open' ? '' : ' prp-off';
  };
  const nameCls = (kind, id) => {
    const st = nameOf(kind);
    if (st.bad.includes(id)) return ' wrong';
    if (id === kind && st.state === 'done') return ' correct';
    if (id === kind && st.state === 'shown') return ' prp-reveal';
    return st.state === 'open' ? '' : ' prp-off';
  };

  return (
    <div className="prp" ref={wrap} onKeyDown={onKey}>
      <div className="card prp-card" ref={top} tabIndex={-1} key={card.key}>
        <div className="prp-top">
          <span className="card-t prp-tag">{TEXT.title}</span>
          {count > 0 && <span className="prp-count">{countLine(count)}</span>}
        </div>
        <p className="prp-intro">{TEXT.intro}</p>
        <div className={`step-card prp-step${s1 === 'done' ? ' done' : ''}${s1 === 'shown' ? ' prp-shown' : ''}`}>
          <div className="step-label prp-label">{TEXT.pick}</div>
          <div className="eq-box prp-eq" role="img" aria-label={questionAria(it, v)}><M s={question(it, v)} className="prp-x" /></div>
          <div className="prp-opts" ref={opts} role="group" aria-label={TEXT.pick}>
            {card.opts.map((o, i) => (
              <button key={i} type="button" className={`choice-btn prp-opt${optCls(i)}`} disabled={s1 !== 'open' || wrong.includes(i)}
                aria-label={o.aria} onClick={() => pick(i)}><M s={o.s} /></button>
            ))}
          </div>
          {s1 === 'open' && wrong.length > 0 && <div key={`h${wrong.length}`} ref={hint} className="fb err prp-fb"><Glued text={pickHint(it, v)} /></div>}
          {s1 !== 'open' && <p className="prp-line"><Glued text={solvedLine(it, v)} /></p>}
        </div>

        {s1 !== 'open' && (
          <div className={`step-card prp-step2${perfect ? ' done' : ''}`} ref={step2}>
            <div className="step-label prp-label">{TEXT.name}</div>
            {wrongs.map((o) => {
              const st = nameOf(o.kind);
              const last = st.bad.length ? st.bad[st.bad.length - 1] : null;
              return (
                <div key={o.kind} className={`prp-name is-${st.state}`} ref={(el) => { rowRefs.current[o.kind] = el; }}>
                  <div className="prp-ans"><M s={o.s} /></div>
                  <div className="prp-chips" role="group" aria-label={`מה הטעות ב-${o.aria}`}>
                    {MISTAKES.map((mk) => (
                      <button key={mk.id} type="button" className={`choice-btn prp-chip${nameCls(o.kind, mk.id)}`}
                        disabled={st.state !== 'open' || st.bad.includes(mk.id)} onClick={() => name(o.kind, mk.id)}>{mk.label}</button>
                    ))}
                  </div>
                  {st.state === 'open' && last && <div key={`n${st.bad.length}`} className="fb err prp-fb"><Glued text={nameErr(it, v, o.kind, last)} /></div>}
                  {st.state !== 'open' && <p className="prp-why"><Glued text={whyLine(it, v, o.kind)} /></p>}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {over && perfect && (
        <div className="banner prp-banner" ref={end}>
          <p className="prp-lesson">{TEXT.win} <Glued text={lesson(it, v)} /></p>
          <button type="button" className="btn bp prp-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {over && !perfect && (
        <div className="card prp-end" ref={end}>
          <p className="prp-lesson"><Glued text={lesson(it, v)} /></p>
          <div className="center"><button type="button" className="btn bp prp-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {!over && (
        <div className="center prp-skip">
          <button type="button" className="btn prp-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
