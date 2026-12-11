'use client';
// Fixes board #126 (Sulaiman, 2026-12-04): the practice of chapter "4. חפיפה".
// Only "identify the theorem" questions, in two steps: are the triangles congruent? if yes, by which
// theorem? 60 questions (congruence-bank.js), mixed; a solved question is followed by a new one.
import React, { useEffect, useRef, useState } from 'react';
import { THEOREMS, nextCongQuestion, pairVerts, whyNot } from './congruence-bank';

const SIDE_V = { s01: [0, 1], s12: [1, 2], s02: [0, 2] };
const ANG_V = { a0: 0, a1: 1, a2: 2 };
const W = 400, H = 240;

function arc(v, p1, p2, r) {
  let a1 = Math.atan2(p1.y - v.y, p1.x - v.x), a2 = Math.atan2(p2.y - v.y, p2.x - v.x);
  let d = (a2 - a1 + 2 * Math.PI) % (2 * Math.PI);
  if (d > Math.PI) { const t = a1; a1 = a2; a2 = t; d = 2 * Math.PI - d; }
  return `M${v.x + r * Math.cos(a1)},${v.y + r * Math.sin(a1)}A${r},${r} 0 0 1 ${v.x + r * Math.cos(a1 + d)},${v.y + r * Math.sin(a1 + d)}`;
}

// board #133: a soft highlighter under the pair the explanation talks about
function hlPath(P, el) {
  if (el[0] === 's') { const [i, j] = SIDE_V[el]; return `M${P[i].x},${P[i].y}L${P[j].x},${P[j].y}`; }
  const i = ANG_V[el], v = P[i], p1 = P[(i + 1) % 3], p2 = P[(i + 2) % 3];
  return arc(v, p1, p2, 26).replace(/^M/, `M${v.x},${v.y}L`) + 'Z';
}

// [[...]] inside the Hebrew = math, drawn left-to-right
function Rich({ t }) {
  return String(t).split(/\[\[(.*?)\]\]/g).map((x, i) => i % 2 ? <bdi key={i} dir="ltr" className="tcg-m">{x}</bdi> : x);
}

