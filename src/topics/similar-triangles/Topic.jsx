'use client';
/* eslint-disable */
// Topic code by Sulaiman, copied unchanged from public/classic/similar-triangles.html
// (tools/verify-logic.py proves it). Added: these lines + the export at the end.
// Removed: the old ReactDOM.createRoot(...).render(<App/>) line.
import React from 'react';
import ReactDOM from 'react-dom';
// EqBox (2026-12-07): the written "?" proportion is then solved in the shared tool (SolveEqStep).
import EqBox from '@/components/eqbox/EqBox';
import { eqFromQ, EQX_HINT } from '@/lib/eq-from-q';
// ===== BEGIN ORIGINAL =====

const {useState} = React;

/* ═══════════════════ Utilities ═══════════════════ */
function randInt(a,b){return a+Math.floor(Math.random()*(b-a+1));}
function pick(arr){return arr[randInt(0,arr.length-1)];}
const RATIO_PAIRS=[[1,2],[2,3],[3,4]];
function pickRatioPair(){ return pick(RATIO_PAIRS); }
const UNIT_TRIS=[[3,4,5],[2,3,4],[4,5,6],[3,5,6],[2,2,3],[4,4,5],[3,3,2],[5,6,7]];
function pickUnitTri(){ return pick(UNIT_TRIS); }
const PY_TRIPLES=[[3,4,5],[6,8,10],[5,12,13],[9,12,15],[8,15,17]];
function pickTriple(){ const t=pick(PY_TRIPLES); return Math.random()<0.5?[t[0],t[1],t[2]]:[t[1],t[0],t[2]]; }

function parseRatio(text){
  const s=String(text).trim().replace(/\s+/g,'');
  let m=s.match(/^(\d+(?:\.\d+)?)[:\/](\d+(?:\.\d+)?)$/);
  if(m) return [parseFloat(m[1]),parseFloat(m[2])];
  const v=parseFloat(s);
  if(!isNaN(v)&&s!=='') return [v,1];
  return null;
}
function ratioCrossMatches(text,p,q){
  const r=parseRatio(text); if(!r) return false;
  const [a,b]=r; if(b===0) return false;
  return Math.abs(a*q-b*p)<1e-6;
}
function ratioValueMatches(text,num,den){
  const r=parseRatio(text); if(!r) return false;
  const [a,b]=r; if(b===0) return false;
  const target=num/den, val=a/b;
  return Math.abs(val-target) < Math.max(0.01, Math.abs(target)*0.02);
}

/* ═══════════════════ Equation-check helpers (proportion with '?') ═══════════════════ */
function safeEvalExpr(expr){
  if(!/^[0-9+\-*/().\s]+$/.test(expr)) return NaN;
  try{ const v=Function('"use strict";return ('+expr+')')(); return typeof v==='number'&&isFinite(v)?v:NaN; }
  catch(e){ return NaN; }
}
function numsInExpr(expr){ return (expr.match(/\d+(?:\.\d+)?/g)||[]).map(Number); }
function checkEquation(text, unknownVal, requiredNums){
  const raw=String(text).trim();
  if((raw.match(/\?/g)||[]).length!==1 || (raw.match(/=/g)||[]).length!==1) return false;
  const filled=raw.replace('?', String(unknownVal));
  const parts=filled.split('=');
  const lv=safeEvalExpr(parts[0]), rv=safeEvalExpr(parts[1]);
  if(isNaN(lv)||isNaN(rv)||Math.abs(lv-rv)>1e-6) return false;
  const nums=numsInExpr(raw.replace('?',''));
  return requiredNums.every(r=>nums.some(n=>Math.abs(n-r)<1e-9));
}

/* ═══════════════════ Feedback ═══════════════════ */
function Fb({fb}){
  if(!fb) return null;
  return fb==='ok'?<div className="fb ok">✓ נכון!</div>:<div className="fb err">✗ לא נכון, נסה שוב.</div>;
}

/* ═══════════════════ Geometry: angle arc ═══════════════════ */
function angleArcAtVertex(vx,vy,p1,p2,radius){
  const a1=Math.atan2(p1.y-vy,p1.x-vx);
  const a2=Math.atan2(p2.y-vy,p2.x-vx);
  let start=a1,end=a2;
  let diff=(end-start+2*Math.PI)%(2*Math.PI);
  if(diff>Math.PI){const t=start;start=end;end=t;diff=2*Math.PI-diff;}
  const sx=vx+radius*Math.cos(start),sy=vy+radius*Math.sin(start);
  const ex=vx+radius*Math.cos(end),ey=vy+radius*Math.sin(end);
  const large=diff>Math.PI?1:0;
  return{path:`M${sx},${sy}A${radius},${radius} 0 ${large} 1 ${ex},${ey}`, midAngle:start+diff/2};
}
function RightMark({v,prev,next,active}){
  const a1=Math.atan2(prev.y-v.y,prev.x-v.x), a2=Math.atan2(next.y-v.y,next.x-v.x);
  const s=13;
  const p1x=v.x+s*Math.cos(a1),p1y=v.y+s*Math.sin(a1);
  const p2x=v.x+s*Math.cos(a2),p2y=v.y+s*Math.sin(a2);
  const p3x=p1x+(p2x-v.x), p3y=p1y+(p2y-v.y);
  return <polyline points={`${p1x},${p1y} ${p3x},${p3y} ${p2x},${p2y}`} fill="none" stroke={active?'#c2410c':'#94a3b8'} strokeWidth={active?3:1.5}/>;
}

