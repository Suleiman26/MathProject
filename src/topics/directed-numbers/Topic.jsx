'use client';
/* eslint-disable */
// Topic code by Sulaiman, copied unchanged from public/classic/directed-numbers.html
// (tools/verify-logic.py proves it). Added: these lines + the export at the end.
// Removed: the old ReactDOM.createRoot(...).render(<App/>) line.
import React from 'react';
import ReactDOM from 'react-dom';
// ===== BEGIN ORIGINAL =====

const {useState, useEffect, useRef, useCallback} = React;

/* ═══════ Constants ═══════ */
const SVG_W = 760, SVG_H = 150, PAD = 40, LY = 88;
const NL_MIN = -20, NL_MAX = 20;
const UNIT = (SVG_W - 2 * PAD) / (NL_MAX - NL_MIN);

function v2x(v) { return PAD + (v - NL_MIN) * UNIT; }
function x2v(px) { return Math.max(NL_MIN, Math.min(NL_MAX, Math.round((px - PAD) / UNIT + NL_MIN))); }
function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function fmtS(n) { return n < 0 ? '(' + n + ')' : '(+' + n + ')'; }

/* ═══════ Number Line Base ═══════ */
function NLBase() {
  const els = [];
  for (let i = NL_MIN; i <= NL_MAX; i++) {
    const x = v2x(i), big = i % 5 === 0;
    els.push(<line key={'t'+i} x1={x} y1={LY-(big?10:4)} x2={x} y2={LY+(big?10:4)}
      stroke={i===0?'#1e293b':'#9ca3af'} strokeWidth={i===0?2.5:big?1.5:0.7} />);
    if (big) els.push(<text key={'l'+i} x={x} y={LY+24} textAnchor="middle"
      fontSize={i===0?'14':'11'} fontWeight={i===0?'700':'400'}
      fill={i===0?'#1e293b':'#6b7280'}>{i}</text>);
  }
  return (<>
    <defs>
      <marker id="aL" viewBox="0 0 10 10" refX="0" refY="5" markerWidth="7" markerHeight="7">
        <polygon points="10,1 0,5 10,9" fill="#374151"/></marker>
      <marker id="aR" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7">
        <polygon points="0,1 10,5 0,9" fill="#374151"/></marker>
    </defs>
    <line x1={PAD-12} y1={LY} x2={SVG_W-PAD+12} y2={LY}
      stroke="#374151" strokeWidth="2" markerStart="url(#aL)" markerEnd="url(#aR)" />
    {els}
  </>);
}

/* ═══════ Drag Hook ═══════ */
function useDrag(svgRef, onDrag, enabled) {
  const dragging = useRef(false);
  const cb = useRef(onDrag);
  cb.current = onDrag;

  const onPointerDown = useCallback((e) => {
    if (!enabled) return;
    e.preventDefault();
    if (e.target.setPointerCapture) e.target.setPointerCapture(e.pointerId);
    dragging.current = true;
  }, [enabled]);

  useEffect(() => {
    const onMove = (e) => {
      if (!dragging.current) return;
      const svg = svgRef.current;
      if (!svg) return;
      const r = svg.getBoundingClientRect();
      cb.current(x2v((e.clientX - r.left) / r.width * SVG_W));
    };
    const onUp = () => { dragging.current = false; };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); };
  }, [svgRef]);

  return onPointerDown;
}

/* ═══════ Exercise Generators ═══════ */
function pickSigns() {
  const c = [['p','p'],['n','n'],['p','n'],['n','p']][randInt(0,3)];
  return [c[0]==='p'?1:-1, c[1]==='p'?1:-1];
}

function genAdd() {
  let a, b;
  do { const [sa,sb] = pickSigns(); a = randInt(1,15)*sa; b = randInt(1,15)*sb; }
  while (Math.abs(a+b) > 20);
  return { a, b, ans: a+b };
}

function genSub() {
  let a, b;
  do { const [sa,sb] = pickSigns(); a = randInt(1,15)*sa; b = randInt(1,15)*sb; }
  while (Math.abs(a-b) > 20);
  return { a, b, ans: a-b, eqB: -b };
}

function genMul() {
  let a, b;
  do { const [sa,sb] = pickSigns(); a = randInt(1,10)*sa; b = randInt(1,10)*sb; }
  while (Math.abs(a*b) > 20);
  return { a, b, ans: a*b };
}

function genDiv() {
  let dv, ds, q;
  do { const [sa,sb] = pickSigns(); q = randInt(1,10)*sa; ds = randInt(1,10)*sb; dv = q*ds; }
  while (Math.abs(dv) > 20 || ds === 0);
  return { a: dv, b: ds, ans: q, style: pick(['ruler','packages']) };
}
const G_COLORS = ['#3b82f6','#f97316','#8b5cf6','#ec4899','#14b8a6','#eab308','#ef4444','#06b6d4','#84cc16','#6366f1'];
/* Ruler style: shows the dividend bar and ONE reference bracket of length |b| (the divisor,
   already given) — NOT one bracket per group, since drawing |ans| brackets would let the
   student just count them and read off the answer directly. */
function DivRuler({ex}) {
  const x0 = v2x(0), xE = v2x(ex.a);
  const xLeft = Math.min(x0,xE), w = Math.abs(xE-x0);
  const dir = Math.sign(ex.a) || 1;
  const uEnd = dir*Math.abs(ex.b);
  const ux0 = v2x(0), ux1 = v2x(uEnd);
  const uxLeft = Math.min(ux0,ux1), uw = Math.abs(ux1-ux0);
  return (
    <svg viewBox={`0 0 ${SVG_W} ${SVG_H+10}`} style={{maxWidth:'100%',height:'auto',direction:'ltr'}}>
      <NLBase />
      <rect x={xLeft} y={LY-6} width={w} height={12} rx="3"
        fill="#0d9488" fillOpacity="0.15" stroke="#0d9488" strokeWidth="1.5" />
      <rect x={uxLeft} y={LY-6} width={uw} height={12} rx="2"
        fill="#f97316" fillOpacity="0.3" stroke="#f97316" strokeWidth="2" />
      <text x={uxLeft+uw/2} y={LY+40} textAnchor="middle" fontSize="12" fontWeight="700" fill="#f97316">{Math.abs(ex.b)}</text>
      <text x={v2x(ex.a/2)} y={LY-16} textAnchor="middle" fontSize="12" fill="#0d9488" fontWeight="600">
        {'\u05E1\u05D4"\u05DB '}{Math.abs(ex.a)}
      </text>
    </svg>
  );
}
/* Packages style: |a| dots (the given total) and |b| EMPTY package outlines (the given
   number of packages) — never shows how many items land in each package, since that's
   the answer the student has to find. */
