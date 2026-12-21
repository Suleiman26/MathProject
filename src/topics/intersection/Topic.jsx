'use client';
/* eslint-disable */
// Topic code by Sulaiman, copied unchanged from public/classic/intersection.html
// (tools/verify-logic.py proves it). Added: these lines + the export at the end.
// Removed: the old ReactDOM.createRoot(...).render(<App/>) line.
import React from 'react';
import ReactDOM from 'react-dom';
// Chapter 3 (fixes board #84, Sulaiman 2026-11-21) comes from the "חדש" module: src/topics/new/ (Mount.jsx, chapters/).
import NewChapter from '../new/Mount';
import twoParabolas from '../new/chapters/equations/two-parabolas.js';
// Chapters 1–2: 1 explanation → 2 worked example → 3 practice (fixes board #148): ./lessons.jsx
import { Learn } from './lessons';
// Step 2 of chapters 1–2 (solving / arranging the equation) is the shared EqBox tool (EqBox phase 2).
import EqBox from '@/components/eqbox/EqBox';
// Tab "תרגול נוסף" of every chapter (qtypes ix-*, 2026-12-21): ./more.jsx. Chapters 1–2 get it through GeoHost (a row
// "תרגול · תרגול נוסף" above the chapter), chapter 3 as one more tab of the engine: one display patch in App.
import { GeoHost } from '@/components/geo/GeoHost';
import { IX_MORE, IX_EXTRA3 } from './more';
// ===== BEGIN ORIGINAL =====

const {useState,useRef,useEffect,useCallback}=React;
function randInt(a,b){return a+Math.floor(Math.random()*(b-a+1));}
function pick(arr){return arr[randInt(0,arr.length-1)];}
function Fb({fb}){if(!fb)return null;return fb==='ok'?<div className="fb ok">✓ נכון!</div>:<div className="fb err">✗ לא נכון, נסה שוב.</div>;}

/* ═══════ Graph Component ═══════ */
const GW=340,GH=340,GPAD=30,RANGE=8;
const SCALE=(GW-2*GPAD)/(2*RANGE);
function gx(v){return GPAD+(v+RANGE)*SCALE;}
function gy(v){return GPAD+(RANGE-v)*SCALE;}

function Graph({funcs,points}){
  const gridLines=[];
  for(let i=-RANGE;i<=RANGE;i++){
    const big=i%2===0;
    gridLines.push(<line key={`gx${i}`} x1={gx(i)} y1={gy(-RANGE)} x2={gx(i)} y2={gy(RANGE)}
      stroke={i===0?'#334155':'#e5e7eb'} strokeWidth={i===0?2:big?0.7:0.3}/>);
    gridLines.push(<line key={`gy${i}`} x1={gx(-RANGE)} y1={gy(i)} x2={gx(RANGE)} y2={gy(i)}
      stroke={i===0?'#334155':'#e5e7eb'} strokeWidth={i===0?2:big?0.7:0.3}/>);
    if(i!==0&&i%2===0){
      gridLines.push(<text key={`lx${i}`} x={gx(i)} y={gy(0)+16} textAnchor="middle" fontSize="10" fill="#6b7280">{i}</text>);
      gridLines.push(<text key={`ly${i}`} x={gx(0)-8} y={gy(i)+4} textAnchor="end" fontSize="10" fill="#6b7280">{i}</text>);
    }
  }
  gridLines.push(<polygon key="ax" points={`${gx(RANGE)+5},${gy(0)} ${gx(RANGE)-3},${gy(0)-4} ${gx(RANGE)-3},${gy(0)+4}`} fill="#334155"/>);
  gridLines.push(<polygon key="ay" points={`${gx(0)},${gy(RANGE)-5} ${gx(0)-4},${gy(RANGE)+3} ${gx(0)+4},${gy(RANGE)+3}`} fill="#334155"/>);
  gridLines.push(<text key="xl" x={gx(RANGE)+2} y={gy(0)+16} fontSize="12" fill="#334155" fontWeight="700">x</text>);
  gridLines.push(<text key="yl" x={gx(0)+10} y={gy(RANGE)+2} fontSize="12" fill="#334155" fontWeight="700">y</text>);

  const curves=funcs.map((f,fi)=>{
    const pts=[];
    for(let x=-RANGE;x<=RANGE;x+=0.1){
      const y=f.fn(x);
      if(Math.abs(y)<=RANGE+2) pts.push(`${pts.length===0?'M':'L'}${gx(x).toFixed(1)},${gy(y).toFixed(1)}`);
    }
    return <path key={fi} d={pts.join(' ')} fill="none" stroke={f.color} strokeWidth={2.5}/>;
  });

  const dots=(points||[]).map((p,i)=>(
    <g key={`p${i}`}>
      <circle cx={gx(p.x)} cy={gy(p.y)} r={6} fill="#16a34a" stroke="#fff" strokeWidth={2}/>
      <text x={gx(p.x)+8} y={gy(p.y)-8} fontSize="12" fontWeight="700" fill="#16a34a">({p.x},{p.y})</text>
    </g>
  ));

  return <svg viewBox={`0 0 ${GW} ${GH}`} style={{width:Math.min(340,GW),height:'auto',direction:'ltr'}}>
    {gridLines}{curves}{dots}
  </svg>;
}

