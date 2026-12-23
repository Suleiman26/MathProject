'use client';
/* The shared sorting step (qtypes sort plan 2026-12-21, plan-sort-tool.md + fable-plan-sort.md): cards into 2–4 boxes, or
   cards into an order. A StepRun "own" step (src/topics/statistics/more-run.jsx); the cards and boxes are drawn by the
   geometry kit's Bins (../geo/Bins.jsx), the frame by its step card (../geo/steps.jsx). Logic: ./sort-core.js.
     sortStep({ label, ask, cards: [{ id, box, math | text, say?, note? }], boxes: [{ id, title }], why(card, saidBox), ltr? })
     orderStep({ label, ask, cards: [{ id, rank, math | text, say?, note? }], ends?: [first, last], pair(first, second), layout? })
   math = the maths source without [[ ]] (≤ 18 characters); text = a Hebrew card; say = its spoken name (default: the text);
   note = one short line shown on the card once the step is over. title = text, maths in [[ ]].
   why / pair: a TRUE reason for that card in that box / for two neighbours the wrong way round. With 3–4 boxes why never
   names the right box (./sort-testkit.mjs checks it). ltr: boxes laid out left to right (the quadrants: II I / III IV).
   layout of an order: 'list' (one under the other) or 'row' (left to right, for numbers / letters by size).
   Boxes as answers (batch M1, 2026-12-22; without these nothing changes):
     layout: 'stack'   boxes one under the other, the title on its own line, the cards under it (4 boxes with a title or a card
                       over 9 characters); a card wider than half a phone takes a whole row of the tray
     boxes [{ art }]   a small drawing (about 96 × 44) instead of the title; `title` stays as the name for screen readers
     cards [{ art }]   a small figure (96 × 64, MiniFig of ../geo/MiniFig.jsx) instead of text; `say` is then required: what it shows, in
                       words, without maths (batch B1)
     text cards may hold maths in [[ ]].   hint: a quiet line under the ask (MATCH_NOTE). Rounds: splitBoxes (./sort-core.js)
   Checks: cards left = a yellow note (not counted) · wrong = ONE new `fb err` line (one stats row), ✕ on the first wrong card
   only; from the second wrong check the right ones lock with ✓ · the first move after a check clears marks and message ·
   the same placement again is not a new try · after 3 wrong "הצגת התשובה" (not counted) · right = the step card turns done.
   Styles: src/styles/qt-sort.css (prefix qso-). */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import '@/styles/qt-sort.css';
import Bins from '../geo/Bins';
import { Shell, Go, Fb } from '../geo/steps';
import { Glued, now, AGAIN_MS } from '../../topics/statistics/more-ui';
import { M } from '../../topics/new/rich';
import { emptyPlace, rightPlace, samePlace, placeId, checkBoxes, checkOrder, marksOf, boxMessage, orderMessage, leftNote, drawnLen, SHOW_FROM } from './sort-core';

const LAYOUT = { 2: 'cols', 3: 'rows', 4: 'grid' };
const plain = (s) => String(s).replace(/\[\[|\]\]/g, '').replace(/-/g, '−').replace(/\^2/g, '²');
const chars = (c) => (c.art ? 1 : c.math ? c.math.replace(/\^/g, '').length : typeof c.text === 'string' ? c.text.replace(/\[\[|\]\]/g, '').length : c.text.length);   // text can be drawn lines (ix-3-2-e)
const SHORT = 13;                                 // up to this many characters: two cards in a tray row on a phone
const HALF = 14;                                  // 'stack': the same, measured with the narrower side padding of its cards