/* ═══════════════════ Generic single-triangle diagram ═══════════════════ */
function Tri({verts, order, sideLabels={}, angleLabels={}, angleGroup={}, rightAngleAt=null,
  activeAngles, activeSides, onSide, onAngle, size=220}){
  activeAngles = activeAngles || new Set();
  activeSides = activeSides || new Set();
  const pts=order.map(k=>verts[k]);
  const cx=pts.reduce((s,p)=>s+p.x,0)/3, cy=pts.reduce((s,p)=>s+p.y,0)/3;
  const sides=order.map((k,i)=>({id:k+order[(i+1)%3], a:verts[k], b:verts[order[(i+1)%3]]}));
  return (
    <svg viewBox="0 0 260 210" style={{width:'100%',maxWidth:size,height:'auto',direction:'ltr'}}>
      <polygon points={pts.map(p=>`${p.x},${p.y}`).join(' ')} fill="#fff7ed" stroke="none"/>
      {sides.map(s=>{
        const midx=(s.a.x+s.b.x)/2, midy=(s.a.y+s.b.y)/2;
        const dx=s.b.x-s.a.x, dy=s.b.y-s.a.y, len=Math.hypot(dx,dy)||1;
        const ux=dx/len, uy=dy/len;
        const outSign=((midx-cx)*(-uy)+(midy-cy)*(ux))>=0?1:-1;
        const nx=-uy*outSign, ny=ux*outSign;
        const active=activeSides.has(s.id);
        return <g key={s.id} style={{cursor:onSide?'pointer':'default'}} onClick={()=>onSide&&onSide(s.id)}>
          <line x1={s.a.x} y1={s.a.y} x2={s.b.x} y2={s.b.y} stroke={active?'#c2410c':'#334155'} strokeWidth={active?4:2.5}/>
          <line x1={s.a.x} y1={s.a.y} x2={s.b.x} y2={s.b.y} stroke="transparent" strokeWidth={16}/>
          {sideLabels[s.id]!=null&&<text x={midx+nx*16} y={midy+ny*16+4} textAnchor="middle" fontSize="13" fontWeight="700" fill={active?'#c2410c':'#334155'}>{sideLabels[s.id]}</text>}
        </g>;
      })}
      {order.map((k,i)=>{
        const v=verts[k];
        const prev=verts[order[(i-1+3)%3]], next=verts[order[(i+1)%3]];
        const active=activeAngles.has(k);
        const isRight=rightAngleAt===k;
        const group=angleGroup[k]||0;
        const arcRef=angleArcAtVertex(v.x,v.y,prev,next,20);
        const bis=arcRef.midAngle;
        // push the value far enough along the angle's middle that it clears both sides
        const lblW=String(angleLabels[k]??'').length*7.2, halfA=Math.abs(Math.atan2(Math.sin(Math.atan2(prev.y-v.y,prev.x-v.x)-Math.atan2(next.y-v.y,next.x-v.x)),Math.cos(Math.atan2(prev.y-v.y,prev.x-v.x)-Math.atan2(next.y-v.y,next.x-v.x))))/2;
        const inD=Math.max(32,(Math.max(lblW/2,7)+4)/Math.max(Math.sin(halfA),0.2));
        const inX=v.x+inD*Math.cos(bis), inY=v.y+inD*Math.sin(bis)+4;
        const outX=v.x-17*Math.cos(bis), outY=v.y-17*Math.sin(bis)+4;
        return <g key={k} style={{cursor:onAngle?'pointer':'default'}} onClick={()=>onAngle&&onAngle(k)}>
          <circle cx={v.x} cy={v.y} r={24} fill="transparent"/>
          {isRight? <RightMark v={v} prev={prev} next={next} active={active}/>
            : group>0 ? Array.from({length:group}).map((_,gi)=>{
                const r=15+gi*5;
                const arc=angleArcAtVertex(v.x,v.y,prev,next,r);
                return <path key={gi} d={arc.path} fill="none" stroke={active?'#c2410c':'#b45309'} strokeWidth={2}/>;
              })
            : <path d={arcRef.path} fill="none" stroke={active?'#c2410c':'#94a3b8'} strokeWidth={active?3:1.5}/>}
          {angleLabels[k]!=null&&<text x={inX} y={inY} textAnchor="middle" fontSize="12" fontWeight="700" fill={active?'#c2410c':'#78350f'}>{angleLabels[k]}</text>}
          <text x={outX} y={outY} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e293b">{k}</text>
        </g>;
      })}
    </svg>
  );
}

/* ═══════════════════ Similarity criteria reference box ═══════════════════ */
function CriteriaInfo(){
  return <div className="info-box">
    <b>שני תנאי דמיון עיקריים:</b><br/>
    <b>ז&quot;ז</b> — שתי זוויות שוות בשני המשולשים.&nbsp;&nbsp;
    <b>צ&quot;צ</b> — שני זוגות (או יותר) של צלעות מתאימות פרופורציוניות, ביחס שווה.
  </div>;
}

/* ═══════════════════ Reusable step widgets ═══════════════════ */
function ChoiceStep({options, correct, onDone, hint}){
  const [choice,setChoice]=useState(null);
  const [fb,setFb]=useState(null);
  const check=()=>{
    if(choice===correct){ setFb('ok'); setTimeout(onDone,500); }
    else setFb('err');
  };
  return <>
    {hint&&<p className="hint">{hint}</p>}
    <div className="choice-row">
      {options.map(o=>(
        <button key={o.key} className={`choice-btn ${choice===o.key?'active':''}`}
          onClick={()=>{setChoice(o.key);setFb(null);}}>{o.label}</button>
      ))}
    </div>
    <div className="center"><button className="btn bg" disabled={!choice} onClick={check}>✓ בדוק</button></div>
    <Fb fb={fb}/>
  </>;
}

function RatioStep({p,q,onDone,hint}){
  const [val,setVal]=useState('');
  const [fb,setFb]=useState(null);
  const check=()=>{
    if(ratioCrossMatches(val,p,q)){ setFb('ok'); setTimeout(onDone,500); }
    else setFb('err');
  };
  return <>
    {hint&&<p className="hint">{hint}</p>}
    <div className="ans-row">
      <input value={val} onChange={e=>{setVal(e.target.value);setFb(null);}}
        onKeyDown={e=>e.key==='Enter'&&check()} placeholder="לדוגמה 2:3" style={{width:110}}/>
      <button className="btn bg" onClick={check}>✓ בדוק</button>
    </div>
    <Fb fb={fb}/>
  </>;
}

function NumAnswerStep({label,unit,answer,onDone}){
  const [val,setVal]=useState('');
  const [fb,setFb]=useState(null);
  const check=()=>{
    const v=parseFloat(val);
    if(!isNaN(v)&&Math.abs(v-answer)<1e-6){ setFb('ok'); setTimeout(onDone,500); }
    else setFb('err');
  };
  return <>
    <div className="ans-row">
      <span>{label}</span>
      <input value={val} onChange={e=>{setVal(e.target.value);setFb(null);}}
        onKeyDown={e=>e.key==='Enter'&&check()}/>
      {unit&&<span>{unit}</span>}
      <button className="btn bg" onClick={check}>✓ בדוק</button>
    </div>
    <Fb fb={fb}/>
  </>;
}

function EquationStep({answer,requiredNums,onDone,hint}){
  const [val,setVal]=useState('');
  const [fb,setFb]=useState(null);
  const check=()=>{
    if(checkEquation(val,answer,requiredNums)){ setFb('ok'); setTimeout(()=>onDone(val),500); }
    else setFb('err');
  };
  return <>
    <p className="hint">{hint||'כתוב פרופורציה עם ? במקום הצלע החסרה (למשל: 4/6=10/?)'}</p>
    <div className="ans-row">
      <input value={val} onChange={e=>{setVal(e.target.value);setFb(null);}}
        onKeyDown={e=>e.key==='Enter'&&check()} style={{width:170,direction:'ltr'}}/>
      <button className="btn bg" onClick={check}>✓ בדוק</button>
    </div>
    <Fb fb={fb}/>
  </>;
}