function DivPackages({ex}) {
  const total = Math.abs(ex.a), boxCount = Math.abs(ex.b);
  return (
    <div style={{margin:'12px 0'}}>
      <div style={{display:'flex',flexWrap:'wrap',gap:5,justifyContent:'center',marginBottom:12,maxWidth:380,marginLeft:'auto',marginRight:'auto'}}>
        {Array.from({length:total}).map((_,i) => (
          <span key={i} style={{width:14,height:14,borderRadius:'50%',background:'#0d9488',display:'inline-block'}}/>
        ))}
      </div>
      <p style={{textAlign:'center',fontSize:13,color:'#6b7280',marginBottom:10}}>
        {total} {'\u05E4\u05E8\u05D9\u05D8\u05D9\u05DD \u05DE\u05EA\u05D7\u05DC\u05E7\u05D9\u05DD \u05E9\u05D5\u05D5\u05D4 \u05D1\u05E9\u05D5\u05D5\u05D4 \u05DC\u05BE'}{boxCount}{' \u05D7\u05D1\u05D9\u05DC\u05D5\u05EA:'}
      </p>
      <div style={{display:'flex',flexWrap:'wrap',gap:10,justifyContent:'center'}}>
        {Array.from({length:boxCount}).map((_,i) => {
          const c = G_COLORS[i % G_COLORS.length];
          return (
            <div key={i} style={{border:`2px dashed ${c}`,borderRadius:10,padding:'12px 16px',minWidth:52,textAlign:'center',background:c+'11'}}>
              <div style={{fontSize:11,color:c,fontWeight:700,marginBottom:4}}>{'\u05D7\u05D1\u05D9\u05DC\u05D4'} {i+1}</div>
              <div style={{fontSize:20,color:c,fontWeight:700}}>?</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════ Arrow + Handle SVG helper ═══════ */
function ArrowVis({ startVal, dragVal, color, done, startDrag }) {
  const sX = v2x(startVal), eX = v2x(dragVal);
  const aY = LY - 24;
  const moved = dragVal !== startVal;
  const dir = dragVal > startVal;
  return (<>
    {/* start dot */}
    <circle cx={sX} cy={LY} r="7" fill={color} />
    {/* connector from dot to arrow level */}
    {moved && <line x1={sX} y1={LY} x2={sX} y2={aY} stroke={color} strokeWidth="1.5" strokeDasharray="3,2" />}
    {/* arrow line */}
    {moved && <line x1={sX} y1={aY} x2={eX} y2={aY} stroke={color} strokeWidth="3" />}
    {/* arrowhead */}
    {moved && <polygon fill={color}
      points={dir ? `${eX-7},${aY-5} ${eX+2},${aY} ${eX-7},${aY+5}`
                   : `${eX+7},${aY-5} ${eX-2},${aY} ${eX+7},${aY+5}`} />}
    {/* end connector */}
    {moved && <line x1={eX} y1={aY} x2={eX} y2={LY} stroke={color} strokeWidth="1.5" strokeDasharray="3,2" />}
    {/* end dot */}
    {moved && <circle cx={eX} cy={LY} r="5" fill={color} />}
    {/* value label */}
    {moved && <text x={eX} y={aY-12} textAnchor="middle" fontSize="14" fontWeight="700" fill={color}>{dragVal}</text>}
    {/* drag handle */}
    {!done && <circle cx={eX} cy={aY} r="13" fill={color} fillOpacity="0.15"
      stroke={color} strokeWidth="2.5" style={{cursor:'grab'}} onPointerDown={startDrag} />}
  </>);
}

/* ═══════ Answer Row ═══════ */
function AnsRow({ answer, setAnswer, onCheck, done, fb, setFb }) {
  return (<>
    <div className="ans-row">
      <span style={{ fontSize: 18, fontWeight: 600 }}>=</span>
      <input style={{ width: 70 }} value={answer}
        onChange={e => { setAnswer(e.target.value); setFb(null); }}
        onKeyDown={e => e.key === 'Enter' && onCheck()}
        disabled={done} />
      <button className="btn bg" onClick={onCheck} disabled={done || !answer.trim()}>
        {'\u2713'} {'\u05D1\u05D3\u05D5\u05E7'}</button>
    </div>
    {fb === 'err' && <div className="fb err">{'\u2717'} {'\u05DC\u05D0 \u05E0\u05DB\u05D5\u05DF, \u05E0\u05E1\u05D4 \u05E9\u05D5\u05D1.'}</div>}
  </>);
}

/* ═══════ Chapter 1: Addition ═══════ */
function Ch1() {
  const [ex, setEx] = useState(() => genAdd());
  const [dragVal, setDragVal] = useState(ex.a);
  const [answer, setAnswer] = useState('');
  const [fb, setFb] = useState(null);
  const [done, setDone] = useState(false);
  const svgRef = useRef(null);
  const startDrag = useDrag(svgRef, v => { if (!done) setDragVal(v); }, !done);

  const check = () => {
    const v = parseInt(answer);
    if (isNaN(v)) { setFb('err'); return; }
    if (v === ex.ans) { setFb('ok'); setDone(true); setDragVal(ex.ans); }
    else setFb('err');
  };
  const reset = () => { const e = genAdd(); setEx(e); setDragVal(e.a); setAnswer(''); setFb(null); setDone(false); };
  const color = done ? '#16a34a' : '#0d9488';

  return (
    <div className="content">
      <div className="card">
        <div className="card-t">{'\u05D7\u05D9\u05D1\u05D5\u05E8 \u05DE\u05E1\u05E4\u05E8\u05D9\u05DD \u05DE\u05DB\u05D5\u05D5\u05E0\u05D9\u05DD'}</div>
        <div className="eq-box">{fmtS(ex.a)} + {fmtS(ex.b)} = ?</div>
        <p style={{textAlign:'center',fontSize:14,color:'#6b7280',marginBottom:4}}>
          {'\u05D2\u05E8\u05D5\u05E8 \u05D0\u05EA \u05E8\u05D0\u05E9 \u05D4\u05D7\u05E5 \u05E2\u05DC \u05E6\u05D9\u05E8 \u05D4\u05DE\u05E1\u05E4\u05E8\u05D9\u05DD:'}</p>
        <div className="nl-wrap">
          <svg ref={svgRef} viewBox={`0 0 ${SVG_W} ${SVG_H}`} style={{maxWidth:'100%',height:'auto',direction:'ltr'}}>
            <NLBase />
            <ArrowVis startVal={ex.a} dragVal={dragVal} color={color} done={done} startDrag={startDrag} />
          </svg>
        </div>
        <AnsRow answer={answer} setAnswer={setAnswer} onCheck={check} done={done} fb={fb} setFb={setFb} />
      </div>

      {done && (
        <div className="banner">
          {'\u2705'} {'\u05DB\u05DC \u05D4\u05DB\u05D1\u05D5\u05D3!'} &nbsp;
          <span style={{direction:'ltr',display:'inline-block'}}>{fmtS(ex.a)} + {fmtS(ex.b)} = {ex.ans}</span>
          <div style={{marginTop:12}}>
            <button className="btn bg" style={{fontSize:17}} onClick={reset}>
              {'\u05EA\u05E8\u05D2\u05D9\u05DC \u05D7\u05D3\u05E9 \u21BA'}</button>
          </div>
        </div>
      )}
      {!done && <div className="center" style={{marginTop:8}}>
        <button className="btn bp" onClick={reset}>{'\u05EA\u05E8\u05D2\u05D9\u05DC \u05D7\u05D3\u05E9 \u21BA'}</button>
      </div>}
    </div>
  );
}

/* ═══════ Chapter 2: Subtraction ═══════ */
function Ch2() {
  const [ex, setEx] = useState(() => genSub());
  const [phase, setPhase] = useState(0); // 0=convert, 1=solve, 2=done
  const [c1, setC1] = useState('');
  const [c2, setC2] = useState('');
  const [cfb, setCfb] = useState(null);
  const [dragVal, setDragVal] = useState(0);
  const [answer, setAnswer] = useState('');
  const [fb, setFb] = useState(null);
  const svgRef = useRef(null);
  const startDrag = useDrag(svgRef, v => { if (phase === 1) setDragVal(v); }, phase === 1);

  const checkConv = () => {
    const v1 = parseInt(c1), v2 = parseInt(c2);
    if (isNaN(v1) || isNaN(v2)) { setCfb('err'); return; }
    if (v1 === ex.a && v2 === ex.eqB) { setCfb('ok'); setPhase(1); setDragVal(ex.a); }
    else setCfb('err');
  };
  const checkAns = () => {
    const v = parseInt(answer);
    if (isNaN(v)) { setFb('err'); return; }
    if (v === ex.ans) { setFb('ok'); setPhase(2); setDragVal(ex.ans); }
    else setFb('err');
  };
  const reset = () => { const e = genSub(); setEx(e); setPhase(0); setC1(''); setC2(''); setCfb(null); setDragVal(0); setAnswer(''); setFb(null); };
  const color = phase === 2 ? '#16a34a' : '#0d9488';

  return (
    <div className="content">
      <div className="info">
        <b>{'\u05D7\u05D9\u05E1\u05D5\u05E8 \u05DE\u05E1\u05E4\u05E8 \u05E9\u05D5\u05D5\u05D4 \u05DC\u05D7\u05D9\u05D1\u05D5\u05E8 \u05D4\u05E0\u05D2\u05D3\u05D9 \u05E9\u05DC\u05D5:'}</b><br/>
        <span style={{direction:'ltr',display:'inline-block',fontFamily:'Courier New',fontSize:18}}>a &minus; b = a + (&minus;b)</span>
      </div>

      <div className="card">
        <div className="card-t">{'\u05E9\u05DC\u05D1 \u05D0\u05F3 \u2014 \u05D4\u05DE\u05E8\u05D4 \u05DC\u05D7\u05D9\u05D1\u05D5\u05E8'}</div>
        <div className="eq-box">{fmtS(ex.a)} &minus; {fmtS(ex.b)} = ?</div>
        {phase === 0 ? (<>
          <p style={{textAlign:'center',fontSize:14,marginBottom:10}}>{'\u05D4\u05DE\u05E8 \u05DC\u05D1\u05D9\u05D8\u05D5\u05D9 \u05D7\u05D9\u05D1\u05D5\u05E8 \u05E9\u05E7\u05D5\u05DC:'}</p>
          <div className="eq-box" style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8,fontSize:22}}>
            <input style={{width:60}} value={c1} onChange={e=>{setC1(e.target.value);setCfb(null);}}
              onKeyDown={e=>e.key==='Enter'&&checkConv()} placeholder="?" />
            <span>+</span>
            <input style={{width:60}} value={c2} onChange={e=>{setC2(e.target.value);setCfb(null);}}
              onKeyDown={e=>e.key==='Enter'&&checkConv()} placeholder="?" />
          </div>
          <div className="center" style={{marginTop:10}}>
            <button className="btn bg" onClick={checkConv}>{'\u2713'} {'\u05D1\u05D3\u05D5\u05E7'}</button>
          </div>
          {cfb==='err' && <div className="fb err">{'\u2717'} {'\u05DC\u05D0 \u05E0\u05DB\u05D5\u05DF. \u05D6\u05DB\u05D5\u05E8: a \u2212 b = a + (\u2212b)'}</div>}
        </>) : (
          <div className="fb ok" style={{direction:'ltr'}}>
            {'\u2713'} {fmtS(ex.a)} + {fmtS(ex.eqB)}
          </div>
        )}
      </div>

      {phase >= 1 && (
        <div className="card">
          <div className="card-t">{'\u05E9\u05DC\u05D1 \u05D1\u05F3 \u2014 \u05E4\u05EA\u05E8\u05D5\u05DF \u05E2\u05DC \u05E6\u05D9\u05E8 \u05D4\u05DE\u05E1\u05E4\u05E8\u05D9\u05DD'}</div>
          <div className="eq-box" style={{fontSize:22}}>{fmtS(ex.a)} + {fmtS(ex.eqB)} = ?</div>
          <div className="nl-wrap">
            <svg ref={svgRef} viewBox={`0 0 ${SVG_W} ${SVG_H}`} style={{maxWidth:'100%',height:'auto',direction:'ltr'}}>
              <NLBase />
              <ArrowVis startVal={ex.a} dragVal={dragVal} color={color} done={phase===2} startDrag={startDrag} />
            </svg>
          </div>
          <AnsRow answer={answer} setAnswer={setAnswer} onCheck={checkAns} done={phase===2} fb={fb} setFb={setFb} />
        </div>
      )}

      {phase === 2 && (
        <div className="banner">
          {'\u2705'} {'\u05DB\u05DC \u05D4\u05DB\u05D1\u05D5\u05D3!'} &nbsp;
          <span style={{direction:'ltr',display:'inline-block'}}>{fmtS(ex.a)} &minus; {fmtS(ex.b)} = {ex.ans}</span>
          <div style={{marginTop:12}}>
            <button className="btn bg" style={{fontSize:17}} onClick={reset}>
              {'\u05EA\u05E8\u05D2\u05D9\u05DC \u05D7\u05D3\u05E9 \u21BA'}</button>
          </div>
        </div>
      )}
      {phase < 2 && <div className="center" style={{marginTop:8}}>
        <button className="btn bp" onClick={reset}>{'\u05EA\u05E8\u05D2\u05D9\u05DC \u05D7\u05D3\u05E9 \u21BA'}</button>
      </div>}
    </div>
  );
}

/* ═══════ Chapter 3: Multiplication ═══════ */
function Ch3() {
  const [ex, setEx] = useState(() => genMul());
  const [visJumps, setVisJumps] = useState(0);
  const [answer, setAnswer] = useState('');
  const [fb, setFb] = useState(null);
  const [done, setDone] = useState(false);

  const dir = Math.sign(ex.a * ex.b);
  const jSize = Math.abs(ex.a);
  const jCount = Math.abs(ex.b);
  const jumps = [];
  for (let i = 0; i < jCount; i++) jumps.push({ from: i*jSize*dir, to: (i+1)*jSize*dir });

  useEffect(() => {
    if (visJumps < jCount) {
      const t = setTimeout(() => setVisJumps(v => v + 1), 550);
      return () => clearTimeout(t);
    }
  }, [visJumps, jCount]);

  const check = () => {
    const v = parseInt(answer);
    if (isNaN(v)) { setFb('err'); return; }
    if (v === ex.ans) { setFb('ok'); setDone(true); } else setFb('err');
  };
  const reset = () => { const e = genMul(); setEx(e); setVisJumps(0); setAnswer(''); setFb(null); setDone(false); };

  const signA = ex.a >= 0 ? '+' : '\u2212';
  const signB = ex.b >= 0 ? '+' : '\u2212';
  const signR = ex.ans >= 0 ? '+' : '\u2212';
  const ruleIdx = (ex.a >= 0 ? 0 : 2) + (ex.b >= 0 ? 0 : 1);

  const arcColor = done ? '#16a34a' : '#0d9488';

  return (
    <div className="content">
      <div className="card">
        <div className="card-t">{'\u05DB\u05E4\u05DC \u05DE\u05E1\u05E4\u05E8\u05D9\u05DD \u05DE\u05DB\u05D5\u05D5\u05E0\u05D9\u05DD'}</div>
        <p style={{textAlign:'center',fontSize:14,color:'#0d9488',fontWeight:600,marginBottom:6}}>
          {'\u05D7\u05D5\u05E7\u05D9 \u05D4\u05E1\u05D9\u05DE\u05E0\u05D9\u05DD:'}</p>
        <div className="rules-grid">
          {[['(+)\u00B7(+) = (+)',0],['(+)\u00B7(\u2212) = (\u2212)',1],
            ['(\u2212)\u00B7(+) = (\u2212)',2],[`(\u2212)\u00B7(\u2212) = (+)`,3]].map(([txt,idx]) => (
            <div key={idx} className={`rule-item ${ruleIdx===idx?'on':''}`}>{txt}</div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="eq-box">
          {ex.a < 0 ? '('+ex.a+')' : ex.a} {'\u00B7'} {ex.b < 0 ? '('+ex.b+')' : ex.b} = ?
        </div>
        <p style={{textAlign:'center',fontSize:13,color:'#6b7280',marginBottom:4}}>
          {Math.abs(ex.b)} {'\u05E7\u05E4\u05D9\u05E6\u05D5\u05EA'} {'\u05E9\u05DC'} {Math.abs(ex.a)} {'\u05E6\u05E2\u05D3\u05D9\u05DD'} {dir > 0 ? '\u05D9\u05DE\u05D9\u05E0\u05D4' : '\u05E9\u05DE\u05D0\u05DC\u05D4'}
        </p>
        <div className="nl-wrap">
          <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} style={{maxWidth:'100%',height:'auto',direction:'ltr'}}>
            <NLBase />
            {/* starting dot at 0 */}
            <circle cx={v2x(0)} cy={LY} r="6" fill="#0d9488" />
            {/* jump arcs */}
            {jumps.map((j, i) => {
              if (i >= visJumps) return null;
              const x1 = v2x(j.from), x2 = v2x(j.to);
              const mx = (x1+x2)/2;
              const dy = Math.min(32, Math.abs(x2-x1)*0.4);
              const path = `M ${x1} ${LY-4} Q ${mx} ${LY-4-dy} ${x2} ${LY-4}`;
              return (
                <g key={i}>
                  <path d={path} stroke={arcColor} strokeWidth="2.5" fill="none" />
                  <circle cx={x2} cy={LY-4} r="3" fill={arcColor} />
                  <text x={mx} y={LY-8-dy} textAnchor="middle" fontSize="11" fill={arcColor} fontWeight="600">{i+1}</text>
                </g>
              );
            })}
            {/* end value label */}
            {visJumps === jCount && (
              <text x={v2x(ex.ans)} y={LY+38} textAnchor="middle" fontSize="13" fontWeight="700"
                fill={arcColor}>{ex.ans}</text>
            )}
          </svg>
        </div>

        {visJumps === jCount && (
          <AnsRow answer={answer} setAnswer={setAnswer} onCheck={check} done={done} fb={fb} setFb={setFb} />
        )}
        {visJumps < jCount && (
          <p style={{textAlign:'center',fontSize:14,color:'#6b7280'}}>{'\u05DE\u05E6\u05D9\u05D2 \u05E7\u05E4\u05D9\u05E6\u05D5\u05EA...'}</p>
        )}
      </div>

      {done && (
        <div className="banner">
          {'\u2705'} {'\u05DB\u05DC \u05D4\u05DB\u05D1\u05D5\u05D3!'} &nbsp;
          <span style={{direction:'ltr',display:'inline-block'}}>
            {ex.a < 0 ? '('+ex.a+')' : ex.a} {'\u00B7'} {ex.b < 0 ? '('+ex.b+')' : ex.b} = {ex.ans}
          </span>
          <div style={{marginTop:12}}>
            <button className="btn bg" style={{fontSize:17}} onClick={reset}>
              {'\u05EA\u05E8\u05D2\u05D9\u05DC \u05D7\u05D3\u05E9 \u21BA'}</button>
          </div>
        </div>
      )}
      {!done && <div className="center" style={{marginTop:8}}>
        <button className="btn bp" onClick={reset}>{'\u05EA\u05E8\u05D2\u05D9\u05DC \u05D7\u05D3\u05E9 \u21BA'}</button>
      </div>}
    </div>
  );
}

/* ═══════ Chapter 4: Division ═══════ */
function Ch4() {
  const [ex, setEx] = useState(() => genDiv());
  const [answer, setAnswer] = useState('');
  const [fb, setFb] = useState(null);
  const [done, setDone] = useState(false);

  const check = () => {
    const v = parseInt(answer);
    if (isNaN(v)) { setFb('err'); return; }
    if (v === ex.ans) { setFb('ok'); setDone(true); } else setFb('err');
  };
  const reset = () => { const e = genDiv(); setEx(e); setAnswer(''); setFb(null); setDone(false); };
  const ruleIdx = (ex.a >= 0 ? 0 : 2) + (ex.b >= 0 ? 0 : 1);

  return (
    <div className="content">
      <div className="card">
        <div className="card-t">{'\u05D7\u05D9\u05DC\u05D5\u05E7 \u05DE\u05E1\u05E4\u05E8\u05D9\u05DD \u05DE\u05DB\u05D5\u05D5\u05E0\u05D9\u05DD'}</div>
        <p style={{textAlign:'center',fontSize:14,color:'#0d9488',fontWeight:600,marginBottom:6}}>
          {'\u05D7\u05D5\u05E7\u05D9 \u05D4\u05E1\u05D9\u05DE\u05E0\u05D9\u05DD:'}</p>
        <div className="rules-grid">
          {[['(+)\u00F7(+) = (+)',0],['(+)\u00F7(\u2212) = (\u2212)',1],
            ['(\u2212)\u00F7(+) = (\u2212)',2],['(\u2212)\u00F7(\u2212) = (+)',3]].map(([txt,idx]) => (
            <div key={idx} className={`rule-item ${ruleIdx===idx?'on':''}`}>{txt}</div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="eq-box">
          {ex.a < 0 ? '('+ex.a+')' : ex.a} {'\u00F7'} {ex.b < 0 ? '('+ex.b+')' : ex.b} = ?
        </div>
        {ex.style === 'ruler' && (
          <p style={{textAlign:'center',fontSize:13,color:'#6b7280',marginBottom:4}}>
            {'\u05D4\u05DE\u05E8\u05D7\u05E7'} {Math.abs(ex.a)} {'\u05DE\u05EA\u05D7\u05DC\u05E7 \u05DC\u05E7\u05D1\u05D5\u05E6\u05D5\u05EA \u05E9\u05D5\u05D5\u05EA \u05D1\u05D0\u05D5\u05E8\u05DA'} {Math.abs(ex.b)} {'\u2014 \u05DB\u05DE\u05D4 \u05E7\u05D1\u05D5\u05E6\u05D5\u05EA?'}
          </p>
        )}
        <div className="nl-wrap">
          {ex.style === 'ruler' ? <DivRuler ex={ex}/> : <DivPackages ex={ex}/>}
        </div>

        <AnsRow answer={answer} setAnswer={setAnswer} onCheck={check} done={done} fb={fb} setFb={setFb} />
      </div>

      {done && (
        <div className="banner">
          {'\u2705'} {'\u05DB\u05DC \u05D4\u05DB\u05D1\u05D5\u05D3!'} &nbsp;
          <span style={{direction:'ltr',display:'inline-block'}}>
            {ex.a < 0 ? '('+ex.a+')' : ex.a} {'\u00F7'} {ex.b < 0 ? '('+ex.b+')' : ex.b} = {ex.ans}
          </span>
          <div style={{marginTop:12}}>
            <button className="btn bg" style={{fontSize:17}} onClick={reset}>
              {'\u05EA\u05E8\u05D2\u05D9\u05DC \u05D7\u05D3\u05E9 \u21BA'}</button>
          </div>
        </div>
      )}
      {!done && <div className="center" style={{marginTop:8}}>
        <button className="btn bp" onClick={reset}>{'\u05EA\u05E8\u05D2\u05D9\u05DC \u05D7\u05D3\u05E9 \u21BA'}</button>
      </div>}
    </div>
  );
}

/* ═══════ Order-of-operations helpers ═══════ */
function divisorsOf(n) {
  n = Math.abs(n);
  const out = [];
  for (let d = 1; d <= n; d++) if (n % d === 0) out.push(d);
  return out;
}
function randNonZero(a, b) {
  let v;
  do { v = randInt(a, b); } while (v === 0);
  return v;
}
function genOrderEx() {
  const opsPool = ['+', '-', '×', '÷'];
  const ops = [pick(opsPool), pick(opsPool), pick(opsPool)];
  const nums = [randInt(1, 9), randInt(1, 9), randInt(1, 9), randInt(1, 9)];
  const withParens = Math.random() < 0.35;
  function rankOps(indices) {
    const high = indices.filter(i => ops[i] === '×' || ops[i] === '÷');
    const low = indices.filter(i => ops[i] === '+' || ops[i] === '-');
    const order = [...high, ...low];
    const map = {};
    order.forEach((idx, step) => { map[idx] = step + 1; });
    return map;
  }
  let stepMap;
  if (withParens) {
    const outer = rankOps([1, 2]);
    stepMap = { 0: 1, 1: outer[1] + 1, 2: outer[2] + 1 };
  } else {
    stepMap = rankOps([0, 1, 2]);
  }
  return { nums, ops, withParens, stepMap };
}

/* ═══════ Chapter 5: Order of Operations ═══════ */
function OpMarkBtn({ op, step, onClick, disabled }) {
  return (
    <button className={`op-mark-btn ${step ? 'marked' : ''}`} onClick={onClick} disabled={disabled}>
      {op}
      {step && <span className="op-step-badge">{step}</span>}
    </button>
  );
}
function Ch5() {
  const [ex, setEx] = useState(() => genOrderEx());
  const [marked, setMarked] = useState({});
  const [fb, setFb] = useState(null);
  const [done, setDone] = useState(false);
  const markedCount = Object.keys(marked).length;

  const clickOp = (idx) => {
    if (done || marked[idx] != null || markedCount >= 3) return;
    setMarked(m => ({ ...m, [idx]: markedCount + 1 }));
    setFb(null);
  };
  const clearMarks = () => { setMarked({}); setFb(null); };
  const check = () => {
    if (markedCount < 3) return;
    const ok = ex.stepMap[0] === marked[0] && ex.stepMap[1] === marked[1] && ex.stepMap[2] === marked[2];
    if (ok) { setFb('ok'); setDone(true); } else setFb('err');
  };
  const reset = () => { setEx(genOrderEx()); setMarked({}); setFb(null); setDone(false); };

  return (
    <div className="content">
      <div className="info">
        <b>סדר פעולות חשבון:</b><br/>
        1. סוגריים — תמיד מבוצעים ראשונים<br/>
        2. כפל וחילוק — משמאל לימין (מה שמופיע ראשון משמאל מבוצע קודם)<br/>
        3. חיבור וחיסור — משמאל לימין (מה שמופיע ראשון משמאל מבוצע קודם)
      </div>

      <div className="card">
        <div className="card-t">סמנו את סדר ביצוע הפעולות (בלי לחשב!)</div>
        <div className="expr-row">
          {ex.withParens && <span className="paren-mark">(</span>}
          <span>{ex.nums[0]}</span>
          <OpMarkBtn op={ex.ops[0]} step={marked[0]} onClick={() => clickOp(0)} disabled={done}/>
          <span>{ex.nums[1]}</span>
          {ex.withParens && <span className="paren-mark">)</span>}
          <OpMarkBtn op={ex.ops[1]} step={marked[1]} onClick={() => clickOp(1)} disabled={done}/>
          <span>{ex.nums[2]}</span>
          <OpMarkBtn op={ex.ops[2]} step={marked[2]} onClick={() => clickOp(2)} disabled={done}/>
          <span>{ex.nums[3]}</span>
        </div>
        <p style={{textAlign:'center',fontSize:13,color:'#6b7280'}}>לחצו על הפעולות לפי סדר הביצוע שלהן (1, 2, 3)</p>
        <div className="center" style={{marginTop:10,display:'flex',gap:10,justifyContent:'center'}}>
          <button className="btn" style={{background:'#f1f5f9',color:'#374151'}} onClick={clearMarks} disabled={done}>נקה</button>
          <button className="btn bg" onClick={check} disabled={done || markedCount < 3}>{'✓'} בדוק</button>
        </div>
        {fb === 'err' && <div className="fb err">{'✗'} לא נכון, נסו שוב.</div>}
      </div>

      {done && (
        <div className="banner">
          {'✅'} כל הכבוד!
          <div style={{marginTop:12}}>
            <button className="btn bg" style={{fontSize:17}} onClick={reset}>תרגיל חדש {'↺'}</button>
          </div>
        </div>
      )}
      {!done && <div className="center" style={{marginTop:8}}>
        <button className="btn bp" onClick={reset}>תרגיל חדש {'↺'}</button>
      </div>}
    </div>
  );
}

/* ═══════ Chapter 6: Combined practice ═══════ */
function genCombo() {
  const templates = [
    () => { // a + b×c − d÷e
      const e = randInt(2,9), k1 = randNonZero(-9,9), d = k1*e;
      const c = randInt(2,9), b = randNonZero(-9,9);
      const a = randInt(-15,15);
      return { tokens:[a,'+',b,'×',c,'−',d,'÷',e], result: a + b*c - k1 };
    },
    () => { // a×b − c÷d + e
      const d = randInt(2,9), k2 = randNonZero(-9,9), c = k2*d;
      const b = randInt(2,9), a = randNonZero(-9,9);
      const e = randInt(-15,15);
      return { tokens:[a,'×',b,'−',c,'÷',d,'+',e], result: a*b - k2 + e };
    },
    () => { // (a + b) × c − d÷e
      const e = randInt(2,9), k1 = randNonZero(-9,9), d = k1*e;
      const c = randInt(2,9);
      const a = randInt(-9,9), b = randInt(-9,9);
      const s = a+b;
      return { tokens:['(',a,'+',b,')','×',c,'−',d,'÷',e], result: s*c - k1 };
    },
    () => { // a÷b + (c − d) × e
      const b = randInt(2,9), k1 = randNonZero(-9,9), a = k1*b;
      const c = randInt(-9,9), d = randInt(-9,9);
      const e = randInt(2,9);
      const diff = c-d;
      return { tokens:[a,'÷',b,'+','(',c,'−',d,')','×',e], result: k1 + diff*e };
    },
    () => { // a×b÷c + d − e
      const c = randInt(2,9), m = randNonZero(-9,9), b = c*m;
      const a = randNonZero(-9,9);
      const d = randInt(-15,15), e = randInt(-15,15);
      return { tokens:[a,'×',b,'÷',c,'+',d,'−',e], result: a*m + d - e };
    },
    () => { // a + b÷c − d×e
      const c = randInt(2,9), k1 = randNonZero(-9,9), b = k1*c;
      const d = randNonZero(-9,9), e = randNonZero(-9,9);
      const a = randInt(-15,15);
      return { tokens:[a,'+',b,'÷',c,'−',d,'×',e], result: a + k1 - d*e };
    },
    // added for fixes board #89 (a more varied comprehensive practice)
    () => { // a − b × (c + d)
      const b = randNonZero(-9,9);
      let c, d; do { c = randInt(-9,9); d = randInt(-9,9); } while (c+d === 0 || Math.abs(c+d) > 9);
      const a = randInt(-15,15);
      return { tokens:[a,'−',b,'×','(',c,'+',d,')'], result: a - b*(c+d) };
    },
    () => { // (a − b) ÷ c + d
      const c = randInt(2,5) * pick([1,-1]), k = randNonZero(-4,4); // |k·c| ≤ 20, so a fitting b always exists
      let a, b; do { a = randInt(-12,12); b = a - k*c; } while (Math.abs(b) > 15);
      const d = randInt(-15,15);
      return { tokens:['(',a,'−',b,')','÷',c,'+',d], result: k + d };
    },
    () => { // a × (b + c) ÷ d
      const d = randInt(2,5), a = d * randNonZero(-3,3);
      let b, c; do { b = randInt(-9,9); c = randInt(-9,9); } while (b+c === 0 || Math.abs(b+c) > 8);
      return { tokens:[a,'×','(',b,'+',c,')','÷',d], result: a*(b+c)/d };
    },
    () => { // a ÷ b × c − d  (× and ÷ from left to right)
      const b = randInt(2,9) * pick([1,-1]), k = randNonZero(-9,9), a = k*b;
      const c = randNonZero(-6,6), d = randInt(-15,15);
      return { tokens:[a,'÷',b,'×',c,'−',d], result: k*c - d };
    },
    () => { // a − (b − c) × d
      let b, c; do { b = randInt(-9,9); c = randInt(-9,9); } while (b === c);
      const d = randNonZero(-6,6), a = randInt(-15,15);
      return { tokens:[a,'−','(',b,'−',c,')','×',d], result: a - (b-c)*d };
    },
  ];
  return pick(templates)();
}

/* Find the single next operation to perform under standard precedence (parens first,
   then ×÷ left-to-right, then +− left-to-right), within a flat token array that has
   at most one (unnested) parenthesized group. */
function reduceStep(tokens) {
  const lp = tokens.indexOf('(');
  let scopeStart, scopeEnd;
  if (lp !== -1) {
    const rp = tokens.indexOf(')', lp);
    scopeStart = lp + 1; scopeEnd = rp - 1;
  } else {
    scopeStart = 0; scopeEnd = tokens.length - 1;
  }
  const opPositions = [];
  for (let i = scopeStart + 1; i <= scopeEnd - 1; i += 2) opPositions.push(i);
  let chosen = opPositions.find(i => tokens[i] === '×' || tokens[i] === '÷');
  if (chosen === undefined) chosen = opPositions[0];
  const leftPos = chosen - 1, rightPos = chosen + 1;
  return { opPos: chosen, leftPos, rightPos, opSymbol: tokens[chosen], leftVal: tokens[leftPos], rightVal: tokens[rightPos] };
}
function applyArith(a, op, b) {
  if (op === '+') return a + b;
  if (op === '-' || op === '−') return a - b;
  if (op === '×') return a * b;
  return a / b;
}
function collapseTokens(tokens, leftPos, rightPos, result) {
  const nt = [...tokens.slice(0, leftPos), result, ...tokens.slice(rightPos + 1)];
  if (nt[leftPos - 1] === '(' && nt[leftPos + 1] === ')') {
    nt.splice(leftPos + 1, 1);
    nt.splice(leftPos - 1, 1);
  }
  return nt;
}
function Ch6({ onNext }) {
  const [ex, setEx] = useState(() => genCombo());
  const [tokens, setTokens] = useState(() => ex.tokens);
  const [phase, setPhase] = useState('mark'); // 'mark' | 'compute' | 'done'
  const [active, setActive] = useState(null);
  const [markFb, setMarkFb] = useState(null);
  const [computeVal, setComputeVal] = useState('');
  const [computeFb, setComputeFb] = useState(null);
  const [history, setHistory] = useState([]);

  const reset = () => {
    if (onNext) { onNext(phase === 'done'); return; } // in the mixed practice (board #89) the next exercise may be of another kind
    const e = genCombo();
    setEx(e); setTokens(e.tokens); setPhase('mark'); setActive(null);
    setMarkFb(null); setComputeVal(''); setComputeFb(null); setHistory([]);
  };

  const clickOp = (pos) => {
    if (phase !== 'mark') return;
    const step = reduceStep(tokens);
    if (pos === step.opPos) { setActive(step); setPhase('compute'); setMarkFb(null); }
    else setMarkFb('err');
  };
  const checkCompute = () => {
    const v = parseInt(computeVal);
    if (isNaN(v)) { setComputeFb('err'); return; }
    const correct = applyArith(active.leftVal, active.opSymbol, active.rightVal);
    if (v === correct) {
      const nt = collapseTokens(tokens, active.leftPos, active.rightPos, correct);
      setHistory(h => [...h, { left: active.leftVal, op: active.opSymbol, right: active.rightVal, result: correct }]);
      setTokens(nt);
      setComputeVal(''); setComputeFb(null); setActive(null);
      setPhase(nt.length === 1 ? 'done' : 'mark');
    } else setComputeFb('err');
  };

  return (
    <div className="content">
      <div className="info">
        <b>תרגול מקיף — סדר פעולות חשבון</b><br/>
        פתרו שלב אחר שלב: בכל פעם סמנו את הפעולה הבאה שיש לבצע, חשבו אותה, וכך עד לתשובה הסופית.
      </div>

      {history.map((h,i) => (
        <div key={i} className="fb ok" style={{direction:'ltr',marginBottom:8}}>
          {'✓'} {h.left} {h.op} {h.right} = {h.result}
        </div>
      ))}

      <div className="card">
        <div className="card-t">{phase === 'mark' ? 'סמנו את הפעולה הבאה שיש לבצע' : phase === 'compute' ? 'חשבו את הפעולה המסומנת' : 'סיימתם!'}</div>
        <div className="eq-box">
          {tokens.map((t,i) => {
            if (t === '(' || t === ')') return <span key={i}>{t}</span>;
            if (typeof t === 'number') return <span key={i}>{t}</span>;
            return (
              <button key={i} className={`op-mark-btn ${active && active.opPos===i ? 'marked' : ''}`}
                disabled={phase !== 'mark'} onClick={() => clickOp(i)} style={{fontSize:24,margin:'0 4px',verticalAlign:'middle'}}>
                {t}
              </button>
            );
          })}
          {phase !== 'done' && <span>&nbsp;=&nbsp;?</span>}
        </div>
        {markFb === 'err' && <div className="fb err">{'✗'} זו לא הפעולה הבאה לפי סדר הפעולות. נסו שוב.</div>}

        {phase === 'compute' && (
          <div className="ans-row">
            <span style={{fontSize:18,direction:'ltr'}}>{active.leftVal} {active.opSymbol} {active.rightVal} =</span>
            <input style={{width:70}} value={computeVal}
              onChange={e => { setComputeVal(e.target.value); setComputeFb(null); }}
              onKeyDown={e => e.key === 'Enter' && checkCompute()} autoFocus/>
            <button className="btn bg" onClick={checkCompute}>{'✓'} בדוק</button>
          </div>
        )}
        {computeFb === 'err' && <div className="fb err">{'✗'} לא נכון, נסו שוב.</div>}
      </div>

      {phase === 'done' && (
        <div className="banner">
          {'✅'} כל הכבוד! <span style={{direction:'ltr',display:'inline-block'}}>= {tokens[0]}</span>
          <div style={{marginTop:12}}>
            <button className="btn bg" style={{fontSize:17}} onClick={reset}>תרגיל חדש {'↺'}</button>
          </div>
        </div>
      )}
      {phase !== 'done' && <div className="center" style={{marginTop:8}}>
        <button className="btn bp" onClick={reset}>תרגיל חדש {'↺'}</button>
      </div>}
    </div>
  );
}

/* ═══════ Chapter 7: Fractions with signs (fixes board #58) ═══════ */
function fGcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a || 1; }
function fRed(n, d) { if (d < 0) { n = -n; d = -d; } const g = fGcd(n, d); return [n / g, d / g]; }
function fNum(d) { let n; do { n = randInt(1, d - 1); } while (fGcd(n, d) !== 1); return n; }
function fProper(maxD) { const d = randInt(2, maxD); return [fNum(d), d]; }
/* part 0: add / subtract, 1: fraction · whole number, 2: fraction · fraction, 3: fraction ÷ fraction.
   a, b = [numerator (it carries the sign), denominator]; a whole number has denominator 1.
   raw = the answer before reducing, ans = the reduced answer, L = the common denominator (part 0).
   Every exercise has a negative number in it or a negative answer, never an answer that is 0 or whole. */
function genFrEx(part) {
  for (;;) {
    const [sa, sb] = pickSigns();
    let a, b, op, raw, L = 0;
    if (part === 0) {
      op = pick(['+', '−']);
      const mode = randInt(0, 2);
      let d1, d2;
      if (mode === 0) { d1 = d2 = randInt(3, 12); }
      else if (mode === 1) { d1 = randInt(2, 6); d2 = d1 * randInt(2, 3); if (randInt(0, 1)) { const t = d1; d1 = d2; d2 = t; } }
      else { d1 = randInt(2, 6); d2 = randInt(2, 7); }
      L = d1 * d2 / fGcd(d1, d2);
      if (d1 > 12 || d2 > 12 || L > 30) continue;
      a = [sa * fNum(d1), d1]; b = [sb * fNum(d2), d2];
      const x = a[0] * (L / d1), y = b[0] * (L / d2);
      raw = [op === '+' ? x + y : x - y, L];
      if (sa > 0 && sb > 0 && raw[0] > 0) continue;
    } else if (part === 1) {
      const f = fProper(9), w = randInt(2, 6);
      op = '·';
      a = [sa * f[0], f[1]]; b = [sb * w, 1];
      raw = [a[0] * b[0], f[1]];
      if (randInt(0, 1)) { const t = a; a = b; b = t; }
      if (sa > 0 && sb > 0) continue;
    } else if (part === 2) {
      const f = fProper(8), g = fProper(8);
      op = '·';
      a = [sa * f[0], f[1]]; b = [sb * g[0], g[1]];
      raw = [a[0] * b[0], f[1] * g[1]];
      if ((sa > 0 && sb > 0) || raw[1] > 48) continue;
    } else {
      const f = fProper(9), g = fProper(9);
      op = '÷';
      a = [sa * f[0], f[1]]; b = [sb * g[0], g[1]];
      raw = [a[0] * sb * g[1], f[1] * g[0]];
      if ((sa > 0 && sb > 0) || g[0] === 1 || Math.abs(raw[0]) > 40 || raw[1] > 40) continue;
    }
    const ans = fRed(raw[0], raw[1]);
    if (ans[0] === 0 || ans[1] === 1 || Math.abs(ans[0]) > 40) continue;
    return { part, op, a, b, L, raw, ans };
  }
}
function fParse(s) { s = String(s).trim().replace(/−/g, '-'); return /^-?\d+$/.test(s) ? parseInt(s, 10) : NaN; }
/* The student's fraction (two boxes) against the answer:
   'ok' | 'more' (right value, can still be reduced) | 'sign' (right numbers, wrong sign) | 'nan' | 'zero'
   | 'dens' (added the denominators) | 'both' (multiplied the denominator too) | 'noflip' (divided without flipping) | 'err' */
function checkFr(ex, sn, sd) {
  const n = fParse(sn), d = fParse(sd);
  if (isNaN(n) || isNaN(d)) return 'nan';
  if (d === 0) return 'zero';
  const A = ex.ans[0], B = ex.ans[1];
  if (n * B === A * d) return fGcd(n, d) === 1 ? 'ok' : 'more';
  if (n * B === -A * d) return 'sign';
  if (ex.part === 0 && Math.abs(d) === ex.a[1] + ex.b[1] && Math.abs(d) % ex.L !== 0) return 'dens';
  if (ex.part === 1) {
    const f = ex.a[1] === 1 ? ex.b : ex.a;
    if (Math.abs(n * f[1]) === Math.abs(f[0] * d)) return 'both';
  }
  if (ex.part === 3 && Math.abs(n * ex.a[1] * ex.b[1]) === Math.abs(ex.a[0] * ex.b[0] * d)) return 'noflip';
  return 'err';
}
/* division, step 1: the student writes the flipped second fraction (same sign, numerator and denominator swapped) */
function checkFrFlip(ex, sn, sd) {
  const n = fParse(sn), d = fParse(sd);
  if (isNaN(n) || isNaN(d)) return 'nan';
  if (d === 0) return 'zero';
  return n * ex.b[0] === ex.b[1] * d ? 'ok' : 'err';
}
function frFlip(v) { return [v[0] < 0 ? -v[1] : v[1], Math.abs(v[0])]; }

/* a fraction is always drawn numerator over denominator */
function Frac({ n, d, style }) {
  return <span className="frac" style={style}><span className="frac-num">{n}</span><span className="frac-den">{d}</span></span>;
}
/* a signed number [n, d]. mode 'p': always in brackets with its sign, 'm': brackets only when negative, 'r': no brackets */
function FrNum({ v, mode }) {
  const neg = v[0] < 0, abs = Math.abs(v[0]);
  const sign = neg ? '−' : mode === 'p' ? '+' : '';
  const par = mode === 'p' || (mode === 'm' && neg);
  return (
    <span className="fr-num">
      {par && <span className="fr-par">(</span>}
      {sign && <span>{sign}</span>}
      {v[1] === 1 ? <span>{abs}</span> : <Frac n={abs} d={v[1]} />}
      {par && <span className="fr-par">)</span>}
    </span>
  );
}
function FrExpr({ ex }) {
  const m = ex.part === 0 ? 'p' : 'm';
  return <><FrNum v={ex.a} mode={m} /><span>{ex.op}</span><FrNum v={ex.b} mode={m} /></>;
}
function frT(x, first) { return x < 0 ? (first ? '−' + (-x) : '(−' + (-x) + ')') : String(x); }
/* the way to the answer, shown after the exercise is solved */
function FrSol({ ex }) {
  const { a, b, raw, ans } = ex;
  const neg = raw[0] < 0 ? '−' : '';
  const steps = [];
  if (ex.part === 0) {
    const x = a[0] * (ex.L / a[1]), y = b[0] * (ex.L / b[1]);
    steps.push(<Frac n={frT(x, true) + ' ' + ex.op + ' ' + frT(y, false)} d={ex.L} />);
  } else if (ex.part === 3) {
    steps.push(<><FrNum v={a} mode="m" /><span>·</span><FrNum v={frFlip(b)} mode="m" /></>);
    steps.push(<span className="fr-num">{neg && <span>{neg}</span>}<Frac n={Math.abs(a[0]) + ' · ' + b[1]} d={a[1] + ' · ' + Math.abs(b[0])} /></span>);
  } else {
    steps.push(<span className="fr-num">{neg && <span>{neg}</span>}<Frac n={Math.abs(a[0]) + ' · ' + Math.abs(b[0])} d={ex.part === 1 ? a[1] * b[1] : a[1] + ' · ' + b[1]} /></span>);
  }
  steps.push(<FrNum v={raw} mode="r" />);
  if (raw[0] !== ans[0] || raw[1] !== ans[1]) steps.push(<FrNum v={ans} mode="r" />);
  return <>{steps.map((s, i) => <span key={i} className="fr-step"><span>=</span>{s}</span>)}</>;
}

const FR_PARTS = ['חיבור וחיסור', 'כפל בשלם', 'כפל שברים', 'חילוק שברים'];
const FR_TITLES = ['חיבור וחיסור שברים מכוונים', 'כפל שבר במספר שלם', 'כפל שבר בשבר', 'חילוק שבר בשבר'];
const FR_HINTS = [
  'רמז: מביאים את שני השברים למכנה משותף, ומחברים או מחסרים רק את המונים.',
  'רמז: כופלים את המספר השלם במונה. המכנה נשאר.',
  'רמז: מונה כפול מונה, מכנה כפול מכנה.',
  'רמז: הופכים את השבר השני, ואז כופלים מונה במונה ומכנה במכנה.',
];
function frMsg(kind, ex) {
  if (kind === 'nan') return 'כתבו מספר שלם במונה ומספר שלם במכנה.';
  if (kind === 'zero') return 'המכנה לא יכול להיות 0.';
  if (kind === 'sign') return 'המספרים נכונים, אבל הסימן לא. בדקו שוב את הסימן של התוצאה.';
  if (kind === 'dens') return 'לא מחברים את המכנים. מביאים למכנה משותף (כאן ' + ex.L + '), ומחברים או מחסרים רק את המונים.';
  if (kind === 'both') return 'כופלים רק את המונה במספר השלם. המכנה נשאר כמו שהוא.';
  if (kind === 'noflip') return 'נראה שכפלתם בלי להפוך. בחילוק הופכים את השבר השני, ורק אז כופלים.';
  return 'לא נכון, נסו שוב. ' + FR_HINTS[ex.part];
}
function FrLesson({ part }) {
  if (part === 0) return (<>
    <div className="info">
      <b>חיבור וחיסור שברים מכוונים:</b><br/>
      מביאים את שני השברים למכנה משותף, ואז מחברים או מחסרים רק את המונים, לפי חוקי המספרים המכוונים. המכנה נשאר.
    </div>
    <div className="example-box">
      <div className="ex-title">דוגמה פתורה:</div>
      <div className="ex-eq"><span className="fr-row"><FrNum v={[-2,3]} mode="p"/><span>+</span><FrNum v={[1,4]} mode="p"/></span></div>
      <div>המכנה המשותף הוא 12. מרחיבים את שני השברים:</div>
      <div className="ex-eq"><span className="fr-row"><FrNum v={[-8,12]} mode="p"/><span>+</span><FrNum v={[3,12]} mode="p"/></span></div>
      <div>מחברים רק את המונים. המכנה נשאר 12:</div>
      <div className="ex-eq"><span className="fr-row"><span>=</span><Frac n="−8 + 3" d={12}/><span>=</span><FrNum v={[-5,12]} mode="r"/></span></div>
    </div>
  </>);
  if (part === 1) return (<>
    <div className="info">
      <b>כפל שבר במספר שלם:</b><br/>
      כופלים את המספר השלם במונה, והמכנה נשאר. את הסימן קובעים לפי חוקי הסימנים.
    </div>
    <div className="example-box">
      <div className="ex-title">דוגמה פתורה:</div>
      <div className="ex-eq"><span className="fr-row"><FrNum v={[-3,1]} mode="m"/><span>·</span><FrNum v={[2,5]} mode="m"/></span></div>
      <div>מינוס כפול פלוס שווה מינוס. כופלים 3 במונה 2, והמכנה 5 נשאר:</div>
      <div className="ex-eq"><span className="fr-row"><span>=</span><span className="fr-num"><span>−</span><Frac n="3 · 2" d={5}/></span><span>=</span><FrNum v={[-6,5]} mode="r"/></span></div>
    </div>
  </>);
  if (part === 2) return (<>
    <div className="info">
      <b>כפל שבר בשבר:</b><br/>
      כופלים מונה במונה ומכנה במכנה. את הסימן קובעים לפי חוקי הסימנים, ובסוף מצמצמים.
    </div>
    <div className="example-box">
      <div className="ex-title">דוגמה פתורה:</div>
      <div className="ex-eq"><span className="fr-row"><FrNum v={[-3,4]} mode="m"/><span>·</span><FrNum v={[2,5]} mode="m"/></span></div>
      <div>מינוס כפול פלוס שווה מינוס. מונה כפול מונה, מכנה כפול מכנה:</div>
      <div className="ex-eq"><span className="fr-row"><span>=</span><span className="fr-num"><span>−</span><Frac n="3 · 2" d="4 · 5"/></span><span>=</span><FrNum v={[-6,20]} mode="r"/></span></div>
      <div>מצמצמים ב־2:</div>
      <div className="ex-eq"><span className="fr-row"><span>=</span><FrNum v={[-3,10]} mode="r"/></span></div>
    </div>
  </>);
  return (<>
    <div className="info">
      <b>חילוק שבר בשבר:</b><br/>
      הופכים את השבר השני (המונה והמכנה מתחלפים, הסימן נשאר), ובמקום לחלק כופלים. את הסימן קובעים לפי חוקי הסימנים.
    </div>
    <div className="example-box">
      <div className="ex-title">דוגמה פתורה:</div>
      <div className="ex-eq"><span className="fr-row"><FrNum v={[-2,3]} mode="m"/><span>÷</span><FrNum v={[4,5]} mode="m"/></span></div>
      <div>הופכים את השבר השני, והחילוק נהיה כפל:</div>
      <div className="ex-eq"><span className="fr-row"><span>=</span><FrNum v={[-2,3]} mode="m"/><span>·</span><FrNum v={[5,4]} mode="m"/></span></div>
      <div>מינוס כפול פלוס שווה מינוס. מונה כפול מונה, מכנה כפול מכנה:</div>
      <div className="ex-eq"><span className="fr-row"><span>=</span><span className="fr-num"><span>−</span><Frac n="2 · 5" d="3 · 4"/></span><span>=</span><FrNum v={[-10,12]} mode="r"/></span></div>
      <div>מצמצמים ב־2:</div>
      <div className="ex-eq"><span className="fr-row"><span>=</span><FrNum v={[-5,6]} mode="r"/></span></div>
    </div>
  </>);
}
/* the answer: two boxes, numerator over denominator */
function FrInput({ n, setN, d, setD, onCheck, disabled, clear }) {
  const ready = n.trim() && d.trim();
  const key = e => { if (e.key === 'Enter' && ready) onCheck(); };
  return (
    <Frac
      n={<input aria-label="מונה" value={n} disabled={disabled} onKeyDown={key}
        onChange={e => { setN(e.target.value); clear(); }} />}
      d={<input aria-label="מכנה" value={d} disabled={disabled} onKeyDown={key}
        onChange={e => { setD(e.target.value); clear(); }} />} />
  );
}
/* ── part "מה זה שבר?" (fixes board #79): what a fraction is, numerator and denominator,
   common denominator, negative fractions, and a small check question ── */
/* a circle cut into d equal slices, n of them coloured */
function FrPie({ n, d }) {
  const c = 60, r = 52, parts = [];
  for (let i = 0; i < d; i++) {
    const a0 = -Math.PI / 2 + i * 2 * Math.PI / d, a1 = -Math.PI / 2 + (i + 1) * 2 * Math.PI / d;
    const p = 'M' + c + ' ' + c + ' L' + (c + r * Math.cos(a0)).toFixed(2) + ' ' + (c + r * Math.sin(a0)).toFixed(2) +
      ' A' + r + ' ' + r + ' 0 0 1 ' + (c + r * Math.cos(a1)).toFixed(2) + ' ' + (c + r * Math.sin(a1)).toFixed(2) + ' Z';
    parts.push(<path key={i} d={p} fill={i < n ? '#2dd4bf' : '#ffffff'} stroke="#0f766e" strokeWidth="2" strokeLinejoin="round" />);
  }
  return <svg className="fr-pie" viewBox="0 0 120 120" role="img" aria-label={'עיגול שמחולק ל־' + d + ' חלקים שווים, חלק מהם צבועים'}>{parts}</svg>;
}
/* a bar cut into d equal cells, n of them coloured */
function FrBar({ n, d, color }) {
  const W = 240, H = 30, cells = [];
  for (let i = 0; i < d; i++) cells.push(<rect key={i} x={1 + i * (W - 2) / d} y="1" width={(W - 2) / d} height={H - 2} fill={i < n ? color : '#ffffff'} stroke="#334155" strokeWidth="1.5" />);
  return <svg className="fr-bar" viewBox={'0 0 ' + W + ' ' + H} role="img" aria-label={n + ' חלקים צבועים מתוך ' + d}>{cells}</svg>;
}
/* kind 'pie': write the coloured part as a fraction. kind 'exp': a/b = ?/(b·k), write the missing numerator */
function genFrQ(kind) {
  if (kind === 'pie') { const d = randInt(2, 8); return { kind, n: randInt(1, d - 1), d }; }
  const b = randInt(2, 6);
  return { kind, a: fNum(b), b, k: randInt(2, 4) };
}
/* 'ok' | 'nan' | 'zero' | 'swap' (numerator and denominator switched) | 'rest' (counted the white parts)
   | 'same' (kept the old numerator) | 'err' */
function checkFrQ(q, sn, sd) {
  const n = fParse(sn);
  if (q.kind === 'exp') {
    if (isNaN(n)) return 'nan';
    return n === q.a * q.k ? 'ok' : n === q.a ? 'same' : 'err';
  }
  const d = fParse(sd);
  if (isNaN(n) || isNaN(d)) return 'nan';
  if (d === 0) return 'zero';
  if (n > 0 && d > 0 && n * q.d === q.n * d) return 'ok';
  if (n === q.d && d === q.n) return 'swap';
  if (d === q.d && n === q.d - q.n) return 'rest';
  return 'err';
}
function frQMsg(kind, q) {
  if (kind === 'nan') return q.kind === 'exp' ? 'כתבו מספר שלם במונה.' : 'כתבו מספר שלם במונה ומספר שלם במכנה.';
  if (kind === 'zero') return 'המכנה לא יכול להיות 0.';
  if (kind === 'swap') return 'התחלפו לכם המונה והמכנה. המונה (למעלה) הוא מספר החלקים הצבועים, והמכנה (למטה) הוא מספר כל החלקים.';
  if (kind === 'rest') return 'ספרתם את החלקים הלבנים. המונה הוא מספר החלקים הצבועים.';
  if (kind === 'same') return 'המכנה הוכפל ב־' + q.k + ', ולכן צריך לכפול גם את המונה ב־' + q.k + '.';
  if (q.kind === 'exp') return 'לא נכון. בדקו בכמה הוכפל המכנה, וכפלו את המונה באותו מספר.';
  return 'לא נכון. ספרו כמה חלקים צבועים (המונה), ולכמה חלקים שווים מחולק העיגול (המכנה).';
}
function FrIntro({ onNext }) {
  const [q, setQ] = useState(() => genFrQ('pie'));
  const [n, setN] = useState('');
  const [d, setD] = useState('');
  const [fb, setFb] = useState(null);
  const done = fb === 'ok';
  const ready = q.kind === 'exp' ? n.trim() : n.trim() && d.trim();
  const check = () => setFb(checkFrQ(q, n, d));
  const next = () => { setQ(genFrQ(q.kind === 'pie' ? 'exp' : 'pie')); setN(''); setD(''); setFb(null); };
  const key = e => { if (e.key === 'Enter' && ready && !done) check(); };
  return (
    <div className="fr-intro">
      <div className="card">
        <div className="card-t">מה זה שבר?</div>
        <p>שבר מתאר <b>חלק משלם</b>. מחלקים את השלם לחלקים שווים, ולוקחים כמה מהם.</p>
        <div className="fr-show">
          <FrPie n={3} d={4} />
          <div className="fr-anat">
            <div className="fr-anat-row fr-c-num"><span className="fr-anat-n">3</span><span className="fr-anat-l"><b>מונה</b>כמה חלקים לקחנו</span></div>
            <div className="fr-anat-bar"></div>
            <div className="fr-anat-row fr-c-den"><span className="fr-anat-n">4</span><span className="fr-anat-l"><b>מכנה</b>לכמה חלקים שווים חילקנו את השלם</span></div>
          </div>
        </div>
        <p>חילקנו את העיגול ל־4 חלקים שווים וצבענו 3 מהם. החלק הצבוע הוא <span className="fr-row"><Frac n={3} d={4} /></span> מהעיגול.</p>
        <p>קו השבר הוא גם סימן חילוק:</p>
        <div className="fr-eq"><span className="fr-row"><Frac n={3} d={4} /><span>=</span><span>3 ÷ 4</span></span></div>
      </div>

      <div className="card">
        <div className="card-t">מכנה משותף</div>
        <p>לשני שברים יש <b>מכנה משותף</b> כשהמכנה שלהם זהה: שניהם מחולקים לאותו מספר חלקים שווים.</p>
        <p>למשל, לשברים <span className="fr-row"><Frac n={2} d={7} /></span> ו־<span className="fr-row"><Frac n={5} d={7} /></span> יש מכנה משותף 7.</p>
        <p>ומה עושים כשהמכנים שונים? <b>מרחיבים</b>: כופלים את המונה ואת המכנה באותו מספר. השבר נראה אחרת, אבל הערך שלו לא משתנה.</p>
        <div className="fr-sub">דוגמה:</div>
        <p>נביא את <span className="fr-row"><Frac n={1} d={2} /></span> ואת <span className="fr-row"><Frac n={1} d={3} /></span> למכנה משותף. מחפשים מספר שמתחלק גם ב־2 וגם ב־3. המספר הוא 6.</p>
        <div className="fr-cd">
          <div className="fr-cd-cap">כופלים מונה ומכנה ב־3:</div>
          <div className="fr-eq"><span className="fr-row"><Frac n={1} d={2} /><span>=</span><Frac n="1 · 3" d="2 · 3" /><span>=</span><Frac n={3} d={6} /></span></div>
          <div className="fr-cd-bars">
            <Frac n={1} d={2} /><FrBar n={1} d={2} color="#5eead4" />
            <Frac n={3} d={6} /><FrBar n={3} d={6} color="#5eead4" />
          </div>
        </div>
        <div className="fr-cd">
          <div className="fr-cd-cap">כופלים מונה ומכנה ב־2:</div>
          <div className="fr-eq"><span className="fr-row"><Frac n={1} d={3} /><span>=</span><Frac n="1 · 2" d="3 · 2" /><span>=</span><Frac n={2} d={6} /></span></div>
          <div className="fr-cd-bars">
            <Frac n={1} d={3} /><FrBar n={1} d={3} color="#fcd34d" />
            <Frac n={2} d={6} /><FrBar n={2} d={6} color="#fcd34d" />
          </div>
        </div>
        <p>החלק הצבוע לא השתנה, רק מספר החלקים. עכשיו לשני השברים יש אותו מכנה, 6, ואפשר לחבר ולחסר אותם.</p>
      </div>

      <div className="card">
        <div className="card-t">שבר שלילי</div>
        <p>גם שבר יכול להיות שלילי. המינוס שייך <b>לכל השבר</b>, ולכן אפשר לכתוב אותו לפני השבר או במונה. זה אותו מספר:</p>
        <div className="fr-eq"><span className="fr-row"><FrNum v={[-3,4]} mode="r" /><span>=</span><Frac n="−3" d={4} /></span></div>
        <svg className="fr-line" viewBox="0 0 300 74" role="img" aria-label="ציר מספרים: מינוס שלושה רבעים משמאל לאפס, שלושה רבעים מימין לאפס">
          <line x1="12" y1="46" x2="288" y2="46" stroke="#334155" strokeWidth="2" />
          {[-1, 0, 1].map(v => <g key={v}>
            <line x1={150 + v * 120} y1="40" x2={150 + v * 120} y2="52" stroke="#334155" strokeWidth="2" />
            <text x={150 + v * 120} y="68" textAnchor="middle" fontSize="14" fill="#334155">{v < 0 ? '−1' : v}</text>
          </g>)}
          {[-1, 1].map(s => <g key={s} fill={s < 0 ? '#dc2626' : '#0f766e'} fontSize="14" fontWeight="700" textAnchor="middle">
            <circle cx={150 + s * 90} cy="46" r="5.5" />
            <text x={150 + s * 90} y="13">3</text>
            <rect x={150 + s * 90 - 8} y="16.5" width="16" height="2" />
            <text x={150 + s * 90} y="33">4</text>
            {s < 0 && <text x={150 + s * 90 - 15} y="22">−</text>}
          </g>)}
        </svg>
        <p>על ציר המספרים שני השברים נמצאים באותו מרחק מ־0: החיובי מימין, והשלילי משמאל.</p>
      </div>

      <div className="card">
        <div className="card-t">בדקו את עצמכם</div>
        {q.kind === 'pie' ? (<>
          <p className="fr-q">איזה חלק מהעיגול צבוע? כתבו שבר.</p>
          <div className="fr-show"><FrPie n={q.n} d={q.d} /></div>
          <div className="ans-row fr-ans">
            <Frac
              n={<input aria-label="מונה" value={n} disabled={done} onKeyDown={key} onChange={e => { setN(e.target.value); setFb(null); }} />}
              d={<input aria-label="מכנה" value={d} disabled={done} onKeyDown={key} onChange={e => { setD(e.target.value); setFb(null); }} />} />
            <button className="btn bg" onClick={check} disabled={done || !ready}>{'✓'} בדוק</button>
          </div>
        </>) : (<>
          <p className="fr-q">הרחיבו את השבר למכנה {q.b * q.k}. כתבו את המונה החסר.</p>
          <div className="ans-row fr-ans">
            <span className="fr-row"><Frac n={q.a} d={q.b} /><span>=</span></span>
            <Frac
              n={<input aria-label="מונה" value={n} disabled={done} onKeyDown={key} onChange={e => { setN(e.target.value); setFb(null); }} />}
              d={q.b * q.k} />
            <button className="btn bg" onClick={check} disabled={done || !ready}>{'✓'} בדוק</button>
          </div>
        </>)}
        {done && <div className="fb ok">{'✓'} {q.kind === 'pie'
          ? 'נכון! ' + (q.n === 1 ? 'חלק אחד צבוע' : q.n + ' חלקים צבועים') + ' מתוך ' + q.d + ' חלקים שווים.'
          : 'נכון! כפלנו את המונה ואת המכנה ב־' + q.k + '.'}</div>}
        {fb && !done && <div className="fb err">{'✗'} {frQMsg(fb, q)}</div>}
        <div className="center" style={{marginTop:12}}>
          <button className="btn bp" onClick={next}>שאלה חדשה {'↺'}</button>
        </div>
      </div>

      <div className="center">
        <button className="btn bg fr-next" onClick={onNext}>ממשיכים לחיבור וחיסור</button>
      </div>
    </div>
  );
}
/* mixed (the comprehensive practice, board #89): one exercise of a random kind, without the
   sub-tabs and the lesson; "new exercise" asks the practice for the next one (onNext) */
function Ch7({ mixed, onNext }) {
  const [part, setPart] = useState(() => (mixed ? randInt(0, 3) : -1)); // -1 = the opening part "מה זה שבר?"
  const [ex, setEx] = useState(() => genFrEx(part < 0 ? 0 : part));
  const [phase, setPhase] = useState(part === 3 ? 0 : 1); // 0 = division: turn it into a multiplication, 1 = solve, 2 = done
  const [f1, setF1] = useState('');
  const [f2, setF2] = useState('');
  const [ffb, setFfb] = useState(null);
  const [n, setN] = useState('');
  const [d, setD] = useState('');
  const [fb, setFb] = useState(null);

  const load = (p) => {
    setEx(genFrEx(p)); setPhase(p === 3 ? 0 : 1);
    setF1(''); setF2(''); setFfb(null); setN(''); setD(''); setFb(null);
  };
  const switchPart = (p) => { setPart(p); if (p >= 0) load(p); };
  const reset = () => (mixed ? onNext(phase === 2) : load(part));
  const checkFlip = () => {
    const r = checkFrFlip(ex, f1, f2);
    if (r === 'ok') { setFfb(null); setPhase(1); } else setFfb(r);
  };
  const check = () => {
    const r = checkFr(ex, n, d);
    if (r === 'ok') { setFb(null); setPhase(2); } else setFb(r);
  };
  const done = phase === 2;
  const isDiv = ex.part === 3;
  const ruleIdx = (ex.a[0] >= 0 ? 0 : 2) + (ex.b[0] >= 0 ? 0 : 1);
  const sym = isDiv ? '÷' : '·';

  return (
    <div className="content">
      {!mixed && <div className="sub-tabs">
        <button className={`sub-tab-btn ${part<0?'active':''}`} onClick={() => switchPart(-1)}>מה זה שבר?</button>
        {FR_PARTS.map((l, i) => (
          <button key={i} className={`sub-tab-btn ${part===i?'active':''}`} onClick={() => switchPart(i)}>{l}</button>
        ))}
      </div>}

      {part < 0 && <FrIntro onNext={() => switchPart(0)} />}

      {part >= 0 && !mixed && <FrLesson part={part} />}

      {part >= 0 && ex.part > 0 && (
        <div className="card">
          <p style={{textAlign:'center',fontSize:14,color:'#0d9488',fontWeight:600,marginBottom:6}}>חוקי הסימנים:</p>
          <div className="rules-grid">
            {[['(+)'+sym+'(+) = (+)',0],['(+)'+sym+'(−) = (−)',1],
              ['(−)'+sym+'(+) = (−)',2],['(−)'+sym+'(−) = (+)',3]].map(([txt,idx]) => (
              <div key={idx} className={`rule-item ${ruleIdx===idx?'on':''}`}>{txt}</div>
            ))}
          </div>
        </div>
      )}

      {part >= 0 && isDiv && (
        <div className="card">
          <div className="card-t">שלב א׳ — הופכים את החילוק לכפל</div>
          <div className="eq-box"><span className="fr-row"><FrExpr ex={ex} /><span>= ?</span></span></div>
          {phase === 0 ? (<>
            <p style={{textAlign:'center',fontSize:14,marginBottom:10}}>כתבו את השבר השני כשהוא הפוך:</p>
            <div className="ans-row fr-ans">
              <span className="fr-row"><FrNum v={ex.a} mode="m" /><span>·</span></span>
              <FrInput n={f1} setN={setF1} d={f2} setD={setF2} onCheck={checkFlip} disabled={false} clear={() => setFfb(null)} />
              <button className="btn bg" onClick={checkFlip} disabled={!f1.trim() || !f2.trim()}>{'✓'} בדוק</button>
            </div>
            {ffb && <div className="fb err">{'✗'} {ffb === 'err' ? 'לא נכון. הופכים רק את השבר השני: המונה והמכנה מתחלפים, והסימן נשאר.' : frMsg(ffb, ex)}</div>}
          </>) : (
            <div className="fb ok">{'✓'} <span className="fr-row"><FrNum v={ex.a} mode="m" /><span>·</span><FrNum v={frFlip(ex.b)} mode="m" /></span></div>
          )}
        </div>
      )}

      {part >= 0 && phase >= 1 && (
        <div className="card">
          <div className="card-t">{isDiv ? 'שלב ב׳ — פותרים את הכפל' : FR_TITLES[ex.part]}</div>
          <div className="eq-box">
            <span className="fr-row">
              {isDiv ? <><FrNum v={ex.a} mode="m" /><span>·</span><FrNum v={frFlip(ex.b)} mode="m" /></> : <FrExpr ex={ex} />}
              <span>= ?</span>
            </span>
          </div>
          <p style={{textAlign:'center',fontSize:14,color:'#6b7280',marginBottom:4}}>
            כתבו את התשובה כשבר מצומצם. אם התשובה שלילית, כתבו את המינוס במונה.</p>
          <div className="ans-row fr-ans">
            <span style={{ fontSize: 18, fontWeight: 600 }}>=</span>
            <FrInput n={n} setN={setN} d={d} setD={setD} onCheck={check} disabled={done} clear={() => setFb(null)} />
            <button className="btn bg" onClick={check} disabled={done || !n.trim() || !d.trim()}>{'✓'} בדוק</button>
          </div>
          {fb === 'more' && <div className="fb fr-more">הערך נכון! אבל אפשר לצמצם עוד. צמצמו את השבר וכתבו אותו שוב.</div>}
          {fb && fb !== 'more' && <div className="fb err">{'✗'} {frMsg(fb, ex)}</div>}
        </div>
      )}

      {part >= 0 && done && (
        <div className="banner">
          {'✅'} כל הכבוד!
          <div className="fr-sol"><span className="fr-row"><FrExpr ex={ex} /><FrSol ex={ex} /></span></div>
          <div style={{marginTop:12}}>
            <button className="btn bg" style={{fontSize:17}} onClick={reset}>תרגיל חדש {'↺'}</button>
          </div>
        </div>
      )}
      {part >= 0 && !done && <div className="center" style={{marginTop:8}}>
        <button className="btn bp" onClick={reset}>תרגיל חדש {'↺'}</button>
      </div>}
    </div>
  );
}

/* ═══════ Chapter 3: Conversions — fraction ↔ decimal (moved here from ratio-percent, fixes board #85) ═══════
   Sulaiman's code from ratio-percent's chapter 3, unchanged except the name (Ch3 → ChConv,
   this topic already has a Ch3) and its helpers copied with it: gcd, PieVis, Fb. */
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a;}
/* Pie/Cake */
function PieVis({total, filled, color1='#f59e0b', color2='#e5e7eb'}){
  const slices = [];
  for(let i=0;i<total;i++){
    const a1 = (i/total)*360 - 90;
    const a2 = ((i+1)/total)*360 - 90;
    const r = 70, cx=80, cy=80;
    const x1=cx+r*Math.cos(a1*Math.PI/180), y1=cy+r*Math.sin(a1*Math.PI/180);
    const x2=cx+r*Math.cos(a2*Math.PI/180), y2=cy+r*Math.sin(a2*Math.PI/180);
    const large = (a2-a1)>180?1:0;
    slices.push(<path key={i} d={`M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} Z`}
      fill={i<filled?color1:color2} stroke="#fff" strokeWidth="2"/>);
  }
  return <svg viewBox="0 0 160 160" style={{width:140,height:140}}>{slices}</svg>;
}

/* Feedback */
function Fb({fb}){
  if(!fb) return null;
  return fb==='ok'?<div className="fb ok">✓ נכון!</div>:<div className="fb err">✗ לא נכון, נסה שוב.</div>;
}

function pow10MultiplierFor(d){
  let target=10;
  while(target%d!==0){target*=10;if(target>100000)return null;}
  return {target,mult:target/d};
}
/* decimal → fraction: any 1-3 digit decimal whose digit-string is reducible
   against its power-of-10 denominator (gcd>1) — guarantees at least one
   division step, and gives full variety (not just ÷5) instead of a small
   curated list */
function genDecToFracEx(){
  for(let tries=0;tries<300;tries++){
    const digits = pick([1,2,3]);
    const target = Math.pow(10,digits);
    const numerator = randInt(1,target-1);
    const g = gcd(numerator,target);
    if(g<=1) continue; // coprime — no reduction possible, skip
    const decStr = '0.'+String(numerator).padStart(digits,'0');
    return {n:numerator/g,d:target/g,dec:parseFloat(decStr),decStr,
      unreducedNum:numerator,unreducedDen:target,digits,type:0};
  }
  return {n:3,d:4,dec:0.75,decStr:'0.75',unreducedNum:75,unreducedDen:100,digits:2,type:0};
}
function genFracToDecEx(){
  // any reduced fraction n/d with d=2^a·5^b (a,b in 0..3, d>1, d≤1000) — 15
  // distinct denominators instead of the old fixed list of 7
  for(let tries=0;tries<300;tries++){
    const a=randInt(0,3), b=randInt(0,3);
    if(a===0&&b===0) continue;
    const d=Math.pow(2,a)*Math.pow(5,b);
    const n=randInt(1,d-1);
    if(gcd(n,d)!==1) continue;
    const {target,mult} = pow10MultiplierFor(d);
    const digits = Math.round(Math.log10(target));
    const unreducedNum = n*mult, unreducedDen = target;
    const decStr = '0.'+String(unreducedNum).padStart(digits,'0');
    return {n,d,dec:parseFloat(decStr),decStr,unreducedNum,unreducedDen,digits,type:1};
  }
  return {n:3,d:4,dec:0.75,decStr:'0.75',unreducedNum:75,unreducedDen:100,digits:2,type:1};
}
function genDecFracEx(forceType){
  const type = forceType!=null?forceType:randInt(0,1); // 0=decimal→fraction, 1=fraction→decimal
  return type===0?genDecToFracEx():genFracToDecEx();
}

/* mixed (the comprehensive practice, board #89): one exercise of either kind, without the
   sub-tabs and the lesson; "new exercise" asks the practice for the next one (onNext) */
function ChConv({mixed,onNext}){
  const [part,setPart]=useState(()=>mixed?randInt(0,1):0); // 0 = decimal→fraction sub-chapter, 1 = fraction→decimal sub-chapter
  const [ex,setEx]=useState(()=>genDecFracEx(part));
  const [phase,setPhase]=useState(part===0?'write':'mult');
  const [fb,setFb]=useState(null);
  const [hintMsg,setHintMsg]=useState(null);

  // type 0: decimal → fraction
  const [fn,setFn]=useState('');const [fd,setFd]=useState('');
  const [curN,setCurN]=useState(null);const [curD,setCurD]=useState(null);
  const [divVal,setDivVal]=useState('');

  // type 1: fraction → decimal
  const [multVal,setMultVal]=useState('');
  const [usedMult,setUsedMult]=useState(null);
  const [eqN,setEqN]=useState(null);const [eqD,setEqD]=useState(null);
  const [decAns,setDecAns]=useState('');

  const resetState=(e)=>{
    setEx(e);setPhase(e.type===0?'write':'mult');
    setFb(null);setHintMsg(null);
    setFn('');setFd('');setCurN(null);setCurD(null);setDivVal('');
    setMultVal('');setUsedMult(null);setEqN(null);setEqD(null);setDecAns('');
  };
  const reset=()=>mixed?onNext(phase==='done'):resetState(genDecFracEx(part));
  const switchPart=(p)=>{setPart(p);resetState(genDecFracEx(p));};

  // ── type 0 handlers ──
  const checkWrite=()=>{
    const vn=parseInt(fn),vd=parseInt(fd);
    if(vn===ex.unreducedNum&&vd===ex.unreducedDen){
      setFb('ok');
      setTimeout(()=>{
        setCurN(vn);setCurD(vd);
        // some decimals (e.g. 0.1 → 1/10) are already fully reduced — nothing to divide by
        setPhase(gcd(vn,vd)>1?'reduce':'done');
        setFb(null);
      },600);
    } else setFb('err');
  };
  const applyDivide=()=>{
    const k=parseInt(divVal);
    if(!k||k<2||curN%k!==0||curD%k!==0){setFb('err');return;}
    const newN=curN/k,newD=curD/k;
    setCurN(newN);setCurD(newD);setDivVal('');setFb(null);
    if(gcd(newN,newD)>1) setHintMsg('יפה! השבר צומצם — ניתן לצמצם עוד.');
    else{setHintMsg(null);setPhase('done');}
  };

  // ── type 1 handlers ──
  const checkMult=()=>{
    const k=parseInt(multVal);
    if(!k||k<1){setFb('err');return;}
    const val=ex.d*k;
    const isPow10 = Number.isInteger(val)&&val>=10&&/^10*$/.test(String(val));
    if(!isPow10){setFb('err');return;}
    setFb('ok');
    setEqN(ex.n*k);setEqD(val);setUsedMult(k);
    setTimeout(()=>{setPhase('decimal');setFb(null);},600);
  };
  const checkDec=()=>{
    const v=parseFloat((decAns||'').trim().replace(',','.'));
    if(!isNaN(v)&&Math.abs(v-ex.dec)<1e-9){setFb('ok');setPhase('done');}
    else setFb('err');
  };

  const done = phase==='done';

  return <div className="content">
    {!mixed&&<div className="sub-tabs">
      <button className={`sub-tab-btn ${part===0?'active':''}`} onClick={()=>switchPart(0)}>עשרוני → שבר</button>
      <button className={`sub-tab-btn ${part===1?'active':''}`} onClick={()=>switchPart(1)}>שבר → עשרוני</button>
    </div>}

    {mixed?null:part===0?<>
      <div className="info">
        <b>עשרוני → שבר:</b> כותבים את הספרות שאחרי הנקודה כמונה, וכפולת 10 מתאימה כמכנה, ואז מצמצמים.
      </div>
      <div className="example-box">
        <div className="ex-title">לדוגמה:</div>
        <div className="ex-eq">0.75</div>
        <div style={{textAlign:'center',fontSize:13,color:'#0f766e',marginTop:4}}>כותבים כשבר (2 ספרות → מכנה 100):</div>
        <div className="ex-eq"><Frac n={75} d={100}/></div>
        <div style={{textAlign:'center',fontSize:13,color:'#0f766e',marginTop:4}}>מצמצמים שוב ושוב עד שלא ניתן יותר:</div>
        <div className="ex-eq" style={{display:'flex',alignItems:'center',justifyContent:'center',flexWrap:'wrap',gap:8}}>
          <Frac n={75} d={100}/><span>(÷5)</span><Frac n={15} d={20}/><span>(÷5)</span><Frac n={3} d={4}/>
        </div>
      </div>
    </>:<>
      <div className="info">
        <b>שבר → עשרוני:</b> מוצאים מכפיל שהופך את המכנה לכפולת 10, מכפילים בו את המונה והמכנה, וכותבים כעשרוני.
      </div>
      <div className="example-box">
        <div className="ex-title">לדוגמה:</div>
        <div className="ex-eq"><Frac n={3} d={4}/></div>
        <div style={{textAlign:'center',fontSize:13,color:'#0f766e',marginTop:4}}>מוצאים מכפיל שהופך את המכנה לכפולת 10 <span dir="ltr">(4 × 25 = 100)</span>:</div>
        <div className="ex-eq" style={{display:'flex',alignItems:'center',justifyContent:'center',flexWrap:'wrap',gap:8}}>
          <Frac n="3 · 25" d="4 · 25"/><span>=</span><Frac n={75} d={100}/>
        </div>
        <div style={{textAlign:'center',fontSize:13,color:'#0f766e',marginTop:4}}>כותבים כעשרוני:</div>
        <div className="ex-eq" style={{display:'flex',alignItems:'center',justifyContent:'center',flexWrap:'wrap',gap:8}}>
          <Frac n={75} d={100}/><span>= 0.75</span>
        </div>
      </div>
    </>}

    {ex.type===0?<div className="card">
      <div className="card-t">המרת עשרוני לשבר</div>
      {ex.d<=30&&<div className="vis-wrap"><PieVis total={ex.d} filled={ex.n} color1="#14b8a6"/></div>}
      <div className="eq-box" style={{fontSize:24}}>{ex.decStr}</div>

      <div className={`step-card ${phase!=='write'?'done':''}`}>
        <div className="step-label">כתבו את המספר כשבר (המכנה הוא כפולת 10 המתאימה):</div>
        {phase==='write'?<>
          <div className="ans-row" style={{fontSize:20}}>
            <Frac n={<input type="text" value={fn} onChange={e=>{setFn(e.target.value);setFb(null);}} placeholder="?" style={{width:55,fontSize:16}}/>}
                  d={<input type="text" value={fd} onChange={e=>{setFd(e.target.value);setFb(null);}} placeholder="?" style={{width:55,fontSize:16}}
                    onKeyDown={e=>e.key==='Enter'&&checkWrite()}/>}/>
            <button className="btn bg" onClick={checkWrite} style={{marginRight:8}}>✓ בדוק</button>
          </div>
          <Fb fb={fb}/>
        </>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700,fontSize:18}}>
          ✓ <Frac n={ex.unreducedNum} d={ex.unreducedDen} style={{color:'#16a34a'}}/>
        </div>}
      </div>

      {(phase==='reduce'||phase==='done') && <div className={`step-card ${phase==='done'?'done':''}`}>
        <div className="step-label">צמצמו את השבר עד שלא ניתן לצמצם יותר:</div>
        {phase==='reduce'?<>
          <div className="ans-row" style={{fontSize:20}}>
            <Frac n={curN} d={curD}/>
            <span>÷</span>
            <input type="text" value={divVal} onChange={e=>{setDivVal(e.target.value);setFb(null);setHintMsg(null);}}
              placeholder="?" style={{width:55}} onKeyDown={e=>e.key==='Enter'&&applyDivide()}/>
            <button className="btn bg" onClick={applyDivide}>✓ צמצם</button>
          </div>
          {hintMsg&&<div className="fb ok">{hintMsg}</div>}
          {fb==='err'&&<div className="fb err">אי אפשר לצמצם בזה — נסו מספר אחר.</div>}
        </>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700,fontSize:18}}>
          ✓ <Frac n={ex.n} d={ex.d} style={{color:'#16a34a'}}/> — לא ניתן לצמצם יותר
        </div>}
      </div>}
    </div>
    :<div className="card">
      <div className="card-t">המרת שבר לעשרוני</div>
      {ex.d<=30&&<div className="vis-wrap"><PieVis total={ex.d} filled={ex.n} color1="#14b8a6"/></div>}
      <div className="eq-box" style={{fontSize:24}}><Frac n={ex.n} d={ex.d}/></div>

      <div className={`step-card ${phase!=='mult'?'done':''}`}>
        <div className="step-label">מצאו מכפיל שהופך את המכנה לכפולת 10 (10, 100, 1000...):</div>
        {phase==='mult'?<>
          <p style={{fontSize:13,color:'#64748b',textAlign:'center',marginBottom:6}}>
            רמז: אם קשה למצוא את המכפיל ישירות, נסו לחלק את <span dir="ltr">10, 100, 1000</span> במכנה —
            החילוק שנותן מספר שלם הוא המכפיל המתאים.
          </p>
          <div className="ans-row" style={{fontSize:18}}>
            <Frac n={ex.n} d={ex.d}/>
            <span>×</span>
            <input type="text" value={multVal} onChange={e=>{setMultVal(e.target.value);setFb(null);}}
              placeholder="?" style={{width:55}} onKeyDown={e=>e.key==='Enter'&&checkMult()}/>
            <button className="btn bg" onClick={checkMult}>✓ בדוק</button>
          </div>
          <Fb fb={fb}/>
        </>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700,fontSize:18}}>
          ✓ <Frac n={ex.n} d={ex.d} style={{color:'#16a34a'}}/> × {usedMult} = <Frac n={eqN} d={eqD} style={{color:'#16a34a'}}/>
        </div>}
      </div>

      {(phase==='decimal'||phase==='done') && <div className={`step-card ${phase==='done'?'done':''}`}>
        <div className="step-label">כתבו את המספר כעשרוני:</div>
        {phase==='decimal'?<>
          <div className="ans-row" style={{fontSize:20}}>
            <Frac n={eqN} d={eqD}/>
            <span>=</span>
            <input type="text" value={decAns} onChange={e=>{setDecAns(e.target.value);setFb(null);}}
              placeholder="0.XX" style={{width:100}} onKeyDown={e=>e.key==='Enter'&&checkDec()}/>
            <button className="btn bg" onClick={checkDec}>✓ בדוק</button>
          </div>
          <Fb fb={fb}/>
        </>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700,fontSize:18}}>✓ {ex.decStr}</div>}
      </div>}
    </div>}

    {done?<div className="banner">
      ✅ כל הכבוד! &nbsp; <Frac n={ex.n} d={ex.d}/> = {ex.decStr}
      <div style={{marginTop:12}}><button className="btn" style={{background:'#fff',color:'#16a34a',fontSize:17}} onClick={reset}>תרגיל חדש ↺</button></div>
    </div>:<div className="center" style={{marginTop:8}}><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>}
  </div>;
}