function OneTri({ P, letters, marks }) {
  const c = { x: (P[0].x + P[1].x + P[2].x) / 3, y: (P[0].y + P[1].y + P[2].y) / 3 };
  const len = (i, j) => Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y);
  const la = len(1, 2), lb = len(0, 2), lc = len(0, 1), per = la + lb + lc;
  const inc = { x: (la * P[0].x + lb * P[1].x + lc * P[2].x) / per, y: (la * P[0].y + lb * P[1].y + lc * P[2].y) / per };
  const items = [];
  marks.forEach(({ el, mode, mark, v }, k) => {
    if (el[0] === 's') {
      const [i, j] = SIDE_V[el], a = P[i], b = P[j];
      const L = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / L, uy = (b.y - a.y) / L;
      let nx = -uy, ny = ux;
      const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      if (nx * (c.x - m.x) + ny * (c.y - m.y) > 0) { nx = -nx; ny = -ny; }
      if (mode === 'num') {
        const t = String(v), w = t.length * 8.4, h = 14;
        const off = 6 + Math.abs(nx) * w / 2 + Math.abs(ny) * h / 2;
        items.push(<text key={k} className="tcg-num" x={m.x + nx * off} y={m.y + ny * off} textAnchor="middle" dominantBaseline="central">{t}</text>);
      } else {
        for (let q = 0; q < mark; q++) {
          const o = (q - (mark - 1) / 2) * 5;
          const cx = m.x + ux * o, cy = m.y + uy * o;
          items.push(<line key={k + '-' + q} className="tcg-tick" x1={cx + nx * 6} y1={cy + ny * 6} x2={cx - nx * 6} y2={cy - ny * 6} />);
        }
      }
    } else {
      const i = ANG_V[el], v0 = P[i], p1 = P[(i + 1) % 3], p2 = P[(i + 2) % 3];
      const n = mode === 'num' ? 1 : mark;
      // angles audit (2026-12-11): a given angle of 90° gets the right-angle square, not an arc
      if (mode === 'num' && v === 90) {
        const u = (p) => { const dx = p.x - v0.x, dy = p.y - v0.y, mm = Math.hypot(dx, dy); return { x: dx / mm * 11, y: dy / mm * 11 }; };
        const e1 = u(p1), e2 = u(p2);
        items.push(<path key={k + '-sq'} className="tcg-arc" d={`M${v0.x + e1.x},${v0.y + e1.y}L${v0.x + e1.x + e2.x},${v0.y + e1.y + e2.y}L${v0.x + e2.x},${v0.y + e2.y}`} />);
      } else for (let q = 0; q < n; q++) items.push(<path key={k + '-' + q} className="tcg-arc" d={arc(v0, p1, p2, 13 + q * 4.5)} />);
      if (mode === 'num') {
        const t = v + '°', w = t.length * 7.6, h = 13;
        const u = (p) => { const dx = p.x - v0.x, dy = p.y - v0.y, mm = Math.hypot(dx, dy); return { x: dx / mm, y: dy / mm }; };
        const u1 = u(p1), u2 = u(p2);
        let bx = u1.x + u2.x, by = u1.y + u2.y; const bm = Math.hypot(bx, by); bx /= bm; by /= bm;
        const half = Math.acos(Math.max(-1, Math.min(1, u1.x * u2.x + u1.y * u2.y))) / 2;
        const ext = (nx, ny) => Math.abs(nx) * w / 2 + Math.abs(ny) * h / 2;
        const need = Math.max(ext(-u1.y, u1.x), ext(-u2.y, u2.x)) + 2;
        const reach = Math.hypot(inc.x - v0.x, inc.y - v0.y);
        const d = Math.min(Math.max(13 + ext(bx, by) + 3, need / Math.max(Math.sin(half), 0.1)), reach * 1.05);
        items.push(<text key={k + 't'} className="tcg-ang" x={v0.x + bx * d} y={v0.y + by * d} textAnchor="middle" dominantBaseline="central">{t}</text>);
      }
    }
  });
  return <g>
    {marks.filter((m) => m.hot).map((m, k) => <path key={'hl' + k} className={m.el[0] === 's' ? 'tcg-hl-s' : 'tcg-hl-a'} d={hlPath(P, m.el)} />)}
    <polygon className="tcg-tri" points={P.map((p) => `${p.x},${p.y}`).join(' ')} />
    {items}
    {P.map((p, i) => {
      const dx = p.x - c.x, dy = p.y - c.y, m = Math.hypot(dx, dy) || 1;
      return <text key={'L' + i} className="tcg-let" x={p.x + dx / m * 14} y={p.y + dy / m * 14} textAnchor="middle" dominantBaseline="central">{letters[i]}</text>;
    })}
  </g>;
}

export function CongPairSVG({ q, hot = [] }) {
  const [P1, P2] = pairVerts(q, W, H);
  const m1 = q.given.map((p, i) => ({ el: p.el1, mode: p.mode, mark: p.mark, v: p.v1, hot: hot.includes(i) }));
  const m2 = q.given.map((p, i) => ({ el: p.el2, mode: p.mode, mark: p.mark, v: p.v2, hot: hot.includes(i) }));
  return <svg className="tcg-svg" viewBox={`0 0 ${W} ${H}`} role="img"
    aria-label={`משולש ${q.L1} ומשולש ${q.L2}`}>
    <OneTri P={P1} letters={q.L1} marks={m1} />
    <OneTri P={P2} letters={q.L2} marks={m2} />
  </svg>;
}

