'use client';
/* One chapter of the "חדש" module (board #84): explanation + practice, drawn from the
   chapter's data (./core.js describes the shapes). All chapters share this screen: in the
   module pages (./Module.jsx) and inside other topics (./Mount.jsx). */
import React, { useRef, useState } from 'react';
import { boxesOf, emptyValue, isEmpty, checkAll, deck, choiceGroups } from './core';
import { M, Rich } from './rich';
import { Fig } from './figs';
import WordWork from './WordWork';
import QuadWork from './QuadWork';
import DragWork from './DragWork';
import ExpandWork from './ExpandWork';
import DistributeArrows from '@/components/DistributeArrows';

/* ── Explanation ──────────────────────────────────────────────────────────── */
export function LessonItem({ it }) {
  if (typeof it === 'string') return <p className="nw-p"><Rich text={it} /></p>;
  if (it.f != null) {
    if (it.arrows) return <div className="nw-formula nw-formula--da"><DistributeArrows expr={it.f} /></div>;
    return <div className="nw-formula"><M s={it.f} /></div>;
  }
  if (it.list) return <ul className="nw-list">{it.list.map((s, i) => <li key={i}><Rich text={s} /></li>)}</ul>;
  if (it.note != null) return <p className="nw-note"><Rich text={it.note} /></p>;
  if (it.fig) return <Fig fig={it.fig} />;
  if (it.ex != null) {
    return (
      <div className="nw-ex">
        <span className="nw-ex-t">דוגמה</span>
        <p className="nw-ex-q"><Rich text={it.ex} /></p>
        {it.fig2 && <Fig fig={it.fig2} />}
        {it.arrows && <div className="nw-ex-da"><DistributeArrows expr={it.arrows} /></div>}
        <ol className="nw-steps">{it.sol.map((s, i) => <li key={i}><span><Rich text={s} /></span></li>)}</ol>
      </div>
    );
  }
  return null;
}
function Lesson({ ch, onStart, cards = ch.lesson, cta = 'הבנתי, לתרגול' }) {
  const parts = ch.parts || [];
  return (
    <>
      {cards.map((card, i) => {
        const pi = card.part != null ? parts.findIndex((p) => p.id === card.part) : -1;
        return (
          <div className="card nw-lesson" key={i}>
            <div className="card-t">{card.t}</div>
            {card.items.map((it, k) => <LessonItem it={it} key={k} />)}
            {/* a card of one practice part ends with a way into that part (board #105) */}
            {pi >= 0 && <div className="nw-topart-row"><button className="nw-topart" onClick={() => onStart(pi)}>לתרגול: {parts[pi].name}<span aria-hidden="true">←</span></button></div>}
          </div>
        );
      })}
      <div className="center nw-go"><button className="btn bp nw-start" onClick={() => onStart()}>{cta}</button></div>
    </>
  );
}

/* ── Practice ─────────────────────────────────────────────────────────────── */
/* row parts → runs: [maths and boxes…] | { t: Hebrew text } */
function groupParts(parts) {
  const out = [];
  parts.forEach((p) => {
    if (p && typeof p === 'object' && 't' in p) { out.push(p); return; }
    const last = out[out.length - 1];
    if (Array.isArray(last)) last.push(p); else out.push([p]);
  });
  return out;
}
function Steps({ q }) {
  return (
    <div className="nw-sol">
      <div className="nw-sol-t">דרך הפתרון</div>
      {/* a step may hold several lines ("\n"): each on its own row, e.g. one product per row (Abed 2026-11-28: reading order) */}
      <ol className="nw-steps">{q.steps.map((s, i) => <li key={i}><span>{String(s).split('\n').map((ln, j) => <span key={j} className={j ? 'nw-step-ln' : undefined}><Rich text={ln} /></span>)}</span></li>)}</ol>
    </div>
  );
}

/* the practice parts of a chapter (board #105): one step each, the open one stands out, a part with
   solved exercises gets a ✓. It sits above the question card (not inside it), so the admin snapshot of a
   question leaves it out */
export function Parts({ parts, part, counts, onPick }) {
  return (
    <nav className="nw-parts" aria-label="חלקי התרגול">
      {parts.map((p, i) => (
        <button key={p.id} className={`nw-part${i === part ? ' on' : ''}`} aria-current={i === part ? 'step' : undefined} onClick={() => onPick(i)}>
          <span className={`nw-part-n${counts[i] ? ' done' : ''}`} aria-hidden="true">{counts[i] ? '✓' : i + 1}</span>
          <span className="nw-part-t">{p.name}</span>
        </button>
      ))}
    </nav>
  );
}