/* the proportion the student wrote, solved in the shared EqBox (x in place of the ?) */
function SolveEqStep({text,answer,fallback,onDone}){
  const eq=eqFromQ(text,answer,fallback,{keep:true});
  const solved=(r)=>{ if(r&&r.kind==='value'&&Math.abs(r.value-answer)<1e-6) setTimeout(onDone,500); };
  return <EqBox key={eq} equation={eq} cross bare tone="topic" hint={EQX_HINT} onSolved={solved}/>;
}

/* ══════════════════════════════════════════════════════════════════
   CHAPTER 1 — Identifying similarity
   ══════════════════════════════════════════════════════════════════ */
const T1_VERTS={A:{x:130,y:20},B:{x:30,y:190},C:{x:230,y:190}};
const T1_ORDER=['A','B','C'];
const T2_VERTS={D:{x:110,y:30},E:{x:20,y:160},F:{x:200,y:160}};
const T2_ORDER=['D','E','F'];
/* angles audit 2026-12-11: a triangle drawn true to its angles (top, bottom-left, bottom-right),
   fitted into the box {x0,y0,x1,y1} with its base on the bottom line */
function vertsFromAngles(order,ang,box){
  const [t,l,r]=order, R=Math.PI/180;
  const side=Math.sin(ang[r]*R)/Math.sin(ang[t]*R);            // |left→top| when the base is 1
  const raw={[l]:[0,0],[r]:[1,0],[t]:[side*Math.cos(ang[l]*R),side*Math.sin(ang[l]*R)]};
  const xs=order.map(k=>raw[k][0]), minx=Math.min(...xs), w=Math.max(...xs)-minx, h=raw[t][1];
  const s=Math.min((box.x1-box.x0)/w,(box.y1-box.y0)/h), dx=box.x0+((box.x1-box.x0)-w*s)/2;
  const out={}; order.forEach(k=>{out[k]={x:dx+(raw[k][0]-minx)*s, y:box.y1-raw[k][1]*s};});
  return out;
}

function genCh1A(){
  const angleSets=[[40,60],[30,80],[50,60],[35,95],[45,85],[35,40],[55,65],[30,100],[70,40],[25,65],[60,80]];
  let a,b,c;
  for(;;){ [a,b]=pick(angleSets); c=180-a-b; if(c>=10&&c<=140) break; }
  const t1angles={A:a,B:b,C:c};
  const t1keys=['A','B','C'];
  const vals=[a,b,c];
  const perms=[['D','E','F'],['E','F','D'],['F','D','E'],['D','F','E'],['F','E','D'],['E','D','F']];
  const perm=pick(perms);
  const hiddenPos=randInt(0,2);
  const t2angles={};
  perm.forEach((k,i)=>{ t2angles[k]= i===hiddenPos? null : vals[i]; });
  const pairs=[];
  perm.forEach((k,i)=>{ if(i!==hiddenPos) pairs.push([t1keys[i],k]); });
  const expected=new Set(); pairs.forEach(pr=>{expected.add(pr[0]);expected.add(pr[1]);});
  return {t1angles,t2angles,pairs,expected};
}

function genCh1Sides(similar){
  const [x,y,z]=pickUnitTri();
  const [p,q]=pickRatioPair();
  let s1=[p*x,p*y,p*z];
  let s2=[q*x,q*y,q*z];
  if(!similar){
    const idx=randInt(0,2);
    const delta=pick([1,-1,2,-2]);
    s2=[...s2]; s2[idx]=Math.max(1,s2[idx]+delta);
    if(Math.abs(s2[idx]*p - [p*x,p*y,p*z][idx]*q)<1e-9) s2[idx]+=1;
  }
  return {s1,s2,ratio:[p,q],similar};
}
const SIDE_PAIR_NAMES=[['AB','DE'],['BC','EF'],['CA','FD']];

/* Merged: each "תרגיל חדש" randomly gives an angle-based (ז"ז) or side-based (צ"צ) case */
function genCh1Identify(){
  const mode = Math.random()<0.5 ? 'angle' : 'side';
  return mode==='angle' ? {mode, ...genCh1A()} : {mode, ...genCh1Sides(true)};
}