export default function CongruencePractice() {
  const [q, setQ] = useState(() => nextCongQuestion());
  const [step, setStep] = useState(1); // 1 = congruent?, 2 = which theorem?, 3 = solved
  const [yn, setYn] = useState(null);
  const [th, setTh] = useState(null);
  const [fb, setFb] = useState(null);
  const [solved, setSolved] = useState(0);
  const [wrongYes, setWrongYes] = useState(false); // board #133: "congruent" picked for a pair that is not
  const why = q.congruent ? null : whyNot(q);
  const showWhy = !!why && (wrongYes || step === 3);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const next = () => {
    clearTimeout(timer.current);
    setQ(nextCongQuestion()); setStep(1); setYn(null); setTh(null); setFb(null); setWrongYes(false);
  };
  const finish = (delay) => {
    setStep(3); setFb(null); setSolved((n) => n + 1);
    timer.current = setTimeout(next, delay);
  };
  const check = () => {
    if (step === 1) {
      if (yn == null) return;
      if (yn !== q.congruent) {
        if (yn && !q.congruent) { setWrongYes(true); setFb(null); setYn(null); return; }
        setFb('err'); return;
      }
      if (q.congruent) { setFb('ok'); timer.current = setTimeout(() => { setStep(2); setFb(null); }, 500); }
      else finish(4500);
    } else if (step === 2) {
      if (th == null) return;
      if (th !== q.theorem) { setFb('err'); return; }
      finish(2600);
    }
  };

  return <div className="card tcg">
    <div className="card-t">זיהוי משפט חפיפה</div>
    <div className="graph-wrap"><CongPairSVG q={q} hot={showWhy ? why.hot : []} /></div>
    <p className="hint">סימנים זהים מראים צלעות או זוויות שוות; מספר מראה אורך צלע או גודל זווית.</p>

    <div className={`step-card ${step > 1 ? 'done' : ''}`}>
      <div className="step-label">שלב 1 — האם המשולשים חופפים?</div>
      {step === 1 ? <div className="choice-row">
        {[[true, 'כן, חופפים'], [false, 'לא חופפים']].map(([v, t]) =>
          <button key={t} className={`choice-btn ${yn === v ? 'active' : ''}`} onClick={() => { setYn(v); setFb(null); }}>{t}</button>)}
      </div> : <div className="ans-row tcg-done">✓ {q.congruent ? 'כן, המשולשים חופפים' : 'לא, המשולשים לא חופפים'}</div>}
      {wrongYes && step === 1 && <div className="tcg-whyyes" role="status">
        <div className="tcg-wy-h"><span className="tcg-wy-ico" aria-hidden="true">✗</span>המשולשים האלה לא חופפים</div>
        <p className="tcg-wy-r"><Rich t={why.reason} /></p>
        <div className="tcg-wy-c"><b>מה כנראה בלבל?</b> <Rich t={why.confusion} /></div>
        <p className="tcg-wy-go">עכשיו בחרו ״לא חופפים״ ובדקו.</p>
      </div>}
      {step === 3 && !q.congruent && <p className="tcg-why"><Rich t={why.reason} /></p>}
    </div>

    {q.congruent && step >= 2 && <div className={`step-card ${step > 2 ? 'done' : ''}`}>
      <div className="step-label">שלב 2 — לפי איזה משפט חפיפה?</div>
      {step === 2 ? <div className="choice-row">
        {THEOREMS.map((t) => <button key={t} className={`choice-btn ${th === t ? 'active' : ''}`} onClick={() => { setTh(t); setFb(null); }}>{t}</button>)}
      </div> : <div className="ans-row tcg-done"><span dir="ltr">△{q.L1} ≅ △{q.L2}</span><span>לפי {q.theorem}</span></div>}
    </div>}

    {step < 3 && <div className="center" style={{ marginTop: 8 }}>
      <button className="btn bg" onClick={check} disabled={step === 1 ? yn == null : th == null}>✓ בדוק</button>
    </div>}
    {fb === 'ok' && <div className="fb ok">✓ נכון!</div>}
    {fb === 'err' && <div className="fb err">✗ לא נכון, נסה שוב.</div>}
    {step === 3 && <div className="tcg-next">
      <span>✅ כל הכבוד! שאלה חדשה בעוד רגע…</span>
      <button className="btn bp" onClick={next}>לשאלה הבאה ›</button>
    </div>}
    {solved > 0 && <p className="hint tcg-count">פתרתם {solved} {solved === 1 ? 'שאלה' : 'שאלות'}</p>}
  </div>;
}