/* ═══════ Chapter 1: directed numbers (fixes board #85) ═══════
   The topic is now "יסודות החשבון": the arithmetic base. Its first chapter holds the five
   directed-number chapters (until 2026-11-21 chapters 1-5) as sub-chapters. */
const DN_PARTS = ['חיבור', 'חיסור', 'כפל', 'חילוק', 'סדר פעולות'];
function ChDirected() {
  const [part, setPart] = useState(0);
  const P = [Ch1, Ch2, Ch3, Ch4, Ch5][part];
  return (
    <div>
      <div className="content" style={{marginBottom:0}}>
        <div className="sub-tabs">
          {DN_PARTS.map((l, i) => (
            <button key={i} className={`sub-tab-btn ${part===i?'active':''}`} onClick={() => setPart(i)}>{l}</button>
          ))}
        </div>
      </div>
      <P key={part} />
    </div>
  );
}

/* ═══════ Chapter 4, stage 2: long combined exercises (fixes board #170) ═══════
   After the short exercises the practice moves on to longer ones: 4-6 operations with directed
   numbers and brackets, or 2-3 operations with signed fractions. Solved step by step like the
   short ones: mark the next operation, compute it, and so on to the answer.
   A number is [numerator, denominator] (it carries the sign; a whole number has denominator 1). */