function Ch1Identify(){
  const [data,setData]=useState(()=>genCh1Identify());
  const [phase,setPhase]=useState(0);
  const [selected,setSelected]=useState(new Set());
  const [revealed,setRevealed]=useState(false);
  const [ratios,setRatios]=useState(['','','']);
  const [fb,setFb]=useState(null);
  const reset=()=>{setData(genCh1Identify());setPhase(0);setSelected(new Set());setRevealed(false);setRatios(['','','']);setFb(null);};

  const toggle=(id)=>{ if(phase!==0) return; setFb(null); setSelected(s=>{const n=new Set(s); n.has(id)?n.delete(id):n.add(id); return n;}); };
  const checkAngles=()=>{
    const exp=data.expected;
    const ok=exp.size===selected.size && [...exp].every(id=>selected.has(id));
    if(ok){ setFb('ok'); setRevealed(true); setTimeout(()=>{setPhase(1);setFb(null);},700); }
    else setFb('err');
  };
  const checkRatios=()=>{
    const ok=[0,1,2].every(i=>ratioValueMatches(ratios[i], data.s1[i], data.s2[i]));
    if(ok){ setFb('ok'); setTimeout(()=>{setPhase(1);setFb(null);},500); } else setFb('err');
  };

  if(data.mode==='angle'){
    const t1Labels={}; T1_ORDER.forEach(k=>{ t1Labels[k]=data.t1angles[k]+'°'; });
    const t2Labels={}; T2_ORDER.forEach(k=>{ t2Labels[k]=data.t2angles[k]==null?'?':data.t2angles[k]+'°'; });
    const t2full={}; T2_ORDER.forEach(k=>{ t2full[k]=data.t2angles[k]==null?180-T2_ORDER.reduce((s,o)=>s+(data.t2angles[o]||0),0):data.t2angles[k]; });
    const v1=vertsFromAngles(T1_ORDER,data.t1angles,{x0:30,y0:20,x1:230,y1:190});
    const v2=vertsFromAngles(T2_ORDER,t2full,{x0:20,y0:30,x1:200,y1:160});
    const r1=T1_ORDER.find(k=>data.t1angles[k]===90)||null, r2=T2_ORDER.find(k=>t2full[k]===90)||null;
    const grp1={},grp2={};
    data.pairs.forEach((pr,gi)=>{ grp1[pr[0]]=gi+1; grp2[pr[1]]=gi+1; });
    const t1Active=new Set([...selected].filter(id=>T1_ORDER.includes(id)));
    const t2Active=new Set([...selected].filter(id=>T2_ORDER.includes(id)));
    return <div className="content">
      <CriteriaInfo/>
      <div className="card">
        <div className="card-t">זיהוי דמיון — לפי זוויות</div>
        <div className="tri-row">
          <div className="tri-wrap"><Tri verts={v1} order={T1_ORDER} angleLabels={t1Labels} rightAngleAt={r1}
            angleGroup={revealed?grp1:{}} activeAngles={t1Active} onAngle={toggle}/><b>משולש ABC</b></div>
          <div className="tri-wrap"><Tri verts={v2} order={T2_ORDER} angleLabels={t2Labels} rightAngleAt={r2}
            angleGroup={revealed?grp2:{}} activeAngles={t2Active}
            onAngle={id=>data.t2angles[id]!=null&&toggle(id)}/><b>משולש DEF</b></div>
        </div>
        {phase===0&&<>
          <p className="hint">לחץ על כל זוג זוויות שוות בשני המשולשים (בחר זווית אחת מכל משולש בכל זוג)</p>
          <div className="center"><button className="btn bg" onClick={checkAngles}>✓ בדוק</button></div>
          <Fb fb={fb}/>
        </>}
        {phase>=1&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ זוגות הזוויות השוות נמצאו</div></div>}
        {phase===1&&<div className="step-card">
          <div className="step-label">על פי איזה תנאי המשולשים דומים?</div>
          <ChoiceStep options={[{key:'zz',label:'ז"ז'},{key:'cc',label:'צ"צ'}]} correct="zz" onDone={()=>setPhase(2)}/>
        </div>}
        {phase>=2&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ דומים על פי ז&quot;ז</div></div>}
        <div className="center" style={{marginTop:10}}><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>
      </div>
    </div>;
  }

  const t1Labels={AB:data.s1[0],BC:data.s1[1],CA:data.s1[2]};
  const t2Labels={DE:data.s2[0],EF:data.s2[1],FD:data.s2[2]};
  return <div className="content">
    <CriteriaInfo/>
    <div className="card">
      <div className="card-t">זיהוי דמיון — לפי צלעות</div>
      <div className="tri-row">
        <div className="tri-wrap"><Tri verts={T1_VERTS} order={T1_ORDER} sideLabels={t1Labels}/><b>משולש ABC</b></div>
        <div className="tri-wrap"><Tri verts={T2_VERTS} order={T2_ORDER} sideLabels={t2Labels}/><b>משולש DEF</b></div>
      </div>
      {phase===0&&<div className="step-card">
        <div className="step-label">חשב את היחס בין כל זוג צלעות מתאימות</div>
        <div className="ans-row" style={{flexDirection:'column',gap:10}}>
          {SIDE_PAIR_NAMES.map((pr,i)=>(
            <div key={i} className="ans-row" style={{margin:0}}>
              <span>{pr[0]} : {pr[1]} =</span>
              <input value={ratios[i]} onChange={e=>{const n=[...ratios];n[i]=e.target.value;setRatios(n);setFb(null);}} style={{width:90}}/>
            </div>
          ))}
        </div>
        <div className="center"><button className="btn bg" onClick={checkRatios}>✓ בדוק</button></div>
        <Fb fb={fb}/>
      </div>}
      {phase>=1&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ היחסים חושבו</div></div>}
      {phase===1&&<div className="step-card">
        <ChoiceStep hint="האם המשולשים דומים?" options={[{key:'yes',label:'כן'},{key:'no',label:'לא'}]} correct="yes" onDone={()=>setPhase(2)}/>
      </div>}
      {phase>=2&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ המשולשים דומים</div></div>}
      {phase===2&&<div className="step-card">
        <ChoiceStep hint="על פי איזה תנאי?" options={[{key:'zz',label:'ז"ז'},{key:'cc',label:'צ"צ'}]} correct="cc" onDone={()=>setPhase(3)}/>
      </div>}
      {phase>=3&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ דומים על פי צ&quot;צ</div></div>}
      <div className="center" style={{marginTop:10}}><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>
    </div>
  </div>;
}

function Ch1TypeC(){
  const [data,setData]=useState(()=>genCh1Sides(false));
  const [phase,setPhase]=useState(0);
  const [ratios,setRatios]=useState(['','','']);
  const [fb,setFb]=useState(null);
  const reset=()=>{setData(genCh1Sides(false));setPhase(0);setRatios(['','','']);setFb(null);};
  const checkRatios=()=>{
    const ok=[0,1,2].every(i=>ratioValueMatches(ratios[i], data.s1[i], data.s2[i]));
    if(ok){ setFb('ok'); setTimeout(()=>{setPhase(1);setFb(null);},500); } else setFb('err');
  };
  const t1Labels={AB:data.s1[0],BC:data.s1[1],CA:data.s1[2]};
  const t2Labels={DE:data.s2[0],EF:data.s2[1],FD:data.s2[2]};
  return <div className="content">
    <CriteriaInfo/>
    <div className="card">
      <div className="card-t">סוג ג׳ — האם דומים?</div>
      <div className="tri-row">
        <div className="tri-wrap"><Tri verts={T1_VERTS} order={T1_ORDER} sideLabels={t1Labels}/><b>משולש ABC</b></div>
        <div className="tri-wrap"><Tri verts={T2_VERTS} order={T2_ORDER} sideLabels={t2Labels}/><b>משולש DEF</b></div>
      </div>
      {phase===0&&<div className="step-card">
        <div className="step-label">חשב את היחס בין כל זוג צלעות מתאימות</div>
        <div className="ans-row" style={{flexDirection:'column',gap:10}}>
          {SIDE_PAIR_NAMES.map((pr,i)=>(
            <div key={i} className="ans-row" style={{margin:0}}>
              <span>{pr[0]} : {pr[1]} =</span>
              <input value={ratios[i]} onChange={e=>{const n=[...ratios];n[i]=e.target.value;setRatios(n);setFb(null);}} style={{width:90}}/>
            </div>
          ))}
        </div>
        <div className="center"><button className="btn bg" onClick={checkRatios}>✓ בדוק</button></div>
        <Fb fb={fb}/>
      </div>}
      {phase>=1&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ היחסים חושבו</div></div>}
      {phase===1&&<div className="step-card">
        <ChoiceStep hint="האם המשולשים דומים?" options={[{key:'yes',label:'כן'},{key:'no',label:'לא'}]} correct="no" onDone={()=>setPhase(2)}/>
      </div>}
      {phase>=2&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ המשולשים אינם דומים</div></div>}
      {phase===2&&<div className="step-card">
        <ChoiceStep hint="מדוע הם אינם דומים?"
          options={[{key:'angles',label:'הזוויות המתאימות אינן שוות'},{key:'sides',label:'היחסים בין הצלעות המתאימות אינם שווים'}]}
          correct="sides" onDone={()=>setPhase(3)}/>
      </div>}
      {phase>=3&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ נכון — אין יחס דמיון קבוע</div></div>}
      <div className="center" style={{marginTop:10}}><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>
    </div>
  </div>;
}