function SortStep({ label, ask, hint, cards, boxes, why, pair, ends = [], ltr, layout, onEnd }) {
  const order = !!pair;
  const n = cards.length;
  const stack = layout === 'stack';
  const bins = useMemo(() => (order
    ? cards.map((_, i) => {
      const end = i === 0 ? ends[0] : i === n - 1 ? ends[1] : null;
      return { id: placeId(i), cap: 1, name: `מקום ${i + 1}${end ? `, ${end}` : ''}`, title: <><b className="qso-no">{i + 1}</b>{end && <span className="qso-end">{end}</span>}</> };
    })
    : boxes.map((b) => ({ id: b.id, name: plain(b.title), title: b.art ? <span className="qso-art">{b.art}</span> : <Glued text={b.title} /> }))), []); // eslint-disable-line react-hooks/exhaustive-deps
  const drawn = useMemo(() => cards.map((c) => ({
    id: c.id, label: c.say || plain(c.math || c.text), body: c.art ? <span className="qso-cart">{c.art}</span> : c.math ? (stack && drawnLen(c.math) > HALF ? <span className="qso-wide"><M s={c.math} /></span> : <M s={c.math} />) : <span className={`qso-txt${stack && typeof c.text === 'string' && chars(c) > HALF ? ' qso-wide' : ''}`}>{typeof c.text === 'string' ? <Glued text={c.text} /> : c.text}</span>,
  })), []); // eslint-disable-line react-hooks/exhaustive-deps
  const notes = useMemo(() => Object.fromEntries(cards.filter((c) => c.note).map((c) => [c.id, <Glued key={c.id} text={c.note} />])), []); // eslint-disable-line react-hooks/exhaustive-deps

  const [place, setPlace] = useState(() => emptyPlace(cards));
  const [marks, setMarks] = useState({ per: {}, seam: null });
  const [fixed, setFixed] = useState([]);
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(null);           // { seq, text, warn? }
  const [status, setStatus] = useState('open');
  const [said, setSaid] = useState('');           // the spoken line of the last move
  const wrap = useRef(null);
  const seq = useRef(0);
  const at = useRef({ move: -1e9, show: -1e9, wrong: null, focus: false });
  const live = useRef(null);
  live.current = place;
  const open = status === 'open';

  // dropped before mp-runtime sees them (window, capture phase): "בדיקה" in the same double tap as the last move, "בדיקה"
  // with the placement that was just marked wrong (nothing moved: not a new try), "הצגת התשובה" as it appears
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.gk-check, .gk-show');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const a = at.current, k = now();
      const same = a.wrong && samePlace(cards, a.wrong, live.current);
      if (t.classList.contains('gk-check') ? k - a.move < AGAIN_MS || same : k - a.show < AGAIN_MS) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, [cards]);
  // keyboard: the last card is down → "בדיקה" has the focus
  useEffect(() => {
    if (!at.current.focus) return;
    at.current.focus = false;
    const b = cards.every((c) => place[c.id]) && wrap.current && wrap.current.querySelector('.gk-check');
    if (b) b.focus({ preventScroll: true });
  }, [place, cards]);

  function onPlace(p) {
    if (!open || samePlace(cards, p, place)) return;
    const c = cards.find((x) => p[x.id] !== place[x.id] && p[x.id]);
    const b = c && bins.find((x) => x.id === p[c.id]);
    setSaid(b ? `${drawn.find((x) => x.id === c.id).label}: ${b.name}` : '');
    at.current.move = now();
    at.current.wrong = null;
    at.current.focus = !!wrap.current && wrap.current.contains(document.activeElement);
    setPlace(p); setMarks({ per: {}, seam: null }); setMsg(null);
  }
  function verify() {
    if (!open) return;
    const r = order ? checkOrder(cards, place) : checkBoxes(cards, place);
    if (r.left) { setMsg({ seq: ++seq.current, text: leftNote(r.left), warn: true }); return; }
    if (r.ok) { setMsg(null); setMarks({ per: Object.fromEntries(cards.map((c) => [c.id, 'ok'])), seam: null }); setStatus('done'); onEnd('done'); return; }
    const t = tries + 1;
    at.current.wrong = place;
    if (t === SHOW_FROM) at.current.show = now();
    setTries(t);
    if (order) setMarks({ per: {}, seam: r.badPairs[0] });
    else { const m = marksOf(cards, r, t); setMarks({ per: m.per, seam: null }); setFixed(m.fixed); }
    setMsg({ seq: ++seq.current, text: order ? orderMessage(cards, place, r, pair) : boxMessage(cards, place, r, why) });
  }
  function show() {
    if (!open) return;
    setMsg(null); setFixed([]); setMarks({ per: {}, seam: null }); setPlace(rightPlace(cards)); setStatus('shown'); onEnd('shown');
  }

  const look = layout || (order ? 'list' : LAYOUT[boxes.length]);
  const tray = stack ? '' : Math.max(...cards.map(chars)) > SHORT ? ' is-long' : cards.every((c) => c.math && chars(c) <= 3) ? ' is-tiny' : '';
  return (
    <Shell label={label} ask={ask} status={status} wrap={wrap} cls={`qso${tray}${ltr ? ' is-ltr' : ''}`}>
      {hint && <p className="qso-hint"><Glued text={hint} /></p>}
      <Bins
        cards={drawn} bins={bins} place={place} onPlace={onPlace} per={marks.per} seam={marks.seam} fixed={fixed} notes={open ? undefined : notes}
        locked={!open} layout={look} auto trayNote="כל הכרטיסים הונחו"
      />
      {look === 'row' && ends.length > 0 && <div className="qso-ends"><span>{ends[0]}</span><span>{ends[1]}</span></div>}
      <p className="qso-say" aria-live="polite">{said}</p>
      <Go tries={tries} open={open} onCheck={verify} onShow={show} kpOk={false} />
      {open && msg && (msg.warn ? <div key={msg.seq} className="feedback-warn gk-warn">{msg.text}</div> : <Fb msg={msg} />)}
    </Shell>
  );
}

export const sortStep = (props) => ({ kind: 'own', Comp: SortStep, props });
export const orderStep = (props) => ({ kind: 'own', Comp: SortStep, props });
export default SortStep;