const LX_MAX = 60; // no whole number on the way is bigger than this
const LX_MUL = ['×', '·', '÷'];
function lxOp(a, op, b) {
  if (op === '+') return fRed(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
  if (op === '−') return fRed(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
  if (op === '×' || op === '·') return fRed(a[0] * b[0], a[1] * b[1]);
  return fRed(a[0] * b[1], a[1] * b[0]);
}
/* where an operation may be done now: inside each pair of brackets (or, with no brackets, the whole
   exercise), as [first, last] token positions */
function lxScopes(tokens) {
  const out = [];
  for (let i = 0; i < tokens.length; i++) if (tokens[i] === '(') { const j = tokens.indexOf(')', i); out.push([i + 1, j - 1]); i = j; }
  return out.length ? out : [[0, tokens.length - 1]];
}
/* the operations that are right to do now: brackets first (any pair), there × and ÷ before + and −,
   each from left to right */
function lxAllowed(tokens) {
  return lxScopes(tokens).map(([s, e]) => {
    const ops = [];
    for (let i = s + 1; i < e; i += 2) ops.push(i);
    const m = ops.find(i => LX_MUL.includes(tokens[i]));
    return m === undefined ? ops[0] : m;
  });
}
/* why the operation at pos is not the next one: 'paren' | 'mul' | 'left' */
function lxWhy(tokens, pos) {
  const sc = lxScopes(tokens).find(([s, e]) => pos > s && pos < e);
  if (!sc) return 'paren'; // there are brackets, and it is outside them
  for (let i = sc[0] + 1; i < sc[1]; i += 2) if (LX_MUL.includes(tokens[i]) && !LX_MUL.includes(tokens[pos])) return 'mul';
  return 'left';
}
/* do the operation at pos; brackets around a single number go away. fresh = where the result is */
function lxApply(tokens, pos) {
  const t = [...tokens.slice(0, pos - 1), lxOp(tokens[pos - 1], tokens[pos], tokens[pos + 1]), ...tokens.slice(pos + 2)];
  let fresh = pos - 1;
  if (t[fresh - 1] === '(' && t[fresh + 1] === ')') { t.splice(fresh + 1, 1); t.splice(fresh - 1, 1); fresh--; }
  return { tokens: t, fresh };
}
/* the whole way to the answer (always the first allowed operation); null if it divides by 0 */
function lxSolve(tokens) {
  const steps = [];
  let t = tokens;
  while (t.length > 1) {
    const pos = lxAllowed(t)[0];
    if (t[pos] === '÷' && t[pos + 1][0] === 0) return null;
    steps.push({ a: t[pos - 1], op: t[pos], b: t[pos + 1], r: lxOp(t[pos - 1], t[pos], t[pos + 1]) });
    t = lxApply(t, pos).tokens;
  }
  return { steps, ans: t[0] };
}
/* (a + b) or (a − b); with a target, its value is the target */
function lxGroup(target) {
  for (let k = 0; k < 60; k++) {
    const op = pick(['+', '−']), a = randNonZero(-9, 9);
    const b = target == null ? randNonZero(-9, 9) : op === '+' ? target - a : a - target;
    const v = op === '+' ? a + b : a - b;
    if (b === 0 || Math.abs(b) > 12 || v === 0 || (target == null && Math.abs(v) > 9)) continue;
    return { toks: ['(', [a, 1], op, [b, 1], ')'], v };
  }
  return null;
}
/* whole numbers: 2-3 parts joined by + or −, each a chain of × and ÷ (every division exact),
   1-2 pairs of brackets, 4-6 operations, at least one negative number */
function genLongInt() {
  for (;;) {
    const toks = [];
    let groups = 0, muls = 0, ok = true;
    const nTerms = randInt(2, 3);
    for (let t = 0; t < nTerms && ok; t++) {
      if (t) toks.push(pick(['+', '−']));
      const nF = randInt(1, 3);
      let v;
      for (let f = 0; f < nF; f++) {
        const grp = Math.random() < 0.3;
        if (f === 0) {
          const g = grp ? lxGroup(null) : null;
          if (g) { toks.push(...g.toks); v = g.v; groups++; } else { v = randNonZero(-12, 12); toks.push([v, 1]); }
          continue;
        }
        let op = pick(['×', '÷']);
        let divs = divisorsOf(v).filter(x => x > 1);
        if (divs.length > 1) divs = divs.filter(x => x !== Math.abs(v)); // rather not a number divided by itself
        if (op === '÷' && !divs.length) op = '×';
        const m = (op === '÷' ? pick(divs) : randInt(2, 9)) * pick([1, -1]);
        if (op === '×' && Math.abs(v * m) > LX_MAX) { ok = false; break; }
        const g = grp ? lxGroup(m) : null;
        toks.push(op);
        if (g) { toks.push(...g.toks); groups++; } else toks.push([m, 1]);
        v = op === '×' ? v * m : v / m;
        muls++;
      }
    }
    if (!ok || !groups || groups > 2 || !muls) continue;
    const ops = toks.filter(t => typeof t === 'string' && t !== '(' && t !== ')').length;
    if (ops < 4 || ops > 6 || !toks.some(t => Array.isArray(t) && t[0] < 0)) continue;
    const s = lxSolve(toks);
    if (!s || s.ans[0] === 0 || s.steps.some(st => st.r[1] !== 1 || Math.abs(st.r[0]) > LX_MAX)) continue;
    return toks;
  }
}
/* signed fractions: 2-3 operations; every step with a fraction in it gives a fraction that is not
   whole, with small numbers (common denominator up to 30, numbers up to 40) */
function lxFr() { const f = fProper(6); return [f[0] * pick([1, -1]), f[1]]; }
function lxWh() { return [randInt(2, 6) * pick([1, -1]), 1]; }
const LX_FRAC = [
  () => ['(', lxFr(), '+', lxFr(), ')', '·', lxWh()],
  () => [lxFr(), '·', lxFr(), '+', lxFr()],
  () => [lxFr(), '−', lxFr(), '·', lxFr()],
  () => ['(', lxFr(), '−', lxFr(), ')', '÷', lxFr()],
  () => [lxFr(), '÷', lxFr(), '−', lxFr()],
  () => [lxWh(), '·', '(', lxFr(), '+', lxFr(), ')', '−', lxFr()],
];
function lxStepOk({ a, op, b, r }) {
  if (r[0] === 0 || r[1] === 1 || Math.abs(r[0]) > 40 || r[1] > 40) return false;
  if (op === '+' || op === '−') return a[1] * b[1] / fGcd(a[1], b[1]) <= 30;
  if (op === '÷') return a[1] * Math.abs(b[0]) <= 48 && Math.abs(a[0] * b[1]) <= 60;
  return a[1] * b[1] <= 48 && Math.abs(a[0] * b[0]) <= 60;
}
function genLongFrac() {
  for (;;) {
    const toks = pick(LX_FRAC)();
    if (!toks.some(t => Array.isArray(t) && t[0] < 0)) continue;
    const s = lxSolve(toks);
    if (s && s.steps.every(lxStepOk)) return toks;
  }
}
/* the student's result r: 'ok' | 'more' (right value, not reduced) | 'sign' | 'nan' | 'zero' | 'err' */
function lxCheck(r, sn, sd, two) {
  const n = fParse(sn), d = two ? fParse(sd) : 1;
  if (isNaN(n) || isNaN(d)) return 'nan';
  if (d === 0) return 'zero';
  if (n * r[1] === r[0] * d) return fGcd(n, d) === 1 ? 'ok' : 'more';
  if (r[0] !== 0 && n * r[1] === -r[0] * d) return 'sign';
  return 'err';
}
const LX_WHY = {
  paren: 'קודם מחשבים את מה שבתוך הסוגריים.',
  mul: 'קודם כפל וחילוק, ורק אחר כך חיבור וחיסור.',
  left: 'פעולות מאותה רמה מחשבים משמאל לימין.',
};
function lxMsg(kind, st, two) {
  if (kind === 'nan') return two ? 'כתבו מספר שלם במונה ומספר שלם במכנה.' : 'כתבו מספר שלם.';
  if (kind === 'zero') return 'המכנה לא יכול להיות 0.';
  if (kind === 'sign') return 'המספר נכון, אבל הסימן לא. בדקו שוב את חוקי הסימנים.';
  if (!two) return 'לא נכון, נסו שוב.';
  const h = st.op === '+' || st.op === '−' ? 0 : st.op === '÷' ? 3 : st.a[1] === 1 || st.b[1] === 1 ? 1 : 2;
  return 'לא נכון, נסו שוב. ' + FR_HINTS[h];
}
/* one line of the way: a negative number is in brackets, unless it opens the line or a bracket;
   a pair of brackets never breaks over two lines */
function LxRow({ tokens, fresh, live, active, onOp, eq }) {
  const item = (t, i) => {
    if (t === '(' || t === ')') return <span key={i} className="lx-par">{t}</span>;
    if (Array.isArray(t)) return <span key={i} className={i === fresh ? 'lx-fresh' : undefined}>
      <FrNum v={t} mode={i === 0 || tokens[i - 1] === '(' ? 'r' : 'm'} /></span>;
    return live
      ? <button key={i} className={`op-mark-btn ${active === i ? 'marked' : ''}`} disabled={active != null} onClick={() => onOp(i)}>{t}</button>
      : <span key={i} className="lx-op">{t}</span>;
  };
  const out = eq ? [<span key="eq" className="lx-eq">=</span>] : [];
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i] !== '(') { out.push(item(tokens[i], i)); continue; }
    const j = tokens.indexOf(')', i), grp = [];
    for (let k = i; k <= j; k++) grp.push(item(tokens[k], k));
    out.push(<span key={'g' + i} className="lx-grp">{grp}</span>);
    i = j;
  }
  return <div className={'lx-row' + (live ? ' lx-live' : '')}>{out}</div>;
}
function ChLong({ frac, onNext }) {
  const [rows, setRows] = useState(() => [{ tokens: frac ? genLongFrac() : genLongInt(), fresh: -1 }]);
  const [active, setActive] = useState(null);
  const [markFb, setMarkFb] = useState(null);
  const [n, setN] = useState('');
  const [d, setD] = useState('');
  const [fb, setFb] = useState(null);
  const cur = rows[rows.length - 1].tokens;
  const done = cur.length === 1;
  const st = active == null ? null : { a: cur[active - 1], op: cur[active], b: cur[active + 1] };
  if (st) st.r = lxOp(st.a, st.op, st.b);
  const two = !!st && (st.a[1] !== 1 || st.b[1] !== 1 || st.r[1] !== 1);
  const ready = two ? n.trim() && d.trim() : n.trim();
  const clickOp = (pos) => {
    if (lxAllowed(cur).includes(pos)) { setActive(pos); setMarkFb(null); }
    else setMarkFb(lxWhy(cur, pos));
  };
  const check = () => {
    if (!ready) return;
    const r = lxCheck(st.r, n, d, two);
    if (r !== 'ok') { setFb(r); return; }
    setRows(rs => [...rs, lxApply(cur, active)]);
    setActive(null); setN(''); setD(''); setFb(null);
  };
  return (
    <div className="content lx">
      <div className="info">
        <b>{frac ? 'תרגיל ארוך עם שברים' : 'תרגיל ארוך — סדר פעולות חשבון'}</b><br/>
        פתרו שלב אחר שלב: בכל פעם סמנו את הפעולה הבאה שיש לבצע, חשבו אותה, וכך עד לתשובה הסופית.
      </div>

      <div className="card">
        <div className="card-t">{done ? 'סיימתם!' : st ? 'חשבו את הפעולה המסומנת' : 'סמנו את הפעולה הבאה שיש לבצע'}</div>
        <div className="eq-box lx-way">
          {rows.map((rw, i) => (
            <div key={i} className="lx-line">
              <LxRow tokens={rw.tokens} fresh={rw.fresh} live={i === rows.length - 1 && !done} active={active} onOp={clickOp} eq={i > 0} />
            </div>
          ))}
        </div>
        {markFb && <div className="fb err">{'✗'} זו לא הפעולה הבאה. {LX_WHY[markFb]}</div>}

        {st && (<>
          <div className="ans-row fr-ans lx-calc">
            <span className="fr-row"><FrNum v={st.a} mode="m" /><span>{st.op}</span><FrNum v={st.b} mode="m" /><span>=</span></span>
            {two
              ? <FrInput n={n} setN={setN} d={d} setD={setD} onCheck={check} disabled={false} clear={() => setFb(null)} />
              : <input className="lx-in" aria-label="התוצאה" value={n} autoFocus
                  onChange={e => { setN(e.target.value); setFb(null); }} onKeyDown={e => e.key === 'Enter' && check()} />}
            <button className="btn bg" onClick={check} disabled={!ready}>{'✓'} בדוק</button>
          </div>
          {two && <p className="lx-tip">כתבו את התוצאה כשבר מצומצם. אם היא שלילית, כתבו את המינוס במונה.</p>}
          {fb === 'more' && <div className="fb fr-more">הערך נכון! אבל אפשר לצמצם עוד. צמצמו את השבר וכתבו אותו שוב.</div>}
          {fb && fb !== 'more' && <div className="fb err">{'✗'} {lxMsg(fb, st, two)}</div>}
        </>)}
      </div>

      {done && (
        <div className="banner">
          {'✅'} כל הכבוד! <span className="fr-row"><span>=</span><FrNum v={cur[0]} mode="r" /></span>
          <div style={{marginTop:12}}>
            <button className="btn bg" style={{fontSize:17}} onClick={() => onNext(true)}>תרגיל חדש {'↺'}</button>
          </div>
        </div>
      )}
      {!done && <div className="center" style={{marginTop:8}}>
        <button className="btn bp" onClick={() => onNext(false)}>תרגיל חדש {'↺'}</button>
      </div>}
    </div>
  );
}