function Ch1(){
  const [sub,setSub]=useState('id');
  return <div className="content">
    <div className="sub-tabs">
      <button className={`sub-tab ${sub==='id'?'active':''}`} onClick={()=>setSub('id')}>זיהוי דמיון (זוויות / צלעות)</button>
      <button className={`sub-tab ${sub==='c'?'active':''}`} onClick={()=>setSub('c')}>לא דומים</button>
    </div>
    {sub==='id'&&<Ch1Identify key="id"/>}
    {sub==='c'&&<Ch1TypeC key="c"/>}
  </div>;
}

/* ══════════════════════════════════════════════════════════════════
   CHAPTER 2 — Ratio & missing side
   ══════════════════════════════════════════════════════════════════ */
function Ch2TypeA(){
  const [data,setData]=useState(()=>genCh1Sides(true));
  const [phase,setPhase]=useState(0);
  const [fb,setFb]=useState(null);
  const reset=()=>{setData(genCh1Sides(true));setPhase(0);setFb(null);};
  const t1Labels={AB:data.s1[0],BC:data.s1[1],CA:data.s1[2]};
  const t2Labels={DE:data.s2[0],EF:data.s2[1],FD:data.s2[2]};
  return <div className="content">
    <CriteriaInfo/>
    <div className="card">
      <div className="card-t">סוג א׳ — מציאת יחס הדמיון</div>
      <div className="tri-row">
        <div className="tri-wrap"><Tri verts={T1_VERTS} order={T1_ORDER} sideLabels={t1Labels}/><b>משולש ABC</b></div>
        <div className="tri-wrap"><Tri verts={T2_VERTS} order={T2_ORDER} sideLabels={t2Labels}/><b>משולש DEF</b></div>
      </div>
      <div className="given-box">משולש ABC דומה למשולש DEF (AB↔DE, BC↔EF, CA↔FD)</div>
      {phase===0&&<div className="step-card">
        <div className="step-label">שלב 1 — מצא את יחס הדמיון AB : DE</div>
        <RatioStep p={data.s1[0]} q={data.s2[0]} onDone={()=>setPhase(1)}/>
      </div>}
      {phase>=1&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ יחס הדמיון נמצא</div></div>}
      {phase===1&&<div className="step-card">
        <div className="step-label">שלב 2 — אמת: מהו היחס BC : EF?</div>
        <RatioStep p={data.s1[1]} q={data.s2[1]} onDone={()=>setPhase(2)}/>
      </div>}
      {phase>=2&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ אומת</div></div>}
      {phase===2&&<div className="step-card">
        <div className="step-label">שלב 3 — אמת: מהו היחס CA : FD?</div>
        <RatioStep p={data.s1[2]} q={data.s2[2]} onDone={()=>setPhase(3)}/>
      </div>}
      {phase>=3&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ היחס עקבי בכל הצלעות!</div></div>}
      <div className="center" style={{marginTop:10}}><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>
    </div>
  </div>;
}

function genCh2B(){
  const [x,y,z]=pickUnitTri();
  const [p,q]=pickRatioPair();
  const s1=[p*x,p*y,p*z];
  const s2=[q*x,q*y,q*z];
  return {s1,s2,ratio:[p,q]};
}

function Ch2TypeB(){
  const [data,setData]=useState(()=>genCh2B());
  const [phase,setPhase]=useState(0);
  const [eqText,setEqText]=useState('');
  const reset=()=>{setData(genCh2B());setPhase(0);setEqText('');};
  const t1Labels={AB:data.s1[0],BC:data.s1[1],CA:data.s1[2]};
  const t2Labels={DE:data.s2[0],EF:data.s2[1],FD:'?'};
  return <div className="content">
    <CriteriaInfo/>
    <div className="card">
      <div className="card-t">סוג ב׳ — מציאת צלע חסרה</div>
      <div className="tri-row">
        <div className="tri-wrap"><Tri verts={T1_VERTS} order={T1_ORDER} sideLabels={t1Labels}/><b>משולש ABC</b></div>
        <div className="tri-wrap"><Tri verts={T2_VERTS} order={T2_ORDER} sideLabels={t2Labels}/><b>משולש DEF</b></div>
      </div>
      <div className="given-box">משולש ABC דומה למשולש DEF (AB↔DE, BC↔EF, CA↔FD). מצא את FD.</div>
      {phase===0&&<div className="step-card">
        <div className="step-label">שלב 1 — מצא את יחס הדמיון AB : DE</div>
        <RatioStep p={data.s1[0]} q={data.s2[0]} onDone={()=>setPhase(1)}/>
      </div>}
      {phase>=1&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ יחס הדמיון נמצא</div></div>}
      {phase===1&&<div className="step-card">
        <div className="step-label">שלב 2 — כתוב פרופורציה למציאת FD</div>
        <EquationStep answer={data.s2[2]} requiredNums={[data.s1[0],data.s2[0],data.s1[2]]}
          hint={`השתמש בערכים AB=${data.s1[0]}, DE=${data.s2[0]}, CA=${data.s1[2]} וב-? במקום FD`}
          onDone={(t)=>{setEqText(t);setPhase(2);}}/>
      </div>}
      {phase>=2&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ הפרופורציה נכתבה</div></div>}
      {phase>=2&&<div className="step-card">
        <div className="step-label">שלב 3 — פתור ומצא את FD</div>
        <SolveEqStep text={eqText} answer={data.s2[2]} fallback={`${data.s1[0]}/${data.s2[0]}=${data.s1[2]}/x`} onDone={()=>setPhase(3)}/>
      </div>}
      {phase>=3&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ FD = {data.s2[2]}</div></div>}
      <div className="center" style={{marginTop:10}}><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>
    </div>
  </div>;
}

function Ch2(){
  const [sub,setSub]=useState('a');
  return <div className="content">
    <div className="sub-tabs">
      <button className={`sub-tab ${sub==='a'?'active':''}`} onClick={()=>setSub('a')}>סוג א׳ — יחס דמיון</button>
      <button className={`sub-tab ${sub==='b'?'active':''}`} onClick={()=>setSub('b')}>סוג ב׳ — צלע חסרה</button>
    </div>
    {sub==='a'&&<Ch2TypeA key="a"/>}
    {sub==='b'&&<Ch2TypeB key="b"/>}
  </div>;
}