/* ═══════ Format helpers ═══════ */
function fmtLinear(m,b,label='y'){
  let s=`${label} = `;
  if(m===0) return s+(b||'0');
  if(m===1) s+='x';
  else if(m===-1) s+='-x';
  else s+=m+'x';
  if(b>0) s+=' + '+b;
  else if(b<0) s+=' - '+(-b);
  return s;
}
function fmtQuad(a,b,c,label='y'){
  let s=`${label} = `;
  if(a===1) s+='x²';
  else if(a===-1) s+='-x²';
  else s+=a+'x²';
  if(b>0) s+=' + '+b+'x';
  else if(b<0) s+=' - '+(-b)+'x';
  if(c>0) s+=' + '+c;
  else if(c<0) s+=' - '+(-c);
  return s;
}

/* ═══════ Equation strings for EqBox (src/components/eqbox, EqBox phase 2, 2026-12-07) ═══════ */
/* the old drag-across tool (DragEqSolver) was replaced by the shared EqBox: same operation on both sides */
function sideStr(s){return s.replace(/^# = /,'');}
/* ═══════ Chapter 1: Line–Line ═══════ */
function genLL(){
  const caseType=randInt(0,9); // 0-7=normal, 8=parallel, 9=identical
  if(caseType===8){
    const m=pick([-3,-2,-1,1,2,3]);
    const b1=randInt(-5,5);
    let b2;do{b2=randInt(-5,5);}while(b2===b1);
    return {m1:m,b1,m2:m,b2,type:'parallel',solX:null,solY:null};
  }
  if(caseType===9){
    const m=pick([-3,-2,-1,1,2,3]);
    const b=randInt(-5,5);
    return {m1:m,b1:b,m2:m,b2:b,type:'identical',solX:null,solY:null};
  }
  const x0=randInt(-5,5);
  const y0=randInt(-5,5);
  let m1,m2;
  do{m1=randInt(-3,3);}while(m1===0);
  do{m2=randInt(-3,3);}while(m2===0||m2===m1);
  const b1=y0-m1*x0;
  const b2=y0-m2*x0;
  return {m1,b1,m2,b2,type:'normal',solX:x0,solY:y0};
}

function Ch1(){
  const [ex,setEx]=useState(()=>genLL());
  const [phase,setPhase]=useState('eq'); // eq, drag, chooseEq, findY, writePoint, done
  const [fb,setFb]=useState(null);
  const [showPts,setShowPts]=useState([]);
  const [foundX,setFoundX]=useState(null);
  const [solY,setSolY]=useState('');
  const [ptX,setPtX]=useState('');const [ptY,setPtY]=useState('');
  const [eq1,setEq1]=useState('');const [eq2,setEq2]=useState('');
  const [chosenEq,setChosenEq]=useState(null);
  const [nth,setNth]=useState(0); // exercise number: a new EqBox even when the same lines come again

  const f1=x=>ex.m1*x+ex.b1;
  const f2=x=>ex.m2*x+ex.b2;
  const funcs=[{fn:f1,color:'#2563eb'},{fn:f2,color:'#dc2626'}];

  // Step 1: write equality
  function parseSide(s){
    s=s.replace(/\s/g,'').replace(/−/g,'-').replace(/–/g,'-');
    let m=0,b=0,match;
    match=s.match(/^([+-]?\d*)x([+-]\d+)?$/);
    if(match){m=match[1]===''||match[1]==='+'?1:match[1]==='-'?-1:parseInt(match[1]);b=match[2]?parseInt(match[2]):0;return{m,b};}
    match=s.match(/^([+-]?\d+)([+-]\d*)x$/);
    if(match){b=parseInt(match[1]);m=match[2]===''||match[2]==='+'?1:match[2]==='-'?-1:parseInt(match[2]);return{m,b};}
    match=s.match(/^([+-]?\d+)$/);
    if(match) return{m:0,b:parseInt(match[1])};
    if(s==='x') return{m:1,b:0};
    if(s==='-x') return{m:-1,b:0};
    return null;
  }
  const checkEq=()=>{
    const l=eq1.trim().replace(/\s/g,''),r=eq2.trim().replace(/\s/g,'');
    const side1=parseSide(l),side2=parseSide(r);
    if(!side1||!side2){setFb('err');return;}
    const ok=((side1.m===ex.m1&&side1.b===ex.b1&&side2.m===ex.m2&&side2.b===ex.b2)||
              (side1.m===ex.m2&&side1.b===ex.b2&&side2.m===ex.m1&&side2.b===ex.b1));
    if(ok){setFb('ok');setTimeout(()=>{setPhase('drag');setFb(null);},600);}
    else setFb('err');
  };

  // The equation for step 2: line 1 = line 2, exactly as written in step 1
  const eqStr=sideStr(fmtLinear(ex.m1,ex.b1,'#'))+' = '+sideStr(fmtLinear(ex.m2,ex.b2,'#'));

  // EqBox result: x = number, or no solution (parallel) / infinitely many (identical)
  const onDragSolved=(r)=>{
    if(r.kind==='none'||r.kind==='all'){
      setPhase('done');
      setFoundX(r.kind==='none'?'parallel':'identical');
    } else {
      setFoundX(r.value);
      setPhase('chooseEq');
    }
  };

  const checkY=()=>{
    const v=parseInt(solY);
    if(v===ex.solY){setFb('ok');setTimeout(()=>{setPhase('writePoint');setFb(null);},600);}
    else setFb('err');
  };
  const checkPoint=()=>{
    const vx=parseInt(ptX),vy=parseInt(ptY);
    if(vx===ex.solX&&vy===ex.solY){setFb('ok');setShowPts([{x:ex.solX,y:ex.solY}]);setPhase('done');}
    else setFb('err');
  };

  const reset=()=>{const e=genLL();setEx(e);setNth(k=>k+1);setPhase('eq');setFb(null);setShowPts([]);
    setFoundX(null);setSolY('');setPtX('');setPtY('');setEq1('');setEq2('');setChosenEq(null);};

  return <div className="content">
    <div className="card">
      <div className="card-t">חיתוך בין שני ישרים</div>
      <Learn id="ll" />
      <div className="func-labels">
        <span className="func-label" style={{background:'#dbeafe',color:'#2563eb'}}>{fmtLinear(ex.m1,ex.b1)}</span>
        <span className="func-label" style={{background:'#fee2e2',color:'#dc2626'}}>{fmtLinear(ex.m2,ex.b2)}</span>
      </div>
      <div className="graph-wrap"><Graph funcs={funcs} points={showPts}/></div>

      {/* Step 1: Write equality */}
      <div className={`step-card ${phase!=='eq'?'done':''}`}>
        <div className="step-label">שלב 1 — השווה את שתי המשוואות</div>
        <p className="hint">בנקודת החיתוך ערכי y שווים</p>
        {phase==='eq'?<>
          <div className="ans-row" style={{fontSize:18}}>
            <input value={eq1} onChange={e=>{setEq1(e.target.value);setFb(null);}} placeholder="צד שמאל" style={{width:110}}/>
            <span style={{fontWeight:700}}>=</span>
            <input value={eq2} onChange={e=>{setEq2(e.target.value);setFb(null);}} placeholder="צד ימין" style={{width:110}}
              onKeyDown={e=>e.key==='Enter'&&checkEq()}/>
            <button className="btn bg" onClick={checkEq}>✓ בדוק</button>
          </div>
          <Fb fb={fb}/>
        </>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ שלב הושלם</div>}
      </div>

      {/* Step 2: solve with EqBox (same operation on both sides); stays open with its steps once solved */}
      {phase!=='eq'&&<div className={`step-card${phase!=='drag'?' done':''}`}>
        <div className="step-label">{phase==='drag'?'שלב 2 — פתור את המשוואה':foundX==='parallel'||foundX==='identical'?'שלב 2 — מסקנה':'שלב 2 — פתרון'}</div>
        <EqBox key={'ll_'+nth+'_'+ex.m1+'_'+ex.b1+'_'+ex.m2+'_'+ex.b2} equation={eqStr} goal="value" chips={['x']}
          bare tone="topic" showDone={false} onSolved={onDragSolved}/>
        {/* the solved line (x = …) stays in EqBox; for no solution / infinitely many the page adds what it means for the lines */}
        {phase!=='drag'&&(foundX==='parallel'||foundX==='identical')&&
          <div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ {foundX==='parallel'?'אין פתרון — ישרים מקבילים':'אינסוף פתרונות — ישרים זהים'}</div>}
      </div>}

      {/* Partial point reminder */}
      {foundX!==null&&foundX!=='parallel'&&foundX!=='identical'&&phase!=='eq'&&phase!=='drag'&&phase!=='done'&&
        <div className="partial-pts"><div className="partial-pt">({foundX}, ?)</div></div>}

      {/* Step 3: Choose equation */}
      {(phase==='chooseEq'||phase==='findY'||phase==='writePoint'||phase==='done')&&foundX!=='parallel'&&foundX!=='identical'&&
        <div className={`step-card ${phase!=='chooseEq'?'done':''}`}>
          <div className="step-label">שלב 3 — בחר משוואה להצבה</div>
          {phase==='chooseEq'?<>
            <p className="hint">בחר באיזו משוואה להציב x = {foundX}</p>
            <div className="ans-row" style={{gap:12}}>
              <button className={`eq-choice ${chosenEq===1?'active':''}`} onClick={()=>{setChosenEq(1);setFb(null);}}>{fmtLinear(ex.m1,ex.b1)}</button>
              <button className={`eq-choice ${chosenEq===2?'active':''}`} onClick={()=>{setChosenEq(2);setFb(null);}}>{fmtLinear(ex.m2,ex.b2)}</button>
            </div>
            <div className="center" style={{marginTop:8}}>
              <button className="btn bg" disabled={!chosenEq} onClick={()=>{setPhase('findY');setFb(null);}}>✓ המשך</button>
            </div>
          </>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700,direction:'ltr'}}>✓ {chosenEq===1?fmtLinear(ex.m1,ex.b1):fmtLinear(ex.m2,ex.b2)}</div>}
        </div>}

      {/* Step 4: Find y */}
      {(phase==='findY'||phase==='writePoint'||phase==='done')&&foundX!=='parallel'&&foundX!=='identical'&&<div className={`step-card ${phase!=='findY'?'done':''}`}>
        <div className="step-label">שלב 4 — הצב x = {foundX} ומצא y</div>
        <p className="hint" style={{direction:'ltr'}}>{chosenEq===1?fmtLinear(ex.m1,ex.b1):fmtLinear(ex.m2,ex.b2)}</p>
        {phase==='findY'?<>
          <div className="ans-row">
            <span style={{fontSize:16}}>y =</span>
            <input value={solY} onChange={e=>{setSolY(e.target.value);setFb(null);}} placeholder="?"
              onKeyDown={e=>e.key==='Enter'&&checkY()}/>
            <button className="btn bg" onClick={checkY}>✓ בדוק</button>
          </div>
          <Fb fb={fb}/>
        </>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ y = {ex.solY}</div>}
      </div>}

      {/* Step 5: Write point */}
      {(phase==='writePoint'||phase==='done')&&foundX!=='parallel'&&foundX!=='identical'&&<div className={`step-card ${phase==='done'?'done':''}`}>
        <div className="step-label">שלב 5 — כתוב את נקודת החיתוך</div>
        {phase==='writePoint'?<>
          <div className="ans-row" style={{fontSize:18}}>
            <span>(</span>
            <input value={ptX} onChange={e=>{setPtX(e.target.value);setFb(null);}} placeholder="x" style={{width:50}}/>
            <span>,</span>
            <input value={ptY} onChange={e=>{setPtY(e.target.value);setFb(null);}} placeholder="y" style={{width:50}}
              onKeyDown={e=>e.key==='Enter'&&checkPoint()}/>
            <span>)</span>
            <button className="btn bg" onClick={checkPoint}>✓ בדוק</button>
          </div>
          <Fb fb={fb}/>
        </>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ ({ex.solX}, {ex.solY})</div>}
      </div>}
    </div>

    {phase==='done'?<div className="banner">
      ✅ כל הכבוד!{foundX!=='parallel'&&foundX!=='identical'?` נקודת החיתוך: (${ex.solX}, ${ex.solY})`:foundX==='parallel'?' הישרים מקבילים — אין חיתוך':' הישרים זהים — אינסוף נקודות חיתוך'}
      <div style={{marginTop:12}}><button className="btn" style={{background:'#fff',color:'#16a34a',fontSize:17}} onClick={reset}>תרגיל חדש ↺</button></div>
    </div>:<div className="center" style={{marginTop:8}}><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>}
  </div>;
}