/* cardScroll: a new exercise brings its own card into view (a chapter whose explanation sits above the
   practice on the same page, board #139) instead of going to the top of the page */
export function Practice({ ch, part = null, count = 0, onWin = () => {}, onNextPart = null, nextName = '', cardScroll = false }) {
  const next = useRef(null);
  const cardRef = useRef(null);
  if (!next.current) next.current = deck(ch, Math.random, part);
  const [q, setQ] = useState(() => next.current());
  const boxes = boxesOf(q);
  const [vals, setVals] = useState(() => boxes.map(emptyValue));
  const [ok, setOk] = useState(() => boxes.map(() => false));
  const [picked, setPicked] = useState([]);          // multiple choice: the wrong options already tried ("group:option")
  const [gotIt, setGotIt] = useState([]);            // multiple choice: the groups already answered right
  const [won, setWon] = useState(false);
  const [msg, setMsg] = useState(null);              // { kind: 'err' | 'warn', text }
  const [tries, setTries] = useState(0);
  const [shown, setShown] = useState(false);         // the solution was opened (does not count as solved)
  const over = won || shown;

  function fresh() {
    const n = next.current(); const bs = boxesOf(n);
    setQ(n); setVals(bs.map(emptyValue)); setOk(bs.map(() => false)); setPicked([]); setGotIt([]);
    setWon(false); setMsg(null); setTries(0); setShown(false);
    try {
      if (cardScroll && cardRef.current) { if (cardRef.current.getBoundingClientRect().top < 0) cardRef.current.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {}
  }
  function type(i, v, part) {
    setVals((vs) => vs.map((old, k) => (k !== i ? old : part == null ? v : old.map((o, p) => (p === part ? v : o)))));
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function verify() {
    if (over) return;
    if (boxes.every((b, i) => isEmpty(b, vals[i]))) return;      // nothing typed: the page points at the empty box
    const { res, solved } = checkAll(q, vals);
    const format = res.find((r) => r && !r.ok && r.format);
    if (format) { setMsg({ kind: 'warn', text: format.msg }); return; }
    setOk(res.map((r) => !!(r && r.ok)));
    if (solved) { setWon(true); setMsg(null); onWin(); return; }
    if (res.some((r) => r && !r.ok)) {
      setTries((n) => n + 1);
      setMsg({ kind: 'err', text: q.hint || (res.some((r) => r && r.ok) ? 'חלק מהתשובות נכונות. בדקו שוב את התיבות שלא נצבעו בירוק.' : 'לא מדויק. בדקו את החישוב ונסו שוב.') });
    } else setMsg(null);                                          // right so far, some boxes still empty
  }
  const groups = choiceGroups(q);
  function choose(g, i) {
    if (over || gotIt.includes(g)) return;
    if (i === groups[g].correct) {
      const got = [...gotIt, g];
      setGotIt(got); setMsg(null);
      if (got.length === groups.length) { setWon(true); onWin(); }
      return;
    }
    setPicked((p) => (p.includes(`${g}:${i}`) ? p : [...p, `${g}:${i}`]));
    setTries((n) => n + 1);
    setMsg({ kind: 'err', text: groups[g].hint || q.hint || 'לא נכון. חשבו שוב ובחרו תשובה אחרת.' });
  }

  let bi = -1;
  const onKey = (e) => { if (e.key === 'Enter') { e.preventDefault(); verify(); } };
  return (
    <>
      <div className="card nw-card" key={q.key} ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">{q.tag}</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask"><Rich text={q.text} /></p>
        {q.fig && <Fig fig={q.fig} />}
        {/* word problems (board #93): the student's own equation / helper table, then the final answer */}
        {q.work && <WordWork work={q.work} locked={over} key={q.key} />}
        {q.work && q.rows && <div className="nw-final-t">התשובה הסופית</div>}
        {/* a quadratic inequality, step by step: mark the range on the graph, then write it (board #118) */}
        {q.quad && <QuadWork quad={q.quad} locked={over} key={q.key}
          onWin={() => { setWon(true); setMsg(null); onWin(); }} onMiss={() => setTries((n) => n + 1)} />}
        {/* drag the parabola to its place (board #139) */}
        {q.drag && <DragWork drag={q.drag} locked={over} reveal={shown} key={q.key}
          onWin={() => { setWon(true); setMsg(null); onWin(); }} onMiss={() => setTries((n) => n + 1)} />}
        {/* open the brackets in two written steps: all the terms, then like terms collected (board #175) */}
        {q.expand && <ExpandWork xp={q.expand} hint={q.hint} locked={over} key={q.key}
          onWin={() => { setWon(true); setMsg(null); onWin(); }} onMiss={() => setTries((n) => n + 1)} />}

        {q.rows && (
          <div className={`nw-rows${q.tableHead ? ' nw-rows--table' : ''}`}>
            {/* tableHead: the rows are drawn as a two-column table to fill in (board #94) */}
            {q.tableHead && q.tableHead.map((h, hi) => <span className="nw-th" key={'h' + hi}><Rich text={h} /></span>)}
            {q.rows.map((row, ri) => (
              <div className={`nw-row${row.one ? ' nw-row--one' : ''}`} key={ri}>
                {row.label && <span className="nw-lbl"><Rich text={row.label} /></span>}
                {/* Hebrew reading order for the line; every run of maths + boxes inside it stays left-to-right,
                    so "x = [ ] ס״מ" reads like in a Hebrew textbook (the unit after the number) */}
                <span className="nw-line">
                  {groupParts(row.parts).map((g, gi) => {
                    if (g.t != null) return <span className="nw-unit" key={gi}><Rich text={g.t} /></span>;
                    return (
                      <span className="nw-grp" dir="ltr" key={gi}>
                        {g.map((p, pi) => {
                          if (typeof p === 'string') return <M s={p} key={pi} />;
                          const i = ++bi; const done = ok[i] || won; const lock = done || shown;
                          if ('frac' in p) {
                            return (
                              <span className={`nw-frin${done ? ' done' : ''}`} key={pi}>
                                {[0, 1].map((k) => (
                                  <input key={k} type="text" inputMode="numeric" className={`nw-in nw-in--fr${done ? ' ok' : ''}`} value={vals[i][k]} readOnly={lock}
                                    onChange={(e) => type(i, e.target.value, k)} onKeyDown={onKey} maxLength={6} aria-label={k === 0 ? 'מונה' : 'מכנה'}
                                    autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
                                ))}
                              </span>
                            );
                          }
                          return (
                            <input key={pi} type="text" inputMode="numeric" className={`nw-in${done ? ' ok' : ''}`} value={vals[i]} readOnly={lock}
                              onChange={(e) => type(i, e.target.value)} onKeyDown={onKey} maxLength={9} aria-label="תשובה"
                              style={p.w ? { width: `${p.w + 2}ch` } : undefined}
                              autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
                          );
                        })}
                      </span>
                    );
                  })}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* one group of options, or several, each under its own question line (board #102) */}
        {groups.map((grp, g) => {
          const done = gotIt.includes(g);
          const row = (
            <div className="choice-row nw-choices" key={'c' + g}>
              {grp.options.map((o, i) => {
                const wrong = picked.includes(`${g}:${i}`);
                return (
                  <button key={i} className={`choice-btn nw-choice${done && i === grp.correct ? ' correct' : ''}${wrong ? ' wrong' : ''}`}
                    disabled={over || done || wrong} onClick={() => choose(g, i)}><Rich text={o} /></button>
                );
              })}
            </div>
          );
          if (groups.length === 1) return row;
          return (
            <div className={`nw-pick${done ? ' done' : ''}`} key={g}>
              <p className="nw-pick-q"><Rich text={grp.ask} /></p>
              {row}
            </div>
          );
        })}

        {msg && !over && <div className={msg.kind === 'err' ? 'fb err' : 'feedback-warn nw-warn'}><Rich text={msg.text} /></div>}

        {!over && (
          <div className="action-row nw-actions">
            {q.rows && <button className="btn bp" onClick={verify}>בדיקה</button>}
            {tries >= 3 && <button className="btn nw-show" onClick={() => { setShown(true); setMsg(null); }}>הצגת הפתרון</button>}
          </div>
        )}

        {shown && <Steps q={q} />}
      </div>

      {won && (
        <div className="banner nw-banner">
          כל הכבוד! תשובה נכונה
          <Steps q={q} />
          <button className="btn bp" onClick={fresh}>תרגיל חדש</button>
          {/* after a few right answers in one part, the next part is offered (board #105) */}
          {onNextPart && count >= 3 && <button className="btn nw-nextpart" onClick={onNextPart}>לחלק הבא: {nextName}</button>}
        </div>
      )}
      {shown && <div className="center nw-go"><button className="btn bp nw-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button className="btn nw-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}

function StaffNote({ ch }) {
  return (
    <div className="nw-place">
      <span className="nw-place-t">הערה לצוות · כיתה {ch.grade}</span>
      <span className="nw-place-b"><b>המלצה למיקום:</b> {ch.place}</span>
    </div>
  );
}

/* A chapter split into sub-chapters (board #132, Sulaiman: "instead of 'explanation and examples' + 'practice',
   an introduction and then each measure with explanation + example + practice"). On top, a numbered track of the
   sub-chapters (they are .sub-tab buttons with their stored name, so ?ch=…&sub=<name> opens one and the answer
   tracker records "chapter › sub-chapter"). A sub-chapter with practice has its own two tabs; an introduction
   only explains and leads into the first measure. */
function SubsChapter({ ch, staff, More = null }) {
  const subs = ch.subs, parts = ch.parts || [];
  const subKey = `mp-new-sub-${ch.id}`, seenKey = (x) => `mp-new-seen-${ch.id}-${x.id}`;
  const read = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const partOf = (x) => (x && x.part != null ? parts.findIndex((p) => p.id === x.part) : -1);
  // a sub-chapter whose practice the student already opened comes back on its practice, like a chapter
  const tabOf = (i) => (partOf(subs[i]) >= 0 && read(seenKey(subs[i])) ? 'practice' : 'learn');
  const [sub, setSub] = useState(() => {
    const raw = read(subKey), v = Number(raw);
    if (raw != null && Number.isInteger(v) && v >= 0 && v < subs.length + (More ? 1 : 0)) return v;   // subs.length = "תרגול נוסף"
    // before board #132 the chapter remembered its open practice part: a returning student starts at that measure
    const old = Number(read(`mp-new-part-${ch.id}`));
    if (read(`mp-new-seen-${ch.id}`) && Number.isInteger(old) && parts[old]) {
      const i = subs.findIndex((x) => x.part === parts[old].id);
      if (i >= 0) return i;
    }
    return 0;
  });
  const [tab, setTab] = useState(() => tabOf(sub));
  const [counts, setCounts] = useState(() => parts.map(() => 0));   // exercises solved in each part, this visit
  const top = () => { try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) {} };
  function open(i, t = tabOf(i)) {
    setSub(i); write(subKey, String(i));
    setTab(t); if (t === 'practice') write(seenKey(subs[i]), '1');
    top();
  }
  const isMore = !!More && sub === subs.length;
  const x = subs[isMore ? 0 : sub], pi = isMore ? -1 : partOf(x), next = sub < subs.length - 1 ? sub + 1 : -1;
  const solved = (s) => partOf(s) >= 0 && counts[partOf(s)] > 0;
  const win = () => setCounts((c) => c.map((n, i) => (i === pi ? n + 1 : n)));
  return (
    <div className="content nw">
      {staff && <StaffNote ch={ch} />}
      <nav className="nw-parts nw-subs" aria-label="תת-פרקים">
        {subs.map((s, i) => (
          <button key={s.id} className={`nw-part sub-tab${i === sub ? ' on active' : ''}`} data-mp-key={s.name}
            aria-current={i === sub ? 'step' : undefined} onClick={() => open(i)}>
            <span className={`nw-part-n${solved(s) ? ' done' : ''}`} aria-hidden="true">{solved(s) ? '✓' : i + 1}</span>
            <span className="nw-part-t">{s.name}</span>
          </button>
        ))}
        {More && (
          <button key="more" className={`nw-part sub-tab nw-more-tab${isMore ? ' on active' : ''}`} data-mp-key={MORE_NAME}
            aria-current={isMore ? 'step' : undefined} onClick={() => open(subs.length, 'learn')}>
            <span className="nw-part-n nw-more-n" aria-hidden="true">+</span>
            <span className="nw-part-t">{MORE_NAME}</span>
          </button>
        )}
      </nav>
      {pi >= 0 && (
        <div className="sub-tabs nw-mode">
          <button className={`sub-tab ${tab === 'learn' ? 'active' : ''}`} onClick={() => open(sub, 'learn')}>הסבר ודוגמאות</button>
          <button className={`sub-tab ${tab === 'practice' ? 'active' : ''}`} onClick={() => open(sub, 'practice')}>תרגול</button>
        </div>
      )}
      {isMore ? <div className="nw-more" key="more"><More /></div>
        : pi < 0 || tab === 'learn'
        ? <Lesson ch={ch} cards={x.lesson} key={x.id}
            onStart={() => (pi >= 0 ? open(sub, 'practice') : next >= 0 ? open(next) : top())}
            cta={pi >= 0 ? 'הבנתי, לתרגול' : next >= 0 ? `מתחילים: ${subs[next].name}` : 'הבנתי'} />
        : <Practice ch={ch} part={pi} count={counts[pi]} onWin={win} key={x.id}
            onNextPart={next >= 0 ? () => open(next) : null} nextName={next >= 0 ? subs[next].name : ''} />}
    </div>
  );
}

/* staff: the "חדש" module shows the team where the chapter is recommended to live; a chapter
   that already lives in its topic (board #84, 2026-11-21) does not */
/* more (optional, qtypes 2026-12-17): a component that draws the chapter's "תרגול נוסף" tab (src/components/MoreTab.jsx).
   A chapter with sub-chapters gets it as one more step at the end of its track; a tabs chapter as one more tab.
   Both are .sub-tab buttons named "תרגול נוסף", so ?ch=…&sub=תרגול נוסף&type=<id> opens a type. No `more` = as before. */
export const MORE_NAME = 'תרגול נוסף';
export default function Chapter({ ch, staff = false, extra = [], more = null }) {
  if (ch.subs) return <SubsChapter ch={ch} staff={staff} More={more} />;
  const More = more;
  return <TabsChapter ch={ch} staff={staff} extra={More ? [...extra, { id: 'more', name: MORE_NAME, render: () => <More /> }] : extra} />;
}

/* extra (board #176): more tabs after "תרגול", drawn by the host topic itself: [{ id, name, render: () => <…/> }]
   (equations-advanced ch. 1: "מקרים מיוחדים", the short-multiplication formulas). They are .sub-tab buttons too, so
   the answer tracker records "chapter › <tab name>" and ?ch=…&sub=<tab name> opens one. */
function TabsChapter({ ch, staff = false, extra = [] }) {
  const seenKey = `mp-new-seen-${ch.id}`, partKey = `mp-new-part-${ch.id}`;
  const parts = ch.parts || null;
  const [tab, setTab] = useState(() => { try { return localStorage.getItem(seenKey) ? 'practice' : 'learn'; } catch (e) { return 'learn'; } });
  // the open practice part (board #105): remembered on this device, like the open tab
  const [part, setPart] = useState(() => {
    if (!parts) return null;
    try { const v = Number(localStorage.getItem(partKey)); return Number.isInteger(v) && v >= 0 && v < parts.length ? v : 0; } catch (e) { return 0; }
  });
  const [counts, setCounts] = useState(() => (parts || [null]).map(() => 0));   // exercises solved in each part, this visit
  function pick(i) {
    setPart(i);
    try { localStorage.setItem(partKey, String(i)); } catch (e) {}
    try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) {}
  }
  const k = part == null ? 0 : part;
  const win = () => setCounts((c) => c.map((n, i) => (i === k ? n + 1 : n)));
  function go(t, p) {
    if (parts && p != null) pick(p);
    setTab(t);
    if (t === 'practice') { try { localStorage.setItem(seenKey, '1'); } catch (e) {} }
    try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) {}
  }
  return (
    <div className="content nw">
      {staff && <StaffNote ch={ch} />}
      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'learn' ? 'active' : ''}`} onClick={() => go('learn')}>הסבר ודוגמאות</button>
        <button className={`sub-tab ${tab === 'practice' ? 'active' : ''}`} onClick={() => go('practice')}>תרגול</button>
        {extra.map((x) => <button key={x.id} className={`sub-tab ${tab === x.id ? 'active' : ''}`} onClick={() => go(x.id)}>{x.name}</button>)}
      </div>
      {extra.some((x) => x.id === tab) ? <div className="nw-extra" key={tab}>{extra.find((x) => x.id === tab).render()}</div>
        : tab === 'learn' ? <Lesson ch={ch} onStart={(p) => go('practice', p)} /> : (
        <>
          {parts && <Parts parts={parts} part={part} counts={counts} onPick={pick} />}
          <Practice ch={ch} part={part} count={counts[k]} onWin={win} key={part == null ? 'all' : part}
            onNextPart={parts && part < parts.length - 1 ? () => pick(part + 1) : null} nextName={parts && part < parts.length - 1 ? parts[part + 1].name : ''} />
        </>
      )}
    </div>
  );
}