/* ══════════════════════════════════════════════════════════════════
   CHAPTER 3 — Similar triangles within shapes
   ══════════════════════════════════════════════════════════════════ */

/* ---- Case A: line parallel to base ---- */
const CA_A={x:130,y:20}, CA_B={x:30,y:190}, CA_C={x:230,y:190};
const CA_D={x:CA_A.x+0.55*(CA_B.x-CA_A.x), y:CA_A.y+0.55*(CA_B.y-CA_A.y)};
const CA_E={x:CA_A.x+0.55*(CA_C.x-CA_A.x), y:CA_A.y+0.55*(CA_C.y-CA_A.y)};

function CaseADiagram({activeAngles, onAngle, sideLabels}){
  activeAngles=activeAngles||new Set();
  const mk=(v,prev,next,id)=>{
    const active=activeAngles.has(id);
    const arc=angleArcAtVertex(v.x,v.y,prev,next,20);
    return <g key={id} style={{cursor:onAngle?'pointer':'default'}} onClick={()=>onAngle&&onAngle(id)}>
      <circle cx={v.x} cy={v.y} r={22} fill="transparent"/>
      <path d={arc.path} fill="none" stroke={active?'#c2410c':'#94a3b8'} strokeWidth={active?3:1.5}/>
    </g>;
  };
  const midLabel=(P,Q,text)=>{
    if(text==null) return null;
    const mx=(P.x+Q.x)/2, my=(P.y+Q.y)/2;
    const dx=Q.x-P.x, dy=Q.y-P.y, len=Math.hypot(dx,dy)||1;
    const nx=-dy/len*14, ny=dx/len*14;
    return <text x={mx+nx} y={my+ny+4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155">{text}</text>;
  };
  return (
    <svg viewBox="0 0 260 210" style={{width:'100%',maxWidth:260,height:'auto',direction:'ltr'}}>
      <polygon points={`${CA_A.x},${CA_A.y} ${CA_B.x},${CA_B.y} ${CA_C.x},${CA_C.y}`} fill="#fff7ed" stroke="#334155" strokeWidth="2.5"/>
      <polygon points={`${CA_A.x},${CA_A.y} ${CA_D.x},${CA_D.y} ${CA_E.x},${CA_E.y}`} fill="#fed7aa" stroke="none" opacity="0.6"/>
      <line x1={CA_D.x} y1={CA_D.y} x2={CA_E.x} y2={CA_E.y} stroke="#c2410c" strokeWidth="2.5"/>
      <circle cx={CA_D.x} cy={CA_D.y} r="3.5" fill="#334155"/>
      <circle cx={CA_E.x} cy={CA_E.y} r="3.5" fill="#334155"/>
      {midLabel(CA_A,CA_D,sideLabels.AD)}
      {midLabel(CA_D,CA_B,sideLabels.DB)}
      {midLabel(CA_A,CA_E,sideLabels.AE)}
      {midLabel(CA_E,CA_C,sideLabels.EC)}
      {midLabel(CA_B,CA_C,sideLabels.BC)}
      {midLabel(CA_D,CA_E,sideLabels.DE)}
      {mk(CA_D,CA_A,CA_E,'D')}
      {mk(CA_B,CA_A,CA_C,'B')}
      {mk(CA_E,CA_A,CA_D,'E')}
      {mk(CA_C,CA_A,CA_B,'C')}
      <text x={CA_A.x} y={CA_A.y-10} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e293b">A</text>
      <text x={CA_B.x-14} y={CA_B.y+16} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e293b">B</text>
      <text x={CA_C.x+14} y={CA_C.y+16} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e293b">C</text>
      <text x={CA_D.x-16} y={CA_D.y-2} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e293b">D</text>
      <text x={CA_E.x+16} y={CA_E.y-2} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e293b">E</text>
    </svg>
  );
}

function genCh3A(){
  const [p,q]=pickRatioPair();
  const u=randInt(2,6), v=randInt(2,6), w=randInt(2,6);
  const AD=p*u, DB=q*u, AB=(p+q)*u;
  const AE=p*v, EC=q*v, AC=(p+q)*v;
  const BC=(p+q)*w, DE=p*w;
  return {p,q,AD,DB,AB,AE,EC,AC,BC,DE};
}

function Ch3CaseA(){
  const [data,setData]=useState(()=>genCh3A());
  const [phase,setPhase]=useState(0);
  const [selected,setSelected]=useState(new Set());
  const [fb,setFb]=useState(null);
  const [revealed,setRevealed]=useState(false);
  const [eqText,setEqText]=useState('');
  const reset=()=>{setData(genCh3A());setPhase(0);setSelected(new Set());setFb(null);setRevealed(false);setEqText('');};
  const expected=new Set(['D','B','E','C']);
  const toggle=(id)=>{ if(phase!==0) return; setFb(null); setSelected(s=>{const n=new Set(s); n.has(id)?n.delete(id):n.add(id); return n;}); };
  const checkAngles=()=>{
    const ok=expected.size===selected.size && [...expected].every(id=>selected.has(id));
    if(ok){ setFb('ok'); setRevealed(true); setTimeout(()=>{setPhase(1);setFb(null);},700); } else setFb('err');
  };
  const sideLabels={AD:data.AD,DB:data.DB,AE:data.AE,EC:data.EC,BC:data.BC,DE: phase>=4? null : (phase>=3? '?' : null)};
  return <div className="content">
    <CriteriaInfo/>
    <div className="card">
      <div className="card-t">מקרה א׳ — קו מקביל לבסיס (DE ∥ BC)</div>
      <div className="tri-row"><CaseADiagram activeAngles={selected} onAngle={toggle} sideLabels={sideLabels}/></div>
      {phase===0&&<>
        <p className="hint">לחץ על הזוויות השוות (בין המשולש הקטן ADE לגדול ABC)</p>
        <div className="center"><button className="btn bg" onClick={checkAngles}>✓ בדוק</button></div>
        <Fb fb={fb}/>
      </>}
      {phase>=1&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ ∠ADE=∠ABC , ∠AED=∠ACB</div></div>}
      {phase===1&&<div className="step-card">
        <ChoiceStep hint="על פי איזה תנאי דומים?" options={[{key:'zz',label:'ז"ז'},{key:'cc',label:'צ"צ'}]} correct="zz" onDone={()=>setPhase(2)}/>
      </div>}
      {phase>=2&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ משולש ADE דומה למשולש ABC (ז&quot;ז)</div></div>}
      {phase===2&&<div className="step-card">
        <div className="step-label">מצא את יחס הדמיון AD : AB</div>
        <RatioStep p={data.AD} q={data.AB} onDone={()=>setPhase(3)}/>
      </div>}
      {phase>=3&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ יחס הדמיון נמצא</div></div>}
      {phase===3&&<div className="step-card">
        <div className="step-label">כתוב פרופורציה למציאת DE (נתון BC = {data.BC})</div>
        <EquationStep answer={data.DE} requiredNums={[data.AD,data.AB,data.BC]}
          hint={`השתמש ב-AD=${data.AD}, AB=${data.AB}, BC=${data.BC} וב-? במקום DE`}
          onDone={(t)=>{setEqText(t);setPhase(4);}}/>
      </div>}
      {phase>=4&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ הפרופורציה נכתבה</div></div>}
      {phase>=4&&<div className="step-card">
        <div className="step-label">פתור ומצא את DE</div>
        <SolveEqStep text={eqText} answer={data.DE} fallback={`${data.AD}/${data.AB}=x/${data.BC}`} onDone={()=>setPhase(5)}/>
      </div>}
      {phase>=5&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ DE = {data.DE}</div></div>}
      <div className="center" style={{marginTop:10}}><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>
    </div>
  </div>;
}

/* ---- Case B: two right triangles, shared acute angle ---- */
const CB1_VERTS={A:{x:30,y:190},B:{x:230,y:190},C:{x:230,y:40}};
const CB1_ORDER=['A','B','C'];
const CB2_VERTS={D:{x:20,y:170},E:{x:150,y:170},F:{x:150,y:70}};
const CB2_ORDER=['D','E','F'];

function genCh3B(){
  const [l1,l2,hyp]=pickTriple();
  const [p,q]=pickRatioPair();
  const s1=[p*l1,p*l2,p*hyp]; // AB(adjacent),BC(opposite),CA(hyp) — right angle at B
  const s2=[q*l1,q*l2,q*hyp]; // DE,EF,FD — right angle at E
  return {s1,s2,ratio:[p,q]};
}

function Ch3CaseB(){
  const [data,setData]=useState(()=>genCh3B());
  const [phase,setPhase]=useState(0);
  const [selected,setSelected]=useState(new Set());
  const [fb,setFb]=useState(null);
  const reset=()=>{setData(genCh3B());setPhase(0);setSelected(new Set());setFb(null);};
  const expected=new Set(['B','E','A','D']);
  const toggle=(id)=>{ if(phase!==0) return; setFb(null); setSelected(s=>{const n=new Set(s); n.has(id)?n.delete(id):n.add(id); return n;}); };
  const checkAngles=()=>{
    const ok=expected.size===selected.size && [...expected].every(id=>selected.has(id));
    if(ok){ setFb('ok'); setTimeout(()=>{setPhase(1);setFb(null);},600); } else setFb('err');
  };
  const t1Labels={AB:data.s1[0],BC:data.s1[1],CA:data.s1[2]};
  const t2Labels={DE:data.s2[0],EF:data.s2[1],FD:'?'};
  const t1Active=new Set([...selected].filter(id=>CB1_ORDER.includes(id)));
  const t2Active=new Set([...selected].filter(id=>CB2_ORDER.includes(id)));
  return <div className="content">
    <CriteriaInfo/>
    <div className="card">
      <div className="card-t">מקרה ב׳ — שני משולשים ישרי-זווית עם זווית חדה משותפת</div>
      <div className="tri-row">
        <div className="tri-wrap"><Tri verts={CB1_VERTS} order={CB1_ORDER} sideLabels={t1Labels}
          rightAngleAt="B" activeAngles={t1Active} onAngle={toggle}/><b>משולש ABC</b></div>
        <div className="tri-wrap"><Tri verts={CB2_VERTS} order={CB2_ORDER} sideLabels={t2Labels}
          rightAngleAt="E" activeAngles={t2Active} onAngle={toggle}/><b>משולש DEF</b></div>
      </div>
      <div className="given-box">בשני המשולשים: ∠A = ∠D (זווית חדה משותפת)</div>
      {phase===0&&<>
        <p className="hint">לחץ על הזוויות השוות (הזווית הישרה בשני המשולשים + הזווית החדה המשותפת)</p>
        <div className="center"><button className="btn bg" onClick={checkAngles}>✓ בדוק</button></div>
        <Fb fb={fb}/>
      </>}
      {phase>=1&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ ∠B=∠E=90° , ∠A=∠D</div></div>}
      {phase===1&&<div className="step-card">
        <ChoiceStep hint="על פי איזה תנאי דומים?" options={[{key:'zz',label:'ז"ז'},{key:'cc',label:'צ"צ'}]} correct="zz" onDone={()=>setPhase(2)}/>
      </div>}
      {phase>=2&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ דומים על פי ז&quot;ז</div></div>}
      {phase===2&&<div className="step-card">
        <div className="step-label">מצא את הצלע החסרה FD</div>
        <NumAnswerStep label="FD =" answer={data.s2[2]} onDone={()=>setPhase(3)}/>
      </div>}
      {phase>=3&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ FD = {data.s2[2]}</div></div>}
      <div className="center" style={{marginTop:10}}><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>
    </div>
  </div>;
}

/* ---- Case C: triangles sharing a vertex (vertical angles) ---- */
const CC_O={x:130,y:105}, CC_A={x:55,y:50}, CC_B={x:205,y:55};
const CC_C={x:CC_O.x+1.3*(CC_O.x-CC_A.x), y:CC_O.y+1.3*(CC_O.y-CC_A.y)};
const CC_D={x:CC_O.x+1.3*(CC_O.x-CC_B.x), y:CC_O.y+1.3*(CC_O.y-CC_B.y)};

function CaseCDiagram({activeAngles,onAngle,sideLabels}){
  activeAngles=activeAngles||new Set();
  const mk=(v,prev,next,id)=>{
    const active=activeAngles.has(id);
    const arc=angleArcAtVertex(v.x,v.y,prev,next,20);
    return <g key={id} style={{cursor:onAngle?'pointer':'default'}} onClick={()=>onAngle&&onAngle(id)}>
      <circle cx={v.x} cy={v.y} r={22} fill="transparent"/>
      <path d={arc.path} fill="none" stroke={active?'#c2410c':'#94a3b8'} strokeWidth={active?3:1.5}/>
    </g>;
  };
  const midLabel=(P,Q,text)=>{
    if(text==null) return null;
    const mx=(P.x+Q.x)/2, my=(P.y+Q.y)/2;
    const dx=Q.x-P.x, dy=Q.y-P.y, len=Math.hypot(dx,dy)||1;
    const nx=-dy/len*14, ny=dx/len*14;
    return <text x={mx+nx} y={my+ny+4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155">{text}</text>;
  };
  return (
    <svg viewBox="0 0 260 220" style={{width:'100%',maxWidth:260,height:'auto',direction:'ltr'}}>
      <polygon points={`${CC_A.x},${CC_A.y} ${CC_O.x},${CC_O.y} ${CC_B.x},${CC_B.y}`} fill="#fed7aa" stroke="#334155" strokeWidth="2.5" opacity="0.9"/>
      <polygon points={`${CC_C.x},${CC_C.y} ${CC_O.x},${CC_O.y} ${CC_D.x},${CC_D.y}`} fill="#fff7ed" stroke="#334155" strokeWidth="2.5"/>
      <line x1={CC_A.x} y1={CC_A.y} x2={CC_C.x} y2={CC_C.y} stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4,3"/>
      <line x1={CC_B.x} y1={CC_B.y} x2={CC_D.x} y2={CC_D.y} stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4,3"/>
      {midLabel(CC_A,CC_O,sideLabels.OA)}
      {midLabel(CC_B,CC_O,sideLabels.OB)}
      {midLabel(CC_A,CC_B,sideLabels.AB)}
      {midLabel(CC_C,CC_O,sideLabels.OC)}
      {midLabel(CC_D,CC_O,sideLabels.OD)}
      {midLabel(CC_C,CC_D,sideLabels.CD)}
      {mk(CC_O,CC_A,CC_B,'O1')}
      {mk(CC_O,CC_C,CC_D,'O2')}
      {mk(CC_A,CC_O,CC_B,'A')}
      {mk(CC_C,CC_O,CC_D,'C')}
      <text x={CC_A.x-12} y={CC_A.y-8} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e293b">A</text>
      <text x={CC_B.x+12} y={CC_B.y-8} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e293b">B</text>
      <text x={CC_O.x+2} y={CC_O.y+16} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e293b">O</text>
      <text x={CC_C.x+14} y={CC_C.y+8} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e293b">C</text>
      <text x={CC_D.x-14} y={CC_D.y+8} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e293b">D</text>
    </svg>
  );
}

function genCh3C(){
  const [x,y,z]=pickUnitTri();
  const [p,q]=pickRatioPair();
  const OA=p*x, OB=p*y, AB=p*z;
  const OC=q*x, OD=q*y, CD=q*z;
  return {OA,OB,AB,OC,OD,CD,ratio:[p,q]};
}

function Ch3CaseC(){
  const [data,setData]=useState(()=>genCh3C());
  const [phase,setPhase]=useState(0);
  const [selected,setSelected]=useState(new Set());
  const [fb,setFb]=useState(null);
  const reset=()=>{setData(genCh3C());setPhase(0);setSelected(new Set());setFb(null);};
  const expected=new Set(['O1','O2','A','C']);
  const toggle=(id)=>{ if(phase!==0) return; setFb(null); setSelected(s=>{const n=new Set(s); n.has(id)?n.delete(id):n.add(id); return n;}); };
  const checkAngles=()=>{
    const ok=expected.size===selected.size && [...expected].every(id=>selected.has(id));
    if(ok){ setFb('ok'); setTimeout(()=>{setPhase(1);setFb(null);},600); } else setFb('err');
  };
  const sideLabels={OA:data.OA,OB:data.OB,AB:data.AB,OC:data.OC,OD:data.OD,CD:phase>=2?'?':null};
  return <div className="content">
    <CriteriaInfo/>
    <div className="card">
      <div className="card-t">מקרה ג׳ — משולשים חולקים קודקוד (זוויות קודקודיות)</div>
      <div className="tri-row"><CaseCDiagram activeAngles={selected} onAngle={toggle} sideLabels={sideLabels}/></div>
      <div className="given-box">A,O,C על ישר אחד; B,O,D על ישר שני; AB ∥ CD</div>
      {phase===0&&<>
        <p className="hint">לחץ על הזוויות השוות (הזוויות הקודקודיות ב-O + זוג זוויות מתחלפות)</p>
        <div className="center"><button className="btn bg" onClick={checkAngles}>✓ בדוק</button></div>
        <Fb fb={fb}/>
      </>}
      {phase>=1&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ ∠AOB=∠COD (קודקודיות), ∠OAB=∠OCD (מתחלפות)</div></div>}
      {phase===1&&<div className="step-card">
        <ChoiceStep hint="על פי איזה תנאי דומים?" options={[{key:'zz',label:'ז"ז'},{key:'cc',label:'צ"צ'}]} correct="zz" onDone={()=>setPhase(2)}/>
      </div>}
      {phase>=2&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ דומים על פי ז&quot;ז</div></div>}
      {phase===2&&<div className="step-card">
        <div className="step-label">מצא את הצלע החסרה CD</div>
        <NumAnswerStep label="CD =" answer={data.CD} onDone={()=>setPhase(3)}/>
      </div>}
      {phase>=3&&<div className="step-card done"><div style={{color:'#16a34a',fontWeight:700,textAlign:'center'}}>✓ CD = {data.CD}</div></div>}
      <div className="center" style={{marginTop:10}}><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>
    </div>
  </div>;
}

function Ch3(){
  const [sub,setSub]=useState('a');
  return <div className="content">
    <div className="sub-tabs">
      <button className={`sub-tab ${sub==='a'?'active':''}`} onClick={()=>setSub('a')}>מקרה א׳ — קו מקביל</button>
      <button className={`sub-tab ${sub==='b'?'active':''}`} onClick={()=>setSub('b')}>מקרה ב׳ — זווית משותפת</button>
      <button className={`sub-tab ${sub==='c'?'active':''}`} onClick={()=>setSub('c')}>מקרה ג׳ — קודקוד משותף</button>
    </div>
    {sub==='a'&&<Ch3CaseA key="a"/>}
    {sub==='b'&&<Ch3CaseB key="b"/>}
    {sub==='c'&&<Ch3CaseC key="c"/>}
  </div>;
}

/* ═══════════════════ App root ═══════════════════ */
function App(){
  const [ch,setCh]=useState(1);
  const labels=['זיהוי דמיון','יחס דמיון וצלע חסרה','דמיון בתוך צורות'];
  return (
    <div>
      <div className="hdr">
        <div className="hdr-title">📐 דמיון משולשים — כיתות ח׳-ט׳</div>
        <div className="ch-btns">
          {labels.map((l,i)=><button key={i} className={`ch-btn ${ch===i+1?'active':''}`} onClick={()=>setCh(i+1)}>{i+1}. {l}</button>)}
        </div>
      </div>
      {ch===1?<Ch1 key="c1"/>:ch===2?<Ch2 key="c2"/>:<Ch3 key="c3"/>}
    </div>
  );
}


// ===== END ORIGINAL =====
export default App;