/* ═══════ Chapter 2: Line–Parabola ═══════ */
function genLP(){
  const caseType=randInt(0,9);
  if(caseType>=7&&caseType<=8){
    const x0=randInt(-3,3);
    const a=pick([-1,1]);
    const m=randInt(-3,3);
    const y0=m*x0+randInt(-3,3);
    const n=y0-m*x0;
    const pa=a, pb=-2*a*x0, pc=a*x0*x0+y0;
    const da=pa, db=pb-m, dc=pc-n;
    const disc=db*db-4*da*dc;
    if(Math.abs(disc)>0.01||Math.abs(y0)>8) return genLP();
    return {pa,pb,pc,m,n,type:'tangent',pts:[{x:x0,y:y0}],eqA:da,eqB:db,eqC:dc};
  }
  if(caseType===9){
    const a=1;
    const x0=randInt(-2,2);const y0=randInt(2,5);
    const pa=a, pb=-2*x0, pc=x0*x0+y0;
    const m=0;const n=y0-randInt(1,3);
    const da=pa,db=pb-m,dc=pc-n;
    const disc=db*db-4*da*dc;
    if(disc>=0) return genLP();
    return {pa,pb,pc,m,n,type:'none',pts:[],eqA:da,eqB:db,eqC:dc};
  }
  const x1=randInt(-4,1);
  let x2;do{x2=randInt(x1+1,5);}while(x2===x1);
  const a=pick([-1,1]);
  const m=randInt(-3,3);
  const n_line=randInt(-5,5);
  const y1=m*x1+n_line;
  const y2=m*x2+n_line;
  const pa=a, pb=-a*(x1+x2)+m, pc=a*x1*x2+n_line;
  const vy1=pa*x1*x1+pb*x1+pc;
  const vy2=pa*x2*x2+pb*x2+pc;
  if(Math.abs(vy1-y1)>0.01||Math.abs(vy2-y2)>0.01||Math.abs(y1)>8||Math.abs(y2)>8) return genLP();
  const da=pa,db=pb-m,dc=pc-n_line;
  return {pa,pb,pc,m,n:n_line,type:'two',pts:[{x:x1,y:y1},{x:x2,y:y2}],eqA:da,eqB:db,eqC:dc};
}