/* ═══════ Chapter 4: comprehensive practice (fixes board #89, #170) ═══════
   Last in the topic and mixed from all of it. It opens with short exercises: an exercise with
   several operations (solved step by step), a fraction exercise with signs (any of its four kinds),
   or a conversion between a fraction and a decimal (either way). After MIX_SHORT solved ones it
   moves on by itself to the long exercises (board #170); two tabs switch between the two stages.
   Never the same kind three times in a row. */
const MIX_KINDS = ['expr', 'expr', 'frac', 'frac', 'conv'];
const LONG_KINDS = ['int', 'int', 'frac'];
const MIX_SHORT = 4;
function mixNext(pool, ks) {
  let k; do { k = pick(pool); } while (ks.length >= 2 && k === ks[0] && k === ks[1]);
  return [k, ...ks].slice(0, 2);
}
function ChMix() {
  const [stage, setStage] = useState(0); // 0 = short exercises, 1 = long exercises
  const [solved, setSolved] = useState(0); // short exercises solved
  const [moved, setMoved] = useState(false); // just moved on to the long ones by itself
  const [round, setRound] = useState(0);
  const [kinds, setKinds] = useState(() => [pick(MIX_KINDS)]);
  const go = (s) => { setStage(s); setMoved(false); setKinds([pick(s ? LONG_KINDS : MIX_KINDS)]); setRound(r => r + 1); };
  const next = (ok) => {
    const now = stage === 0 && ok ? solved + 1 : solved;
    setSolved(now);
    if (stage === 0 && ok && now === MIX_SHORT) { setStage(1); setMoved(true); setKinds([pick(LONG_KINDS)]); }
    else { setMoved(false); setKinds(ks => mixNext(stage ? LONG_KINDS : MIX_KINDS, ks)); }
    setRound(r => r + 1);
  };
  const kind = kinds[0], left = MIX_SHORT - solved;
  return (
    <div>
      <div className="content" style={{marginBottom:0}}>
        <div className="sub-tabs lx-tabs">
          {['תרגילים קצרים', 'תרגילים ארוכים'].map((l, i) => (
            <button key={i} className={`sub-tab-btn ${stage===i?'active':''}`} onClick={() => stage !== i && go(i)}>{l}</button>
          ))}
        </div>
        {stage === 0 && left > 0 && <p className="lx-note">{left === 1 ? 'עוד תרגיל אחד' : 'עוד ' + left + ' תרגילים'}, ואז עוברים לתרגילים ארוכים.</p>}
        {moved && <div className="fb ok lx-moved">{'✓'} כל הכבוד! עכשיו תרגילים ארוכים יותר.</div>}
      </div>
      {stage === 1 ? <ChLong key={round} frac={kind === 'frac'} onNext={next} />
        : kind === 'expr' ? <Ch6 key={round} onNext={next} />
        : kind === 'frac' ? <Ch7 key={round} mixed onNext={next} />
        : <ChConv key={round} mixed onNext={next} />}
    </div>
  );
}

/* ═══════ Main App ═══════ */
function App() {
  const [ch, setCh] = useState(1);
  const labels = ['מספרים מכוונים', 'שברים', 'המרות', 'תרגול מקיף'];
  return (
    <div>
      <div className="hdr">
        <div className="hdr-title">יסודות החשבון</div>
        <div className="ch-btns">
          {labels.map((l, i) => (
            <button key={i} className={`ch-btn ${ch===i+1?'active':''}`}
              onClick={() => setCh(i+1)}>{i+1}. {l}</button>
          ))}
        </div>
      </div>
      {ch===1 ? <ChDirected key="c1"/> : ch===2 ? <Ch7 key="c2"/> : ch===3 ? <ChConv key="c3"/> : <ChMix key="c4"/>}
    </div>
  );
}


// ===== END ORIGINAL =====
export default App;