function Ch2(){
  const [ex,setEx]=useState(()=>genLP());
  const [phase,setPhase]=useState('eq'); // eq, drag, coefs, solve, chooseEq, findY, writePoint, done
  const [fb,setFb]=useState(null);
  const [showPts,setShowPts]=useState([]);
  const [eq1,setEq1]=useState('');const [eq2,setEq2]=useState('');
  const [ca,setCa]=useState('');const [cb,setCb]=useState('');const [cc,setCc]=useState('');
  const [x1,setX1]=useState('');const [x2,setX2]=useState('');
  const [y1,setY1]=useState('');const [y2,setY2]=useState('');
  const [pt1x,setPt1x]=useState('');const [pt1y,setPt1y]=useState('');
  const [pt2x,setPt2x]=useState('');const [pt2y,setPt2y]=useState('');
  const [special,setSpecial]=useState('');
  const [dragCoefs,setDragCoefs]=useState(null);
  const [chosenEq,setChosenEq]=useState(null);
  const [nth,setNth]=useState(0); // exercise number: a new EqBox even when the same equation comes again

  const fp=x=>ex.pa*x*x+ex.pb*x+ex.pc;
  const fl=x=>ex.m*x+ex.n;
  const funcs=[{fn:fp,color:'#2563eb'},{fn:fl,color:'#dc2626'}];

  // Step 1: write equality — student writes both sides
  function parseQuadSide(s){
    s=s.replace(/\s/g,'').replace(/−/g,'-').replace(/–/g,'-').replace(/\*\*/g,'^');
    let a=0,b=0,c=0;
    // Try to parse ax²+bx+c or ax^2+bx+c
    const x2re=/([+-]?\d*)x[\²\^2]/g;
    const xre=/([+-]?\d*)x(?![\²\^2])/g;
    let tmp=s;
    // extract x² terms
    let m;
    const x2matches=[];
    const x2regex=/([+-]?\d*)x[\²2]|([+-]?\d*)x\^2/g;
    while((m=x2regex.exec(tmp))!==null){
      const coefStr=m[1]||m[2]||'';
      const coef=coefStr===''||coefStr==='+'?1:coefStr==='-'?-1:parseInt(coefStr);
      a+=coef;
      x2matches.push(m[0]);
    }
    // remove x² parts
    for(const xm of x2matches) tmp=tmp.replace(xm,'');
    // extract x terms
    const xregex2=/([+-]?\d*)x/g;
    const xmatches=[];
    while((m=xregex2.exec(tmp))!==null){
      const coefStr=m[1]||'';
      const coef=coefStr===''||coefStr==='+'?1:coefStr==='-'?-1:parseInt(coefStr);
      b+=coef;
      xmatches.push(m[0]);
    }
    for(const xm of xmatches) tmp=tmp.replace(xm,'');
    // remaining should be constant
    tmp=tmp.replace(/^\+/,'');
    if(tmp) c=parseInt(tmp)||0;
    return {a,b,c};
  }

  const checkEq=()=>{
    const s1=parseQuadSide(eq1.trim());
    const s2=parseQuadSide(eq2.trim());
    if(!s1||!s2){setFb('err');return;}
    const ok=((s1.a===ex.pa&&s1.b===ex.pb&&s1.c===ex.pc&&s2.a===0&&s2.b===ex.m&&s2.c===ex.n)||
              (s2.a===ex.pa&&s2.b===ex.pb&&s2.c===ex.pc&&s1.a===0&&s1.b===ex.m&&s1.c===ex.n));
    if(ok){setFb('ok');setTimeout(()=>{setPhase('drag');setFb(null);},600);}
    else setFb('err');
  };

  // The equation for step 2: parabola = line (parabola on the left, as before)
  const eqStr2=sideStr(fmtQuad(ex.pa,ex.pb,ex.pc,'#'))+' = '+sideStr(fmtLinear(ex.m,ex.n,'#'));

  const onDragSolved2=(r)=>{
    // r is {kind:'zero', a, b, c} from EqBox (goal "… = 0")
    setDragCoefs({a:r.a,b:r.b,c:r.c});
    setPhase('coefs');
  };

  const checkCoefs=()=>{
    const va=parseInt(ca),vb=parseInt(cb),vc=parseInt(cc);
    // accept the equation exactly as the student arranged it (e.g. everything moved to the other side)
    const mine=dragCoefs&&va===dragCoefs.a&&vb===dragCoefs.b&&vc===dragCoefs.c;
    if((va===ex.eqA&&vb===ex.eqB&&vc===ex.eqC)||mine){setFb('ok');setTimeout(()=>{setPhase('solve');setFb(null);},600);}
    else setFb('err');
  };
  // the arranged equation, shown after step 2 so it stays visible while identifying a, b, c
  const arranged=dragCoefs||{a:ex.eqA,b:ex.eqB,c:ex.eqC};
  const arrangedStr=fmtQuad(arranged.a,arranged.b,arranged.c,'#').replace('# = ','')+' = 0';

  const checkXvals=()=>{
    if(ex.type==='none'){if(special==='none'){setFb('ok');setPhase('done');}else setFb('err');return;}
    if(ex.type==='tangent'){const v=parseInt(x1);if(v===ex.pts[0].x){setFb('ok');setTimeout(()=>{setPhase('chooseEq');setFb(null);},600);}else setFb('err');return;}
    const v1=parseInt(x1),v2=parseInt(x2);
    if((v1===ex.pts[0].x&&v2===ex.pts[1].x)||(v1===ex.pts[1].x&&v2===ex.pts[0].x)){setFb('ok');setTimeout(()=>{setPhase('chooseEq');setFb(null);},600);}
    else setFb('err');
  };

  const checkYvals=()=>{
    if(ex.type==='tangent'){const v=parseInt(y1);if(v===ex.pts[0].y){setFb('ok');setTimeout(()=>{setPhase('writePoint');setFb(null);},600);}else setFb('err');return;}
    const v1=parseInt(y1),v2=parseInt(y2);
    const p=ex.pts;
    const ux1=parseInt(x1),ux2=parseInt(x2);
    const ey1=ux1===p[0].x?p[0].y:p[1].y;
    const ey2=ux2===p[0].x?p[0].y:p[1].y;
    if(v1===ey1&&v2===ey2){setFb('ok');setTimeout(()=>{setPhase('writePoint');setFb(null);},600);}
    else setFb('err');
  };

  const checkPoints=()=>{
    if(ex.type==='tangent'){
      const vx=parseInt(pt1x),vy=parseInt(pt1y);
      if(vx===ex.pts[0].x&&vy===ex.pts[0].y){setFb('ok');setShowPts(ex.pts);setPhase('done');}else setFb('err');return;
    }
    const vx1=parseInt(pt1x),vy1=parseInt(pt1y),vx2=parseInt(pt2x),vy2=parseInt(pt2y);
    const p=ex.pts;
    const ok=((vx1===p[0].x&&vy1===p[0].y&&vx2===p[1].x&&vy2===p[1].y)||(vx1===p[1].x&&vy1===p[1].y&&vx2===p[0].x&&vy2===p[0].y));
    if(ok){setFb('ok');setShowPts(ex.pts);setPhase('done');}else setFb('err');
  };

  const reset=()=>{const e=genLP();setEx(e);setNth(k=>k+1);setPhase('eq');setFb(null);setShowPts([]);
    setEq1('');setEq2('');setCa('');setCb('');setCc('');setX1('');setX2('');setY1('');setY2('');
    setPt1x('');setPt1y('');setPt2x('');setPt2y('');setSpecial('');setDragCoefs(null);setChosenEq(null);};

  const phases=['eq','drag','coefs','solve','chooseEq','findY','writePoint','done'];
  const pi=phases.indexOf(phase);

  return <div className="content">
    <div className="card">
      <div className="card-t">חיתוך בין ישר לפרבולה</div>
      <Learn id="lp" />
      <div className="func-labels">
        <span className="func-label" style={{background:'#dbeafe',color:'#2563eb'}}>{fmtQuad(ex.pa,ex.pb,ex.pc)}</span>
        <span className="func-label" style={{background:'#fee2e2',color:'#dc2626'}}>{fmtLinear(ex.m,ex.n)}</span>
      </div>
      <div className="graph-wrap"><Graph funcs={funcs} points={showPts}/></div>

      {/* Step 1: Write equality */}
      <div className={`step-card ${pi>0?'done':''}`}>
        <div className="step-label">שלב 1 — השווה את שתי המשוואות</div>
        <p className="hint">בנקודת החיתוך ערכי y שווים — כתוב את שני הצדדים</p>
        {phase==='eq'?<>
          <div className="ans-row" style={{fontSize:16}}>
            <input value={eq1} onChange={e=>{setEq1(e.target.value);setFb(null);}} placeholder="צד שמאל" style={{width:130}}/>
            <span style={{fontWeight:700}}>=</span>
            <input value={eq2} onChange={e=>{setEq2(e.target.value);setFb(null);}} placeholder="צד ימין" style={{width:130}}
              onKeyDown={e=>e.key==='Enter'&&checkEq()}/>
            <button className="btn bg" onClick={checkEq}>✓ בדוק</button>
          </div>
          <Fb fb={fb}/>
        </>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ שלב הושלם</div>}
      </div>

      {/* Step 2: arrange as ...=0 with EqBox (same operation on both sides); stays open with its steps once done */}
      {pi>=1&&<div className={`step-card${pi>1?' done':''}`}>
        <div className="step-label">{pi>1?'שלב 2 — סידור':'שלב 2 — סדר את המשוואה לצורה ax² + bx + c = 0'}</div>
        <EqBox key={'lp_'+nth+'_'+ex.pa+'_'+ex.pb+'_'+ex.pc+'_'+ex.m+'_'+ex.n} equation={eqStr2} goal="zero" chips={['x²','x']}
          bare tone="topic" whole showGoal={false} showDone={false} onSolved={onDragSolved2}/>
      </div>}

      {/* Step 3: Identify coefficients */}
      {pi>=2&&<div className={`step-card ${pi>2?'done':''}`}>
        <div className="step-label">שלב 3 — זהה את המקדמים a, b, c</div>
        {phase==='coefs'&&<div className="isx-eq" dir="ltr">{arrangedStr}</div>}
        {phase==='coefs'?<>
          <div className="ans-row">
            <span>a =</span><input value={ca} onChange={e=>{setCa(e.target.value);setFb(null);}} placeholder="?" style={{width:50}}/>
            <span>b =</span><input value={cb} onChange={e=>{setCb(e.target.value);setFb(null);}} placeholder="?" style={{width:50}}/>
            <span>c =</span><input value={cc} onChange={e=>{setCc(e.target.value);setFb(null);}} placeholder="?" style={{width:50}}
              onKeyDown={e=>e.key==='Enter'&&checkCoefs()}/>
            <button className="btn bg" onClick={checkCoefs}>✓ בדוק</button>
          </div>
          <Fb fb={fb}/>
        </>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ a={ex.eqA}, b={ex.eqB}, c={ex.eqC}</div>}
      </div>}

      {/* Step 4: Solve quadratic */}
      {pi>=3&&<div className={`step-card ${pi>3?'done':''}`}>
        <div className="step-label">שלב 4 — פתור את המשוואה הריבועית</div>
        {phase==='solve'?<>
          {ex.type==='none'?<>
            <p className="hint">חשב Δ = b² - 4ac</p>
            <div className="ans-row" style={{gap:12}}>
              <button className={`special-btn ${special==='none'?'active':''}`} onClick={()=>{setSpecial('none');setFb(null);}}>אין נקודות חיתוך (Δ {'<'} 0)</button>
              <button className="btn bg" onClick={checkXvals}>✓ בדוק</button>
            </div>
          </>:ex.type==='tangent'?<>
            <p className="hint">Δ = 0 — הישר משיק לפרבולה. מצא x</p>
            <div className="ans-row">
              <span>x =</span><input value={x1} onChange={e=>{setX1(e.target.value);setFb(null);}} placeholder="?" onKeyDown={e=>e.key==='Enter'&&checkXvals()}/>
              <button className="btn bg" onClick={checkXvals}>✓ בדוק</button>
            </div>
          </>:<>
            <p className="hint">מצא את שני ערכי x</p>
            <div className="ans-row">
              <span>x₁ =</span><input value={x1} onChange={e=>{setX1(e.target.value);setFb(null);}} placeholder="?"/>
              <span>x₂ =</span><input value={x2} onChange={e=>{setX2(e.target.value);setFb(null);}} placeholder="?" onKeyDown={e=>e.key==='Enter'&&checkXvals()}/>
              <button className="btn bg" onClick={checkXvals}>✓ בדוק</button>
            </div>
          </>}
          <Fb fb={fb}/>
        </>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>
          {ex.type==='none'?'✓ אין נקודות חיתוך':ex.type==='tangent'?`✓ x = ${ex.pts[0].x}`:`✓ x₁ = ${parseInt(x1)}, x₂ = ${parseInt(x2)}`}
        </div>}
      </div>}

      {/* Partial points reminder */}
      {pi>=4&&ex.type!=='none'&&phase!=='done'&&
        <div className="partial-pts">
          {ex.type==='tangent'
            ?<div className="partial-pt">({parseInt(x1)}, ?)</div>
            :<>{<div className="partial-pt">({parseInt(x1)}, ?)</div>}{<div className="partial-pt">({parseInt(x2)}, ?)</div>}</>}
        </div>}

      {/* Step 5: Choose equation */}
      {pi>=4&&ex.type!=='none'&&<div className={`step-card ${pi>4?'done':''}`}>
        <div className="step-label">שלב 5 — בחר משוואה להצבה</div>
        {phase==='chooseEq'?<>
          <p className="hint">בחר באיזו משוואה להציב את ערכי x</p>
          <div className="ans-row" style={{gap:12}}>
            <button className={`eq-choice ${chosenEq===1?'active':''}`} onClick={()=>{setChosenEq(1);setFb(null);}}>{fmtQuad(ex.pa,ex.pb,ex.pc)}</button>
            <button className={`eq-choice ${chosenEq===2?'active':''}`} onClick={()=>{setChosenEq(2);setFb(null);}}>{fmtLinear(ex.m,ex.n)}</button>
          </div>
          <div className="center" style={{marginTop:8}}>
            <button className="btn bg" disabled={!chosenEq} onClick={()=>{setPhase('findY');setFb(null);}}>✓ המשך</button>
          </div>
        </>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700,direction:'ltr'}}>✓ {chosenEq===1?fmtQuad(ex.pa,ex.pb,ex.pc):fmtLinear(ex.m,ex.n)}</div>}
      </div>}

      {/* Step 6: Find y */}
      {pi>=5&&ex.type!=='none'&&<div className={`step-card ${pi>5?'done':''}`}>
        <div className="step-label">שלב 6 — הצב ומצא y</div>
        <p className="hint" style={{direction:'ltr'}}>{chosenEq===1?fmtQuad(ex.pa,ex.pb,ex.pc):fmtLinear(ex.m,ex.n)}</p>
        {phase==='findY'?<>
          <div className="ans-row">
            {ex.type==='tangent'?<><span>y =</span><input value={y1} onChange={e=>{setY1(e.target.value);setFb(null);}} placeholder="?" onKeyDown={e=>e.key==='Enter'&&checkYvals()}/></>
            :<><span>y₁ =</span><input value={y1} onChange={e=>{setY1(e.target.value);setFb(null);}} placeholder="?"/>
              <span>y₂ =</span><input value={y2} onChange={e=>{setY2(e.target.value);setFb(null);}} placeholder="?" onKeyDown={e=>e.key==='Enter'&&checkYvals()}/></>}
            <button className="btn bg" onClick={checkYvals}>✓ בדוק</button>
          </div>
          <Fb fb={fb}/>
        </>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>
          {ex.type==='tangent'?`✓ y = ${ex.pts[0].y}`:`✓ y₁ = ${parseInt(y1)}, y₂ = ${parseInt(y2)}`}
        </div>}
      </div>}

      {/* Step 7: Write points */}
      {pi>=6&&ex.type!=='none'&&<div className={`step-card ${phase==='done'?'done':''}`}>
        <div className="step-label">שלב 7 — כתוב את נקודות החיתוך</div>
        {phase==='writePoint'?<>
          <div className="ans-row" style={{fontSize:16}}>
            <span>(</span>
            <input value={pt1x} onChange={e=>{setPt1x(e.target.value);setFb(null);}} placeholder="x" style={{width:45}}/>
            <span>,</span>
            <input value={pt1y} onChange={e=>{setPt1y(e.target.value);setFb(null);}} placeholder="y" style={{width:45}}/>
            <span>)</span>
            {ex.type==='two'&&<>
              <span style={{margin:'0 4px'}}>ו-</span>
              <span>(</span>
              <input value={pt2x} onChange={e=>{setPt2x(e.target.value);setFb(null);}} placeholder="x" style={{width:45}}/>
              <span>,</span>
              <input value={pt2y} onChange={e=>{setPt2y(e.target.value);setFb(null);}} placeholder="y" style={{width:45}} onKeyDown={e=>e.key==='Enter'&&checkPoints()}/>
              <span>)</span>
            </>}
            <button className="btn bg" onClick={checkPoints}>✓ בדוק</button>
          </div>
          <Fb fb={fb}/>
        </>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>
          {ex.type==='tangent'?`✓ (${ex.pts[0].x}, ${ex.pts[0].y})`:`✓ (${ex.pts[0].x}, ${ex.pts[0].y}) ו-(${ex.pts[1].x}, ${ex.pts[1].y})`}
        </div>}
      </div>}
    </div>

    {phase==='done'?<div className="banner">
      ✅ כל הכבוד!
      {ex.type==='none'?' הישר והפרבולה לא נחתכים':
       ex.type==='tangent'?` נקודת השקה: (${ex.pts[0].x}, ${ex.pts[0].y})`:
       ` נקודות חיתוך: (${ex.pts[0].x}, ${ex.pts[0].y}) ו-(${ex.pts[1].x}, ${ex.pts[1].y})`}
      <div style={{marginTop:12}}><button className="btn" style={{background:'#fff',color:'#16a34a',fontSize:17}} onClick={reset}>תרגיל חדש ↺</button></div>
    </div>:<div className="center" style={{marginTop:8}}><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>}
  </div>;
}

/* ═══════ Main App ═══════ */
function App(){
  const [ch,setCh]=useState(1);
  const labels=['ישר–ישר','ישר–פרבולה','פרבולה–פרבולה'];
  return <div>
    <div className="hdr">
      <div className="hdr-title">חיתוך בין פונקציות</div>
      <div className="ch-btns">
        {labels.map((l,i)=><button key={i} className={`ch-btn ${ch===i+1?'active':''}`} onClick={()=>setCh(i+1)}>{i+1}. {l}</button>)}
      </div>
    </div>
    {ch===1?<GeoHost key="c1" Base={Ch1} list={IX_MORE[1]}/>:ch===2?<GeoHost key="c2" Base={Ch2} list={IX_MORE[2]}/>:<NewChapter ch={twoParabolas} extra={IX_EXTRA3}/>}
  </div>;
}


// ===== END ORIGINAL =====
export default App;
