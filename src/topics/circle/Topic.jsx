'use client';
/* eslint-disable */
// Topic code by Sulaiman, copied unchanged from public/classic/circle.html
// (tools/verify-logic.py proves it). Added: these lines + the export at the end.
// Removed: the old ReactDOM.createRoot(...).render(<App/>) line.
import React from 'react';
import ReactDOM from 'react-dom';
// The root sign that covers everything under it (fixes board #65).
import { Root } from '@/components/Root';
// Solving steps use the site's one equation tool (EqBox, Abed + Sulaiman 2026-12-07).
import EqBox from '@/components/eqbox/EqBox';
import * as EQ from '@/components/eqbox/eq-core';
// qtypes "תרגול נוסף" (chapters 1, 3–6: GeoHost row; chapter 2: a 4th button in its own row): ./more.jsx
import { GeoHost, MoreBtn, MorePanel } from '@/components/geo/GeoHost'; import { CIRC_MORE } from './more';
// ===== BEGIN ORIGINAL =====

const {useState,useEffect,useCallback}=React;

/* ═══ Utilities ═══ */
function randInt(a,b){return a+Math.floor(Math.random()*(b-a+1));}
function pick(arr){return arr[randInt(0,arr.length-1)];}
function gcd(a,b){return b===0?Math.abs(a):gcd(b,a%b);}
function Fb({fb}){if(!fb)return null;return fb==='ok'?<div className="fb ok">✓ נכון!</div>:<div className="fb err">✗ לא נכון, נסה שוב.</div>;}

/* ═══ SVG Helpers ═══ */
function pt(cx,cy,r,deg){const a=deg*Math.PI/180;return{x:cx+r*Math.cos(a),y:cy-r*Math.sin(a)};}
function arcD(cx,cy,r,s,e){const p1=pt(cx,cy,r,s),p2=pt(cx,cy,r,e);const lg=(e-s)>180?1:0;return`M${p1.x},${p1.y} A${r},${r} 0 ${lg} 0 ${p2.x},${p2.y}`;}
function secD(cx,cy,r,s,e){const p1=pt(cx,cy,r,s),p2=pt(cx,cy,r,e);const lg=(e-s)>180?1:0;return`M${cx},${cy} L${p1.x},${p1.y} A${r},${r} 0 ${lg} 0 ${p2.x},${p2.y} Z`;}
function fmtFrac(n,d){if(d===1)return n===1?'π':n+'π';if(n===1)return'π/'+d;return n+'π/'+d;}
// An angle and a radius that give whole numbers (ok(angle,r)). Every angle that has such a radius is
// equally likely; picking the angle first and retrying made 180° about 40% of the arc exercises.
function pickAngleR(angles,rMin,rMax,ok){
  const pairs=angles.map(a=>{const rs=[];for(let r=rMin;r<=rMax;r++)if(ok(a,r))rs.push(r);return{a,rs};}).filter(x=>x.rs.length);
  const p=pick(pairs);return{angle:p.a,r:pick(p.rs)};
}
// A number typed as 2.5, 2,5 or a fraction 5/2 (NaN if neither)
function numOrFrac(str){
  const t=(str||'').replace(/\s+/g,'').replace(',','.');
  const m=t.match(/^(\d+(?:\.\d+)?)[\/:](\d+(?:\.\d+)?)$/);
  if(m)return +m[2]===0?NaN:m[1]/m[2];
  return /^\d*\.?\d+$/.test(t)?parseFloat(t):NaN;
}

/* ═══ Chapter 1: Introduction ═══ */
const defs={
  'מרכז':'נקודה המרוחקת מרחק שווה מכל נקודות המעגל. מסומנת O.',
  'רדיוס':'קטע מהמרכז לנקודה על המעגל. אורכו מסומן r.',
  'קוטר':'קטע העובר דרך המרכז ומחבר שתי נקודות על המעגל. d = 2r.',
  'מיתר':'קטע המחבר שתי נקודות על המעגל (לא חייב לעבור דרך המרכז).',
  'משיק':'ישר הנוגע למעגל בנקודה אחת בלבד, בזווית ישרה לרדיוס.',
  'קשת':'חלק מקו המעגל (ההיקף) בין שתי נקודות.',
  'גזרה':'שטח הכלוא בין שני רדיוסים וקשת — כמו פרוסת פיצה.',
};

// Only the chosen part is drawn (Sulaiman, fixes board #48). quiz: no letters that give the answer away.
function ExplorerSVG({sel,rot=0,quiz=false}){
  const W=320,H=280,cx=160,cy=140,r=80,C='#0369a1';
  const pR=pt(cx,cy,r,35),pD1=pt(cx,cy,r,180),pD2=pt(cx,cy,r,0);
  const pC1=pt(cx,cy,r,120),pC2=pt(cx,cy,r,210),pT=pt(cx,cy,r,90);
  const g=`rotate(${-rot} ${cx} ${cy})`;
  return <svg viewBox={`0 0 ${W} ${H}`} style={{width:Math.min(320,W),height:'auto',direction:'ltr'}}>
    <g transform={g}>
      {sel==='גזרה'&&<><path d={secD(cx,cy,r,250,310)} fill="rgba(3,105,161,0.2)" stroke={C} strokeWidth={3}/>
        <line x1={cx} y1={cy} x2={pt(cx,cy,r,250).x} y2={pt(cx,cy,r,250).y} stroke={C} strokeWidth={2}/><line x1={cx} y1={cy} x2={pt(cx,cy,r,310).x} y2={pt(cx,cy,r,310).y} stroke={C} strokeWidth={2}/></>}
      {sel==='קשת'&&<path d={arcD(cx,cy,r+3,50,120)} fill="none" stroke="#ea580c" strokeWidth={5}/>}
    </g>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke="#2563eb" strokeWidth={2.5}/>
    <g transform={g}>
      {sel==='משיק'&&<><line x1={pT.x-60} y1={pT.y} x2={pT.x+60} y2={pT.y} stroke={C} strokeWidth={3}/><circle cx={pT.x} cy={pT.y} r={3} fill={C}/>
        {!quiz&&<line x1={cx} y1={cy} x2={pT.x} y2={pT.y} stroke={C} strokeWidth={1} strokeDasharray="4,3"/>}</>}
      {sel==='מיתר'&&<line x1={pC1.x} y1={pC1.y} x2={pC2.x} y2={pC2.y} stroke={C} strokeWidth={3}/>}
      {sel==='קוטר'&&<line x1={pD1.x} y1={pD1.y} x2={pD2.x} y2={pD2.y} stroke={C} strokeWidth={3}/>}
      {sel==='רדיוס'&&<line x1={cx} y1={cy} x2={pR.x} y2={pR.y} stroke={C} strokeWidth={3}/>}
    </g>
    {!quiz&&sel==='קוטר'&&<text x={cx} y={cy-8} textAnchor="middle" fontSize="14" fontWeight="700" fill={C}>d</text>}
    {!quiz&&sel==='רדיוס'&&<text x={(cx+pR.x)/2+10} y={(cy+pR.y)/2-6} fontSize="14" fontWeight="700" fill={C}>r</text>}
    <circle cx={cx} cy={cy} r={sel==='מרכז'?6:3} fill={sel==='מרכז'?C:'#334155'}/>
    {(()=>{const away={'גזרה':100,'רדיוס':215,'קוטר':270,'משיק':270}[sel],o=away==null?null:pt(cx,cy,15,away+rot);
      return o?<text x={o.x} y={o.y} textAnchor="middle" dominantBaseline="central" fontSize="14" fontWeight="700" fill="#334155">O</text>
        :<text x={cx-7} y={cy-7} textAnchor="end" fontSize="14" fontWeight="700" fill="#334155">O</text>;})()}
  </svg>;
}

function genCh1(){
  const type=pick(['identify','identify','radDiam']);
  if(type==='identify'){
    // one part is drawn; the student picks its name from four (Sulaiman, fixes board #48)
    const all=Object.keys(defs);
    const target=pick(all);
    const others=all.filter(n=>n!==target);
    for(let i=others.length-1;i>0;i--){const j=randInt(0,i);[others[i],others[j]]=[others[j],others[i]];}
    const opts=[target,...others.slice(0,3)];
    for(let i=3;i>0;i--){const j=randInt(0,i);[opts[i],opts[j]]=[opts[j],opts[i]];}
    return{type,target,opts,rot:randInt(0,7)*45};
  }
  const isRtoD=Math.random()>0.5;
  const r=randInt(2,20);
  return{type,isRtoD,r,d:r*2};
}

function Ch1(){
  const [sel,setSel]=useState(null);
  const [ex,setEx]=useState(()=>genCh1());
  const [fb,setFb]=useState(null);
  const [ans,setAns]=useState('');
  const [done,setDone]=useState(false);
  const [showInfo,setShowInfo]=useState(true);
  const [tip,setTip]=useState(null);

  const check=()=>{
    if(ex.type==='identify'){
      if(ans===ex.target){setFb('ok');setDone(true);}else{setFb('err');setTip(`${ans}: ${defs[ans].replace('d = 2r','{d = 2r}')} האם זה מה שמסומן בציור?`);}
    } else {
      const expected=ex.isRtoD?ex.d:ex.r;
      const v=parseFloat((ans||'').replace(',','.'));
      if(v===expected){setFb('ok');setDone(true);}else{setFb('err');
        setTip(ex.isRtoD?(v===ex.r?`זה הרדיוס. הקוטר הוא שני רדיוסים: {2 · ${ex.r}}.`:`הקוטר הוא שני רדיוסים: {d = 2r}.`)
          :(v===ex.d?'זה הקוטר. הרדיוס הוא חצי ממנו.':v===2*ex.d?'הרדיוס קצר מהקוטר: מחלקים ב-2, לא כופלים.':`הרדיוס הוא חצי מהקוטר: {${ex.d} : 2}.`));}
    }
  };
  const reset=()=>{setEx(genCh1());setFb(null);setAns('');setDone(false);setTip(null);};

  return <div className="content">
    {showInfo&&<div className="info-box">
      <h3>📐 היכרות עם המעגל</h3>
      <p>לחצו על הכפתורים למטה כדי לגלות את חלקי המעגל: כל חלק מופיע על המעגל כשלוחצים עליו. לאחר מכן פתרו תרגילים.</p>
      <div className="center" style={{marginTop:6}}><button className="btn bp" onClick={()=>setShowInfo(false)} style={{fontSize:12}}>הבנתי ✓</button></div>
    </div>}

    <div className="card">
      <div className="card-t">סייר במעגל</div>
      <div className="graph-wrap"><ExplorerSVG sel={sel}/></div>
      <div className="choice-row">
        {Object.keys(defs).map(k=><button key={k} className={`choice-btn ${sel===k?'active':''}`} onClick={()=>setSel(k)} style={{fontSize:12}}>{k}</button>)}
      </div>
      {sel&&<div className="elem-info"><strong>{sel}:</strong> {defs[sel]}</div>}
    </div>

    <div className="card">
      <div className="card-t">{ex.type==='identify'?'זיהוי אלמנטים':'רדיוס וקוטר'}</div>
      {ex.type==='identify'?<>
        <div className="graph-wrap"><ExplorerSVG sel={ex.target} rot={ex.rot} quiz/></div>
        <p className="hint">מה שם החלק המסומן במעגל?</p>
        <div className="choice-row">
          {ex.opts.map(n=><button key={n} className={`choice-btn ${ans===n?'active':''} ${done&&n===ex.target?'correct':''}`}
            onClick={()=>{if(!done){setAns(n);setFb(null);}}} disabled={done}>{n}</button>)}
        </div>
        {!done&&<div className="center"><button className="btn bg" disabled={!ans} onClick={check}>✓ בדוק</button></div>}
      </>:<>
        <div className="graph-wrap">
          <svg viewBox="0 0 280 200" style={{width:280,height:'auto',direction:'ltr'}}>
            <circle cx={140} cy={100} r={70} fill="none" stroke="#2563eb" strokeWidth={2.5}/>
            <circle cx={140} cy={100} r={3} fill="#334155"/>
            <text x={133} y={117} textAnchor="end" fontSize="13" fontWeight="700" fill="#334155">O</text>
            {ex.isRtoD?<>
              <line x1={140} y1={100} x2={210} y2={100} stroke="#dc2626" strokeWidth={2.5}/>
              <text x={175} y={92} fontSize="14" fontWeight="700" fill="#dc2626" textAnchor="middle">r = {ex.r}</text>
            </>:<>
              <line x1={70} y1={100} x2={210} y2={100} stroke="#16a34a" strokeWidth={2.5}/>
              <text x={140} y={88} fontSize="14" fontWeight="700" fill="#16a34a" textAnchor="middle">d = {ex.d}</text>
            </>}
          </svg>
        </div>
        <p className="hint">{ex.isRtoD?`הרדיוס הוא ${ex.r} ס"מ. מה הקוטר?`:`הקוטר הוא ${ex.d} ס"מ. מה הרדיוס?`}</p>
        <div className="ans-row">
          <span style={{fontSize:16,fontWeight:600}}>{ex.isRtoD?'d':'r'} =</span>
          <input value={ans} onChange={e=>{setAns(e.target.value);setFb(null);}} disabled={done} onKeyDown={e=>e.key==='Enter'&&!done&&check()}/>
          <span>ס"מ</span>
          {!done&&<button className="btn bg" onClick={check}>✓ בדוק</button>}
        </div>
      </>}
      <Fb fb={fb}/><Tip fb={fb} t={tip}/>
      {done&&<div className="fb ok" style={{fontWeight:700}}>✓ נכון!</div>}
    </div>
    {done?<div className="banner">✅ כל הכבוד!<div style={{marginTop:12}}><button className="btn" style={{background:'#fff',color:'#16a34a',fontSize:17}} onClick={reset}>תרגיל חדש ↺</button></div></div>
      :<div className="center"><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>}
  </div>;
}

/* ═══ Chapter 2: Circumference ═══ */
// Where the angle's value goes along the middle of a sector: far enough out to
// clear both radii (small angles need more room), but still inside the circle.
function sectorLabelPos(angle,txt,size,sr,hMul=1){
  const w=txt.length*size*0.6, h=size*hMul, half=angle*Math.PI/360;
  const ext=(nx,ny)=>Math.abs(nx)*w/2+Math.abs(ny)*h/2;
  const r1=ext(0,1), r2=ext(Math.sin(2*half),Math.cos(2*half));
  const along=ext(Math.cos(half),Math.sin(half));
  const need=(Math.max(r1,r2)+4)/Math.max(Math.sin(Math.min(half,Math.PI/2)),0.05);
  const d=Math.max(sr*0.55, 16+along+4, need);
  return {d:Math.min(d, sr-along-5)};
}
// a label just outside the middle of an arc that starts at 0° (CircleSVG's circle)
function ArcTag({deg,t,color}){
  const m=deg/2,q=pt(150,130,92,m),c=Math.cos(m*Math.PI/180);
  return <text x={q.x} y={q.y} textAnchor={c>0.35?'start':c<-0.35?'end':'middle'} dominantBaseline="central" fontSize="13" fontWeight="700" fill={color||'#c2410c'}>{t}</text>;
}
function Frac({n,d}){
  return <span className="mp-frac"><span className="mp-frac-n">{n}</span><span className="mp-frac-d">{d}</span></span>;
}
function CircleSVG({r,rVal,label,arcHighlight,sectorAngle,sectorColor,showDiam,dVal,extra}){
  const W=300,H=260,cx=150,cy=130,sr=80;
  return <svg viewBox={`0 0 ${W} ${H}`} style={{width:Math.min(300,W),height:'auto',direction:'ltr'}}>
    {sectorAngle&&<path d={secD(cx,cy,sr,0,sectorAngle)} fill={sectorColor||'rgba(3,105,161,0.15)'} stroke="none"/>}
    {arcHighlight&&<path d={arcD(cx,cy,sr+2,arcHighlight[0],arcHighlight[1])} fill="none" stroke="#ea580c" strokeWidth={5}/>}
    <circle cx={cx} cy={cy} r={sr} fill="none" stroke="#2563eb" strokeWidth={2.5}/>
    <circle cx={cx} cy={cy} r={3} fill="#334155"/>
    {sectorAngle&&!showDiam?(()=>{const gap=360-sectorAngle,o=pt(cx,cy,Math.min(24,Math.max(14,9/Math.sin(Math.min(gap,180)*Math.PI/360))),sectorAngle/2+180);
      return <text x={o.x} y={o.y} textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="700" fill="#334155">O</text>;})()
      :<text x={cx-7} y={cy-7} textAnchor="end" fontSize="13" fontWeight="700" fill="#334155">O</text>}
    {showDiam&&<line x1={cx-sr} y1={cy} x2={cx+sr} y2={cy} stroke="#16a34a" strokeWidth={2}/>}
    <line x1={cx} y1={cy} x2={cx+sr} y2={cy} stroke="#dc2626" strokeWidth={showDiam?3:2}/>
    <text x={cx+sr/2} y={sectorAngle&&!showDiam?cy+16:cy-8} dominantBaseline={sectorAngle&&!showDiam?'central':undefined} fontSize="14" fontWeight="700" fill="#dc2626" textAnchor="middle">{rVal!=null?'r = '+rVal:'r'}</text>
    {showDiam&&<>
      <text x={cx} y={cy+20} fontSize="14" fontWeight="700" fill="#16a34a" textAnchor="middle">{dVal!=null?'d = '+dVal:'d'}</text></>}
    {sectorAngle&&<>
      <line x1={cx} y1={cy} x2={pt(cx,cy,sr,sectorAngle).x} y2={pt(cx,cy,sr,sectorAngle).y} stroke="#dc2626" strokeWidth={2}/>
      {label&&<path d={arcD(cx,cy,16,0,sectorAngle)} fill="none" stroke="#ea580c" strokeWidth={2}/>}
      {label&&(()=>{const L=String(label),fr=L.match(/^(.+)\/(\d+)$/);   // "π/3" → π over 3
        if(fr){const w=Math.max(fr[1].length,fr[2].length),p=sectorLabelPos(sectorAngle,'0'.repeat(w),13,sr,2.2),q=pt(cx,cy,p.d,sectorAngle/2),hw=w*4+3;
          return <g fontSize="13" fontWeight="700" fill="#ea580c" textAnchor="middle">
            <text x={q.x} y={q.y-8} dominantBaseline="central">{fr[1]}</text>
            <line x1={q.x-hw} y1={q.y} x2={q.x+hw} y2={q.y} stroke="#ea580c" strokeWidth={1.5}/>
            <text x={q.x} y={q.y+9} dominantBaseline="central">{fr[2]}</text></g>;}
        const p=sectorLabelPos(sectorAngle,L,13,sr);const q=pt(cx,cy,p.d,sectorAngle/2);
        return <text x={q.x} y={q.y} textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="700" fill="#ea580c">{label}</text>;})()}
    </>}
    {extra}
  </svg>;
}

/* A solving step = the shared EqBox (same operation on both sides). spec is an equation string
   ("2πr=14π", "πr²=25π") or {a,x,pow,q,rhs}: the one fraction aπ·x^pow / q = rhs·π, as the formula gives it:
   (60/360)·2πr = 2π → {a:2,x:'r',pow:1,q:6,rhs:2};  (θ/360)·12π = 3π → {a:12,x:'θ',pow:1,q:360,rhs:3}. */
function CircEq({spec,goal,hint,onDone}){
  const eq=React.useMemo(()=>typeof spec==='string'?spec:{
    left:[{id:'circ-q',g:1,mul:EQ.rat(1,spec.q),inner:[EQ.term(spec.a,{p:spec.pow,v:spec.x,pi:1})]}],
    right:[EQ.term(spec.rhs,{pi:1})]},[typeof spec==='string'?spec:JSON.stringify(spec)]);   // same numbers = same equation
  return <div className="circ-eq"><EqBox equation={eq} goal={goal||'value'} hint={hint} bare tone="topic" onSolved={onDone}/></div>;
}
// The fraction of a turn, reduced: 150° → {p:5,q:12}
function turnPart(angle){const g=gcd(angle,360);return{p:angle/g,q:360/g};}

function genCh2(){
  const sub=pick(['calc','findR','numerical']);
  const r=randInt(2,15);
  return{sub,r,d:2*r,circCoeff:2*r};
}

function Ch2(){
  const [ex,setEx]=useState(()=>genCh2());
  const [fb,setFb]=useState(null);
  const [phase,setPhase]=useState(0);
  const [a1,setA1]=useState('');
  const [a2,setA2]=useState('');
  const [showInfo,setShowInfo]=useState(true);
  const [round,setRound]=useState(0);

  const [tip,setTip]=useState(null);
  const reset=()=>{const e=genCh2();setEx(e);setFb(null);setPhase(0);setA1('');setA2('');setTip(null);setRound(n=>n+1);};
  const advance=()=>{setPhase(p=>p+1);setFb(null);setA1('');setA2('');setTip(null);};

  // one answer box for "calc" and "numerical"; "findR" has two steps (the numerical one used to ask twice)
  const totalSteps=ex.sub==='findR'?2:1;
  const allDone=phase>=totalSteps;
  const no=t=>{setFb('err');setTip(t);};

  const checkStep=()=>{
    const r=ex.r,v=parseFloat((a1||'').replace(',','.').replace(/π$/,''));
    if(ex.sub==='calc'){
      if(v===ex.circCoeff){setFb('ok');setTimeout(advance,600);}
      else no(v===r?`שכחתם לכפול ב-2: {2 · ${r}}.`:v===r*r?`{${r}²} שייך לשטח. בהיקף כופלים {2 · ${r}}.`:`{C = 2πr}: כופלים {2 · ${r}}, וה-π נשאר.`);
    } else if(ex.sub==='findR'){
      if(v===ex.circCoeff){setFb('ok');setTimeout(advance,600);}else no(`ההיקף הוא {2πr}, והוא נתון בשאלה: {${ex.circCoeff}π}.`);
    } else {
      const expected=parseFloat((2*3.14*r).toFixed(1));
      const near=x=>Math.abs(v-x)<=0.1;
      if(!isNaN(v)&&near(expected)){setFb('ok');setTimeout(advance,600);}
      else no(near(3.14*r)?'זה חצי מההיקף: שכחתם לכפול ב-2.':near(3.14*r*r)?`זה השטח ({πr²}). ההיקף הוא {2 × 3.14 × ${r}}.`
        :v===2*r?'שכחתם לכפול ב-3.14.':`כופלים {2 × 3.14 × ${r}}. אפשר להיעזר במחשבון.`);
    }
  };

  return <div className="content">
    {showInfo&&<div className="info-box">
      <h3>📏 היקף המעגל</h3>
      <div className="pi-box">
        <p><b>π (פאי)</b> הוא מספר מיוחד: בכל מעגל, ההיקף גדול מהקוטר פי π בדיוק. הוא מופיע בכל בעיה שיש בה סיבוב ומחזוריות: גלגלים, שעונים, גלים.</p>
        <p><bdi dir="ltr">π ≈ 3.14159…</bdi> הוא <b>מספר ממשי אי-רציונלי</b>: אי אפשר לכתוב אותו כשבר, והספרות אחרי הנקודה לא נגמרות ולא חוזרות על עצמן. יש אנשים שמתחרים מי זוכר יותר ספרות שלו, והשיאנים זוכרים עשרות אלפי ספרות!</p>
        <p>בפרק הרדיאנים ראינו שלאורך מעגל שלם נכנסים <bdi dir="ltr">2π</bdi> רדיוסים. לכן ההיקף הוא <bdi dir="ltr">2π</bdi> כפול הרדיוס.</p>
      </div>
      <p>היקף המעגל הוא אורך קו המעגל. הנוסחה:</p>
      <div className="formula-box">C = 2πr = πd</div>
      <PiRoll/>
      <div className="center" style={{marginTop:6}}><button className="btn bp" onClick={()=>setShowInfo(false)} style={{fontSize:12}}>הבנתי ✓</button></div>
    </div>}

    <div className="card">
      <div className="card-t">{ex.sub==='calc'?'חישוב היקף':ex.sub==='findR'?'מציאת רדיוס מהיקף':'חישוב מספרי'}</div>
      <div className="graph-wrap"><CircleSVG rVal={ex.sub==='findR'?null:ex.r} showDiam={ex.sub==='calc'}/></div>

      {ex.sub==='calc'&&<>
        <p className="hint"><bdi dir="ltr">r = {ex.r}</bdi>. חשב את היקף המעגל:</p>
        <div className="eq-row"><span>C = 2π·{ex.r} =</span> <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} disabled={allDone} style={{width:55}} onKeyDown={e=>e.key==='Enter'&&!allDone&&checkStep()}/> <span>π</span></div>
      </>}

      {ex.sub==='findR'&&<>
        <p className="hint">היקף המעגל הוא <bdi dir="ltr">{ex.circCoeff}π</bdi>. מצא את הרדיוס.</p>
        {phase>0&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ 2πr = {ex.circCoeff}π</div></div>}
        {phase===0&&<div className="step-card"><div className="step-label">שלב 1 — כתוב משוואה</div>
          <div className="eq-row">2πr = <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:55}} onKeyDown={e=>e.key==='Enter'&&checkStep()}/> π</div></div>}
        {phase>1&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ r = {ex.r}</div></div>}
        {phase===1&&<div className="step-card"><div className="step-label">שלב 2 — פתור</div>
          <CircEq key={round} spec={`2πr=${ex.circCoeff}π`} onDone={()=>{setFb('ok');setTimeout(advance,900);}}/></div>}
      </>}

      {ex.sub==='numerical'&&<>
        <p className="hint"><bdi dir="ltr">r = {ex.r}</bdi>. חשב את ההיקף לפי <bdi dir="ltr">π ≈ 3.14</bdi></p>
        <div className="eq-row"><span>C = 2×3.14×{ex.r} =</span> <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} disabled={allDone} style={{width:70}} onKeyDown={e=>e.key==='Enter'&&!allDone&&checkStep()}/></div>
      </>}

      {!allDone&&!(ex.sub==='findR'&&phase===1)&&<div className="center" style={{marginTop:8}}><button className="btn bg" onClick={checkStep}>✓ בדוק</button></div>}
      <Fb fb={fb}/><Tip fb={fb} t={tip}/>
    </div>
    {allDone?<div className="banner">✅ כל הכבוד!<div style={{marginTop:12}}><button className="btn" style={{background:'#fff',color:'#16a34a',fontSize:17}} onClick={reset}>תרגיל חדש ↺</button></div></div>
      :<div className="center"><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>}
  </div>;
}

/* ═══ Chapter 3: Area ═══ */
function genCh3(){
  const sub=pick(['calc','findR','sector']);
  if(sub==='sector'){
    const {angle,r}=pickAngleR([30,45,60,90,120,150,180],2,12,(a,r)=>(a*r*r)%360===0);
    return{sub,r,angle,fullArea:r*r,sectorArea:(angle*r*r)/360};
  }
  const r=randInt(2,12);
  return{sub,r,area:r*r};
}

// An answer typed as "25π", "25 pi", "π" or a number (π ≈ 3.14). Sulaiman, fixes board #51.
function parsePiAns(str){
  const t=(str||'').replace(/\s+/g,'').replace(/pi|פאי/gi,'π').replace(/[·*×]/g,'').replace(',','.');
  if(!t) return null;
  if(t.includes('π')){
    const m=t.match(/^(\d*\.?\d*)π$/)||t.match(/^π(\d*\.?\d*)$/);
    if(!m) return null;
    const c=m[1]===''?1:parseFloat(m[1]);
    return isNaN(c)?null:{pi:true,c};
  }
  if(!/^\d*\.?\d+$/.test(t)) return null;
  return {pi:false,v:parseFloat(t)};
}
function piMatches(p,c){
  if(!p) return false;
  if(p.pi) return Math.abs(p.c-c)<1e-9;
  return p.v>=c*3.14-0.06&&p.v<=c*3.1429+0.06;   // π as 3.14, 3.1416 or 22/7
}

// Cut the circle into slices and lay them head to tail: almost a rectangle r high and πr wide.
function AreaWhySVG(){
  // the whole pie fits inside the drawing; the strip of slices is centred on it; labels sit below both
  const R=46,N=8,w=2*R*Math.sin(Math.PI/N),bul=R*(1-Math.cos(Math.PI/N))*2,PR=R+4,cy=PR+6,hgt=R*Math.cos(Math.PI/N),top=cy-hgt/2,bot=cy+hgt/2,labelY=cy+PR+18;
  const cols=['#38bdf8','#fbbf24'];
  const x0=170;
  const wedges=Array.from({length:N},(_,i)=>{
    const x=x0+i*w/2, up=i%2===0;
    const d=up?`M${x+w/2},${top} L${x+w},${bot} Q${x+w/2},${bot+bul} ${x},${bot} Z`:`M${x+w/2},${bot} L${x+w},${top} Q${x+w/2},${top-bul} ${x},${top} Z`;
    return <path key={i} d={d} fill={cols[i%2]} stroke="#fff" strokeWidth="1.5"/>;
  });
  const cx=70;
  const slices=Array.from({length:N},(_,i)=><path key={i} d={secD(cx,cy,PR,i*360/N,(i+1)*360/N)} fill={cols[i%2]} stroke="#fff" strokeWidth="1.5"/>);
  const W=x0+(N+1)*w/2+14;
  return <svg viewBox={`0 0 ${W} ${labelY+8}`} style={{width:'100%',maxWidth:380,height:'auto',direction:'ltr'}} role="img" aria-label="מעגל חתוך לפרוסות שמסודרות כמעט כמו מלבן">
    <defs><marker id="aw" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#94a3b8"/></marker></defs>
    {slices}
    <text x={cx} y={labelY} textAnchor="middle" fontSize="12" fill="#334155" direction="rtl" style={{unicodeBidi:'plaintext'}}>8 פרוסות</text>
    <path d={`M${cx+R+10},${cy} L${x0-28},${cy}`} stroke="#94a3b8" strokeWidth="2" markerEnd="url(#aw)"/>
    {wedges}
    <text x={x0-6} y={(top+bot)/2} textAnchor="end" dominantBaseline="central" fontSize="14" fontWeight="800" fill="#b91c1c">r</text>
    <text x={x0+(N+1)*w/4} y={labelY} textAnchor="middle" fontSize="14" fontWeight="800" fill="#0369a1">πr</text>
  </svg>;
}

function Ch3(){
  const [ex,setEx]=useState(()=>genCh3());
  const [fb,setFb]=useState(null);
  const [done,setDone]=useState(false);
  const [a1,setA1]=useState('');
  const [showInfo,setShowInfo]=useState(true);
  const [why,setWhy]=useState(false);
  const [tip,setTip]=useState(null);

  const reset=()=>{setEx(genCh3());setFb(null);setDone(false);setA1('');setTip(null);};
  const check=()=>{
    const ok=ex.sub==='findR'?parseFloat((a1||'').replace(',','.'))===ex.r
      :piMatches(parsePiAns(a1),ex.sub==='calc'?ex.area:ex.sectorArea);
    if(ok){setFb('ok');setDone(true);setTip(null);return;}
    setFb('err');setTip(ch3Tip(ex,a1));
  };
  const addPi=()=>{if(!done){setA1(v=>(v||'')+'π');setFb(null);}};

  return <div className="content">
    {showInfo&&<div className="info-box">
      <h3>📐 שטח המעגל</h3>
      <p>שטח המעגל הוא השטח הכלוא בתוכו.</p>
      <div className="formula-box">S = πr²</div>
      <p style={{marginTop:6}}>שטח גזרה = <bdi dir="ltr"><Frac n="θ" d="360°"/> · πr²</bdi></p>
      <div className="center" style={{marginTop:6}}><button className="btn bp" onClick={()=>setShowInfo(false)} style={{fontSize:12}}>הבנתי ✓</button></div>
    </div>}

    <div className="area-why">
      <button className="area-why-t" onClick={()=>setWhy(!why)} aria-expanded={why}><span>🔎 למתקדמים: מאיפה מגיעה הנוסחה <bdi dir="ltr">S = πr²</bdi>?</span><span aria-hidden="true">{why?'▲':'▼'}</span></button>
      {why&&<div className="area-why-b">
        <AreaWhySVG/>
        <p>חותכים את המעגל לפרוסות שוות ומסדרים אותן אחת למעלה ואחת למטה. ככל שהפרוסות דקות יותר, הצורה נראית יותר כמו <b>מלבן</b>.</p>
        <p>הגובה של המלבן הוא <b>הרדיוס r</b>. הבסיס שלו הוא <b>חצי מההיקף</b>: חצי מהפרוסות פונות למטה וחצי למעלה, אז לאורך הבסיס יש חצי מ-<bdi dir="ltr">2πr</bdi>, כלומר <b><bdi dir="ltr">πr</bdi></b>.</p>
        <p>שטח מלבן = בסיס × גובה, ולכן: <bdi dir="ltr"><b>S = πr · r = πr²</b></bdi></p>
      </div>}
    </div>

    <div className="card">
      <div className="card-t">{ex.sub==='calc'?'חישוב שטח':ex.sub==='findR'?'מציאת רדיוס משטח':'שטח גזרה'}</div>
      <div className="area-q">
        <div className="graph-wrap"><CircleSVG rVal={ex.sub==='findR'?'?':ex.r} sectorAngle={ex.sub==='sector'?ex.angle:null} label={ex.sub==='sector'?ex.angle+'°':null}/></div>
        <div className="area-f">
          <small>הנוסחה</small>
          <b dir="ltr">S = π · r²</b>
          {ex.sub==='sector'&&<span>שטח גזרה = <bdi dir="ltr"><Frac n="θ" d="360°"/> · πr²</bdi></span>}
        </div>
      </div>
      <p className="hint area-hint">{ex.sub==='calc'?<><bdi dir="ltr">r = {ex.r}</bdi>. חשבו את שטח המעגל.</>:ex.sub==='findR'?<>שטח המעגל הוא <bdi dir="ltr">{ex.area}π</bdi>. מה הרדיוס?</>:<><bdi dir="ltr">r = {ex.r}, θ = {ex.angle}°</bdi>. חשבו את שטח הגזרה.</>}</p>
      <div className="eq-row">
        <span>{ex.sub==='findR'?'r =':'S ='}</span>
        <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} disabled={done} style={{width:96}} onKeyDown={e=>e.key==='Enter'&&!done&&check()}/>
        {ex.sub!=='findR'&&<button type="button" className="btn pi-btn" onClick={addPi} disabled={done} aria-label="הוספת π">π</button>}
      </div>
      {ex.sub!=='findR'&&<p className="area-note">אפשר לענות עם π (למשל <bdi dir="ltr">25π</bdi>) או במספר (<bdi dir="ltr">π ≈ 3.14</bdi>)</p>}
      {!done&&<div className="center" style={{marginTop:8}}><button className="btn bg" onClick={check}>✓ בדוק</button></div>}
      <Fb fb={fb}/><Tip fb={fb} t={tip}/>
    </div>
    {done?<div className="banner">✅ כל הכבוד!<div style={{marginTop:12}}><button className="btn" style={{background:'#fff',color:'#16a34a',fontSize:17}} onClick={reset}>תרגיל חדש ↺</button></div></div>
      :<div className="center"><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>}
  </div>;
}
// What the typed area answer most likely mixed up (circumference, the diameter, a missing π, the whole circle).
function ch3Tip(ex,str){
  const r=ex.r,p=parsePiAns(str),q=r*r;
  const fr=(a,b)=>{const g=gcd(a,b);return`[${a/g}|${b/g}]`;};
  if(ex.sub==='findR'){
    const v=parseFloat((str||'').replace(',','.'));
    if(v===q)return`זה {r²}. איזה מספר כפול עצמו נותן ${q}?`;
    if(v===q/2)return`לא מחלקים ב-2, מוציאים שורש: איזה מספר כפול עצמו נותן ${q}?`;
    return`{πr² = ${q}π}, לכן {r² = ${q}}. איזה מספר כפול עצמו נותן ${q}?`;
  }
  const want=ex.sub==='calc'?q:ex.sectorArea;
  if(p&&!p.pi&&p.v===want)return`שכחתם את π: כתבו {${want}π}.`;
  const c=p?(p.pi?p.c:p.v/3.14):NaN, is=n=>Math.abs(c-n)<0.02;
  if(ex.sub==='calc'){
    if(is(2*r))return`זה ההיקף ({2πr}). השטח הוא π כפול r בריבוע: {π · ${r}²}.`;
    if(is(4*q))return`זה הקוטר בריבוע. בנוסחה יש את הרדיוס: {π · ${r}²}.`;
    if(is(r))return`צריך את r בריבוע: {${r} · ${r}}.`;
    return`{S = πr²}: כופלים {${r} · ${r}}, וה-π נשאר.`;
  }
  const f=fr(ex.angle,360);
  if(is(q))return`זה שטח כל המעגל. הגזרה היא רק ${f} ממנו.`;
  return`שטח המעגל הוא {${q}π}. הזווית היא ${f} מסיבוב שלם, לכן הגזרה היא ${f} מהשטח.`;
}

/* ═══ Chapter 4: Arc ═══ */
function genCh4(){
  const sub=pick(['arcLen','findAngle','sectorPerim']);
  const {angle,r}=pickAngleR([30,45,60,90,120,150,180],2,15,(a,r)=>(a*r)%180===0);
  return{sub,r,angle,arcCoeff:(angle*r)/180,fullCircCoeff:2*r};
}

function Ch4(){
  const [ex,setEx]=useState(()=>genCh4());
  const [fb,setFb]=useState(null);
  const [phase,setPhase]=useState(0);
  const [a1,setA1]=useState('');
  const [a2,setA2]=useState('');
  const [showInfo,setShowInfo]=useState(true);

  const totalSteps=ex.sub==='sectorPerim'?3:2;
  const allDone=phase>=totalSteps;
  const [round,setRound]=useState(0);
  const [tip,setTip]=useState(null);
  const reset=()=>{setEx(genCh4());setFb(null);setPhase(0);setA1('');setA2('');setTip(null);setRound(n=>n+1);};
  const advance=()=>{setPhase(p=>p+1);setFb(null);setA1('');setA2('');setTip(null);};
  const pass=()=>{setFb('ok');setTip(null);setTimeout(advance,600);};
  const f=(()=>{const g=gcd(ex.angle,360);return`[${ex.angle/g}|${360/g}]`;})();
  const circTip=v=>v===ex.r?`שכחתם לכפול ב-2: {2 · ${ex.r}}.`:`כופלים {2 · ${ex.r}}, וה-π נשאר.`;
  const arcTip=v=>v===ex.fullCircCoeff?`זה ההיקף כולו. הקשת היא רק ${f} ממנו.`:`הזווית היא ${f} מסיבוב שלם, לכן הקשת היא ${f} מההיקף {${ex.fullCircCoeff}π}.`;

  const checkStep=()=>{
    const v=parseInt(a1);
    const want=phase===0?ex.fullCircCoeff:ex.arcCoeff;
    if(v===want)pass();else{setFb('err');setTip(phase===0?circTip(v):arcTip(v));}
  };

  // For sector perimeter step 3, check both values
  const checkPerim=()=>{
    const vArc=parseInt(a1),vR=parseInt(a2),c=2*ex.r;
    if(vArc===ex.arcCoeff&&vR===c){pass();return;}
    setFb('err');
    setTip(vArc===ex.arcCoeff+c||vR===ex.arcCoeff+c?`π ומספר רגיל לא מתחברים: כותבים את הקשת ואת {2r} בנפרד.`
      :vArc!==ex.arcCoeff?`את הקשת מצאנו בשלב 2: {${ex.arcCoeff===1?'':ex.arcCoeff}π}.`
      :vR===ex.r?`בגזרה יש שני רדיוסים: {2 · ${ex.r}}.`:`שני הרדיוסים יחד: {2 · ${ex.r}}.`);
  };

  return <div className="content">
    {showInfo&&<div className="info-box">
      <h3>🌙 קשת</h3>
      <p>קשת היא חלק מהיקף המעגל.</p>
      <ArcSlider/>
      <div className="formula-box">L = <Frac n="θ" d="360°"/> · 2πr</div>
      <p style={{marginTop:6}}>היקף גזרה = אורך קשת + 2r</p>
      <div className="ex-card">
        <h3>דוגמה פתורה</h3>
        <div className="graph-wrap"><CircleSVG rVal={6} arcHighlight={[0,60]} sectorAngle={60} label="60°"/></div>
        <p>במעגל שהרדיוס שלו <bdi>r = 6</bdi> יש זווית מרכזית <bdi>θ = 60°</bdi>. נחשב את אורך הקשת ואת היקף הגזרה.</p>
        <ol className="ex-steps">
          <li className="ex-step"><div className="ex-text"><b>שלב 1 — היקף המעגל כולו:</b></div><div className="formula-box ex-math">2πr = 2π · 6 = 12π</div></li>
          <li className="ex-step"><div className="ex-text"><b>שלב 2 — אורך הקשת:</b> הזווית <bdi>60°</bdi> היא חלק מ-<bdi>360°</bdi>, ולכן הקשת היא אותו חלק מההיקף.</div>
            <div className="formula-box ex-math">L = <Frac n="60" d="360"/> · 12π = <Frac n="1" d="6"/> · 12π = 2π</div></li>
          <li className="ex-step"><div className="ex-text"><b>שלב 3 — היקף הגזרה:</b> אורך הקשת ועוד שני רדיוסים.</div>
            <div className="formula-box ex-math">P = 2π + 2 · 6 = 2π + 12</div></li>
        </ol>
      </div>
      <div className="center" style={{marginTop:6}}><button className="btn bp" onClick={()=>setShowInfo(false)} style={{fontSize:12}}>הבנתי ✓</button></div>
    </div>}

    <div className="card">
      <div className="card-t">{ex.sub==='arcLen'?'אורך קשת':ex.sub==='findAngle'?'מציאת זווית מקשת':'היקף גזרה'}</div>
      <div className="graph-wrap"><CircleSVG rVal={ex.r} arcHighlight={[0,ex.angle]} sectorAngle={ex.angle} sectorColor={ex.sub==='arcLen'?'rgba(3,105,161,0.06)':undefined} label={ex.sub==='findAngle'?'?':ex.angle+'°'}/></div>

      {ex.sub==='arcLen'&&<>
        <p className="hint"><bdi dir="ltr">r = {ex.r}, θ = {ex.angle}°</bdi>. חשב את אורך הקשת.</p>
        {phase>0&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ 2πr = {ex.fullCircCoeff}π</div></div>}
        {phase===0&&<div className="step-card"><div className="step-label">שלב 1 — היקף המעגל</div>
          <div className="eq-row"><span>2π·{ex.r} =</span> <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:55}} onKeyDown={e=>e.key==='Enter'&&checkStep()}/> <span>π</span></div></div>}
        {phase>1&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ L = <Frac n={ex.angle} d={360}/> · {ex.fullCircCoeff}π = {ex.arcCoeff===1?'':ex.arcCoeff}π</div></div>}
        {phase===1&&<div className="step-card"><div className="step-label">שלב 2 — אורך הקשת</div>
          <div className="eq-row"><span><Frac n={ex.angle} d={360}/> · {ex.fullCircCoeff}π =</span> <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:55}} onKeyDown={e=>e.key==='Enter'&&checkStep()}/> <span>π</span></div></div>}
      </>}

      {ex.sub==='findAngle'&&<>
        <p className="hint">אורך הקשת הוא <bdi dir="ltr">{ex.arcCoeff===1?'':ex.arcCoeff}π</bdi>, <bdi dir="ltr">r = {ex.r}</bdi>. מצא את הזווית המרכזית.</p>
        {phase>0&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ 2πr = {ex.fullCircCoeff}π</div></div>}
        {phase===0&&<div className="step-card"><div className="step-label">שלב 1 — היקף המעגל</div>
          <div className="eq-row"><span>2π·{ex.r} =</span> <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:55}} onKeyDown={e=>e.key==='Enter'&&checkStep()}/> <span>π</span></div></div>}
        {phase>1&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ θ = {ex.angle}°</div></div>}
        {phase===1&&<div className="step-card"><div className="step-label">שלב 2 — פתור</div>
          <p className="hint" dir="ltr"><Frac n="θ" d={360}/> · {ex.fullCircCoeff}π = {ex.arcCoeff===1?'':ex.arcCoeff}π</p>
          <CircEq key={round} spec={{a:ex.fullCircCoeff,x:'θ',pow:1,q:360,rhs:ex.arcCoeff}} onDone={()=>{setFb('ok');setTimeout(advance,900);}}/></div>}
      </>}

      {ex.sub==='sectorPerim'&&<>
        <p className="hint"><bdi dir="ltr">r = {ex.r}, θ = {ex.angle}°</bdi>. חשב את היקף הגזרה.</p>
        {phase>0&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ 2πr = {ex.fullCircCoeff}π</div></div>}
        {phase===0&&<div className="step-card"><div className="step-label">שלב 1 — היקף המעגל</div>
          <div className="eq-row"><span>2π·{ex.r} =</span> <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:55}} onKeyDown={e=>e.key==='Enter'&&checkStep()}/> <span>π</span></div></div>}
        {phase>1&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ L = {ex.arcCoeff===1?'':ex.arcCoeff}π</div></div>}
        {phase===1&&<div className="step-card"><div className="step-label">שלב 2 — אורך קשת</div>
          <div className="eq-row"><span><Frac n={ex.angle} d={360}/> · {ex.fullCircCoeff}π =</span> <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:55}} onKeyDown={e=>e.key==='Enter'&&checkStep()}/> <span>π</span></div></div>}
        {phase>2&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ P = {ex.arcCoeff===1?'':ex.arcCoeff}π + {2*ex.r}</div></div>}
        {phase===2&&<div className="step-card"><div className="step-label">שלב 3 — היקף גזרה = קשת + 2r</div>
          <div className="ans-row"><span>P =</span><input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:45}} onKeyDown={e=>e.key==='Enter'&&checkPerim()}/><span>π +</span>
            <input value={a2} onChange={e=>{setA2(e.target.value);setFb(null);}} style={{width:45}} onKeyDown={e=>e.key==='Enter'&&checkPerim()}/></div></div>}
      </>}

      {!allDone&&!(ex.sub==='findAngle'&&phase===1)&&<div className="center" style={{marginTop:8}}><button className="btn bg" onClick={phase===2&&ex.sub==='sectorPerim'?checkPerim:checkStep}>✓ בדוק</button></div>}
      <Fb fb={fb}/><Tip fb={fb} t={tip}/>
    </div>
    {allDone?<div className="banner">✅ כל הכבוד!<div style={{marginTop:12}}><button className="btn" style={{background:'#fff',color:'#16a34a',fontSize:17}} onClick={reset}>תרגיל חדש ↺</button></div></div>
      :<div className="center"><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>}
  </div>;
}

/* ═══ Chapter 5: Combined ═══ */
// ch5-more:start (plain JS, checked by a Node script)
/* More mixed exercises (Sulaiman, fixes board #78). Each one is a list of steps; a step has the
   text before the box (lhs), the right number (ans), what stands after the box (unit: 'π', '°' or
   nothing), the line shown once solved (done) and a tip shown after a wrong answer.
   'given' is the line of given values, 'ask' the question itself.
   In a text, "[a|b]" is drawn as the fraction a over b and "{...}" is math, kept left-to-right. */
const CH5_MORE=['rFromArea','rFromCirc','dFromArea','dFromCirc','circFromArea','arcLen','angleFromArc','sectorArea','sectorPerim','rFromArc','angleFromSector'];
function genCh5More(sub){
  const A=[30,45,60,90,120,150,180], A2=[30,45,60,90,120,180];
  const fr=(a,b)=>{const g=gcd(a,b);return`[${a/g}|${b/g}]`;};
  const pc=n=>n===1?'π':n+'π';   // 1π is written π
  // a radius and an angle that give a whole number of π: 'arc' for the arc, 'sec' for the sector area
  const ra=(kind,angles,maxR)=>{
    const {angle,r}=pickAngleR(angles,2,maxR,kind==='arc'?(a,r)=>(a*r)%180===0:(a,r)=>(a*r*r)%360===0);
    return{r,angle,v:kind==='arc'?(angle*r)/180:(angle*r*r)/360};
  };
  if(sub==='rFromArea'||sub==='dFromArea'||sub==='circFromArea'){
    const r=randInt(2,12),q=r*r;
    const s1={label:'שלב 1 — חלק ב-π',solve:`πr²=${q}π`,goal:'square',done:`r² = ${q}`};
    const s2={label:'שלב 2 — הוצא שורש',lhs:`r = √${q} =`,ans:r,unit:'',done:`r = √${q} = ${r}`,tip:`איזה מספר כפול עצמו נותן ${q}?`};
    if(sub==='rFromArea')return{sub,r,title:'משטח לרדיוס',formula:'S = π · r²',draw:{rVal:'?',inTag:`S = ${q}π`},ask:`שטח המעגל הוא {${q}π}. מצא את הרדיוס.`,steps:[s1,s2]};
    if(sub==='dFromArea')return{sub,r,title:'משטח לקוטר',formula:'S = π · r²',formula2:'d = 2r',draw:{rVal:'?',showDiam:true,dVal:'?',inTag:`S = ${q}π`},ask:`שטח המעגל הוא {${q}π}. מצא את הקוטר.`,steps:[s1,s2,
      {label:'שלב 3 — הקוטר הוא פעמיים הרדיוס',lhs:`d = 2 · ${r} =`,ans:2*r,unit:'',done:`d = 2 · ${r} = ${2*r}`,tip:`הקוטר הוא שני רדיוסים: כמה זה {2 · ${r}}?`}]};
    return{sub,r,title:'משטח להיקף',formula:'S = π · r²',formula2:'C = 2πr',draw:{rVal:'?',inTag:`S = ${q}π`},ask:`שטח המעגל הוא {${q}π}. מצא את היקפו.`,steps:[
      {label:'שלב 1 — מצא r מהשטח',solve:`πr²=${q}π`,goal:'square',lhs:'r =',ans:r,unit:'',done:`πr² = ${q}π → r = ${r}`,tip:`אחרי שמחלקים ב-π נשאר {r² = ${q}}. איזה מספר כפול עצמו נותן ${q}?`},
      {label:'שלב 2 — חשב היקף',lhs:`C = 2π · ${r} =`,ans:2*r,unit:'π',done:`C = 2π · ${r} = ${2*r}π`,tip:`כופלים {2 · ${r}}, וה-π נשאר.`}]};
  }
  if(sub==='rFromCirc'||sub==='dFromCirc'){
    const r=randInt(2,15),c=2*r;
    const findR={label:'שלב 1 — מצא r מההיקף',solve:`2πr=${c}π`,done:`2πr = ${c}π → r = ${r}`};
    if(sub==='rFromCirc')return{sub,r,title:'מהיקף לרדיוס',formula:'C = 2πr',draw:{rVal:'?',outTag:`C = ${c}π`},ask:`היקף המעגל הוא {${c}π}. מצא את הרדיוס.`,steps:[findR]};
    return{sub,r,title:'מהיקף לקוטר',formula:'C = 2πr',formula2:'d = 2r',draw:{rVal:'?',showDiam:true,dVal:'?',outTag:`C = ${c}π`},ask:`היקף המעגל הוא {${c}π}. מצא את הקוטר.`,steps:[
      findR,
      {label:'שלב 2 — הקוטר הוא פעמיים הרדיוס',lhs:`d = 2 · ${r} =`,ans:c,unit:'',done:`d = 2 · ${r} = ${c}`,tip:`הקוטר הוא שני רדיוסים: כמה זה {2 · ${r}}?`}]};
  }
  if(sub==='arcLen'||sub==='angleFromArc'||sub==='sectorPerim'||sub==='rFromArc'){
    const {r,angle,v:arc}=ra('arc',sub==='rFromArc'?A2:A,15),c=2*r;
    const fArc='{L = [θ|360°] · 2πr}';
    const circ={label:'שלב 1 — היקף המעגל כולו',lhs:`2π · ${r} =`,ans:c,unit:'π',done:`2πr = ${c}π`,tip:`כופלים {2 · ${r}}, וה-π נשאר.`};
    const arcStep={label:'שלב 2 — אורך הקשת',lhs:`L = [${angle}|360] · ${c}π =`,ans:arc,unit:'π',done:`L = [${angle}|360] · ${c}π = ${pc(arc)}`,tip:`הזווית היא ${fr(angle,360)} מסיבוב שלם, לכן הקשת היא ${fr(angle,360)} מההיקף {${c}π}.`};
    if(sub==='arcLen')return{sub,r,angle,title:'קשת מרדיוס וזווית',formula:fArc,draw:{rVal:r,angle,label:angle+'°',arc:true,arcTag:'L = ?'},given:`r = ${r} , θ = ${angle}°`,ask:'חשב את אורך הקשת.',steps:[circ,arcStep]};
    if(sub==='sectorPerim')return{sub,r,angle,title:'היקף גזרה',formula:fArc,formula2:'P = L + 2r',draw:{rVal:r,angle,label:angle+'°',arc:true},given:`r = ${r} , θ = ${angle}°`,ask:'חשב את היקף הגזרה.',steps:[circ,arcStep,
      {label:'שלב 3 — היקף גזרה = קשת + 2r',lhs:'P =',ans:arc,unit:'π',mid:'+',ans2:c,done:`P = ${pc(arc)} + ${c}`,tip:`הקשת היא {${pc(arc)}}, ושני הרדיוסים יחד הם {2 · ${r}}.`}]};
    if(sub==='angleFromArc')return{sub,r,angle,title:'זווית מקשת ורדיוס',formula:fArc,draw:{rVal:r,angle,label:'?',arc:true,arcTag:`L = ${pc(arc)}`},given:`L = ${pc(arc)} , r = ${r}`,ask:'מצא את הזווית המרכזית.',steps:[circ,
      {label:'שלב 2 — מצא את הזווית',hint:`[θ|360] · ${c}π = ${pc(arc)}`,solve:{a:c,x:'θ',pow:1,q:360,rhs:arc},done:`θ = [${arc}|${c}] · 360° = ${angle}°`}]};
    const mult=360/angle;
    return{sub,r,angle,title:'רדיוס מקשת וזווית',formula:fArc,draw:{rVal:'?',angle,label:angle+'°',arc:true,arcTag:`L = ${pc(arc)}`},given:`L = ${pc(arc)} , θ = ${angle}°`,ask:'מצא את הרדיוס.',steps:[
      {label:'שלב 1 — פתור',hint:`[${angle}|360] · 2πr = ${pc(arc)}`,hint2:`הכפל ב-${mult}:`,solve:{a:2,x:'r',pow:1,q:mult,rhs:arc},done:`r = ${r}`}]};
  }
  const {r,angle,v:sa}=ra('sec',A,12),q=r*r;
  const fSec='שטח גזרה = {[θ|360°] · πr²}';
  const full={label:'שלב 1 — שטח המעגל כולו',lhs:`π · ${r}² =`,ans:q,unit:'π',done:`πr² = ${q}π`,tip:`כופלים {${r} · ${r}}, וה-π נשאר.`};
  if(sub==='sectorArea')return{sub,r,angle,title:'גזרה מרדיוס וזווית',formula:fSec,draw:{rVal:r,angle,label:angle+'°',strong:true},given:`r = ${r} , θ = ${angle}°`,ask:'חשב את שטח הגזרה.',steps:[full,
    {label:'שלב 2 — שטח הגזרה',lhs:`[${angle}|360] · ${q}π =`,ans:sa,unit:'π',done:`[${angle}|360] · ${q}π = ${pc(sa)}`,tip:`הזווית היא ${fr(angle,360)} מסיבוב שלם, לכן הגזרה היא ${fr(angle,360)} מהשטח {${q}π}.`}]};
  return{sub:'angleFromSector',r,angle,title:'זווית משטח גזרה',formula:fSec,draw:{rVal:r,angle,label:'?',strong:true},ask:`שטח הגזרה הוא {${pc(sa)}} והרדיוס הוא ${r}. מצא את הזווית המרכזית.`,steps:[full,
    {label:'שלב 2 — מצא את הזווית',hint:`[θ|360] · ${q}π = ${pc(sa)}`,solve:{a:q,x:'θ',pow:1,q:360,rhs:sa},done:`θ = [${sa}|${q}] · 360° = ${angle}°`}]};
}
// What was typed in a box: a number, with or without the sign that stands after the box (π or °).
function ch5Num(str,unit){
  const t=(str||'').replace(/\s+/g,'').replace(/pi|פאי/gi,'π').replace(',','.');
  const m=t.match(unit==='π'?/^(\d+(?:\.\d+)?)π?$/:unit==='°'?/^(\d+(?:\.\d+)?)°?$/:/^(\d+(?:\.\d+)?)$/);
  return m?parseFloat(m[1]):NaN;
}
function ch5StepOk(st,a1,a2){
  return ch5Num(a1,st.unit)===st.ans&&(st.ans2==null||ch5Num(a2,'')===st.ans2);
}
// ch5-more:end
function Fx({t}){
  // "[a|b]" = a stacked fraction, "√36" = a real root sign (board #65)
  return String(t).split(/(\[[^|\]]+\|[^\]]+\]|√\d+)/).map((s,i)=>{const m=s.match(/^\[([^|]+)\|(.+)\]$/);
    return m?<Frac key={i} n={m[1]} d={m[2]}/>:s[0]==='√'?<Root key={i}>{s.slice(1)}</Root>:s;});
}
// a tip after a wrong answer, in the same look as chapter 6's tips
function Tip({fb,t}){return fb==='err'&&t?<p className="hint ch5-tip">💡 <Mx t={t}/></p>:null;}
// nπ over d, stacked: π, 2π, π/3 as a real fraction
function PiFrac({n,d}){const top=n===1?'π':n+'π';return d===1?<bdi dir="ltr">{top}</bdi>:<Frac n={top} d={d}/>;}
function Mx({t}){
  return String(t).split(/(\{[^}]*\})/).map((s,i)=>s[0]==='{'?<bdi key={i} dir="ltr"><Fx t={s.slice(1,-1)}/></bdi>:<Fx key={i} t={s}/>);
}
function genCh5(prev){
  const sub=pick(['circToArea','sectorToR','annulus',...CH5_MORE].filter(x=>x!==prev));
  if(CH5_MORE.includes(sub))return genCh5More(sub);
  if(sub==='circToArea'){const r=randInt(2,15);return{sub,r,circCoeff:2*r,area:r*r};}
  if(sub==='sectorToR'){
    const {angle,r}=pickAngleR([30,45,60,90,120,150,180],2,10,(a,r)=>(a*r*r)%360===0);
    return{sub,r,angle,sectorArea:(angle*r*r)/360,rSquared:r*r,mult:360/angle};
  }
  const R=randInt(6,15),r=randInt(2,R-2);
  return{sub,R,r,bigArea:R*R,smallArea:r*r,annulusArea:R*R-r*r};
}

function Ch5(){
  const [ex,setEx]=useState(()=>genCh5());
  const [fb,setFb]=useState(null);
  const [phase,setPhase]=useState(0);
  const [a1,setA1]=useState('');
  const [showInfo,setShowInfo]=useState(true);

  const [a2,setA2]=useState('');
  const [round,setRound]=useState(0);
  const [eqDone,setEqDone]=useState(false);   // the step's equation is solved; its last box is still open
  const totalSteps=ex.steps?ex.steps.length:ex.sub==='annulus'?3:2;
  const allDone=phase>=totalSteps;
  const reset=()=>{setEx(genCh5(ex.sub));setFb(null);setPhase(0);setA1('');setA2('');setEqDone(false);setTip(null);setRound(n=>n+1);};
  const advance=()=>{setPhase(p=>p+1);setFb(null);setA1('');setA2('');setEqDone(false);setTip(null);};
  const solved=()=>{setFb('ok');setTimeout(advance,900);};
  const cur=ex.steps&&ex.steps[phase];
  const eqStep=ex.steps?!!(cur&&cur.solve&&!(cur.ans!=null&&eqDone)):(phase===0&&(ex.sub==='circToArea'||ex.sub==='sectorToR'));

  const [tip,setTip]=useState(null);
  const no=t=>{setFb('err');setTip(t);};
  const checkStep=()=>{
    if(ex.steps){if(ch5StepOk(ex.steps[phase],a1,a2)){setFb('ok');setTimeout(advance,600);}else setFb('err');return;}
    const v=parseInt(a1);
    if(ex.sub==='circToArea'){
      if(v===ex.area){setFb('ok');setTimeout(advance,600);}
      else no(v===2*ex.r?`זה ההיקף שוב. השטח הוא {π · ${ex.r}²}.`:`כופלים {${ex.r} · ${ex.r}}, וה-π נשאר.`);
    } else if(ex.sub==='sectorToR'){
      if(v===ex.r){setFb('ok');setTimeout(advance,600);}
      else no(v===ex.rSquared/2?`לא מחלקים ב-2, מוציאים שורש: איזה מספר כפול עצמו נותן ${ex.rSquared}?`:`איזה מספר כפול עצמו נותן ${ex.rSquared}?`);
    } else {
      if(phase===0){if(v===ex.bigArea){setFb('ok');setTimeout(advance,600);}else no(v===2*ex.R?`זה היקף, לא שטח. כופלים {${ex.R} · ${ex.R}}.`:`כופלים {${ex.R} · ${ex.R}}, וה-π נשאר.`);}
      else if(phase===1){if(v===ex.smallArea){setFb('ok');setTimeout(advance,600);}else no(v===2*ex.r?`זה היקף, לא שטח. כופלים {${ex.r} · ${ex.r}}.`:`כופלים {${ex.r} · ${ex.r}}, וה-π נשאר.`);}
      else{if(v===ex.annulusArea){setFb('ok');setTimeout(advance,600);}
        else no(v===ex.bigArea+ex.smallArea?'הטבעת היא המעגל הגדול בלי החור: מחסרים, לא מחברים.':v===(ex.R-ex.r)**2?`לא מחסרים את הרדיוסים לפני ההעלאה בריבוע: מחסרים את השטחים, {${ex.bigArea} − ${ex.smallArea}}.`:`מחסרים את השטחים: {${ex.bigArea} − ${ex.smallArea}}.`);}
    }
  };

  function AnnulusSVG(){
    const W=300,H=260,cx=150,cy=130;
    const sr1=80,sr2=Math.round(80*ex.r/ex.R);
    return <svg viewBox={`0 0 ${W} ${H}`} style={{width:280,height:'auto',direction:'ltr'}}>
      <circle cx={cx} cy={cy} r={sr1} fill="rgba(3,105,161,0.15)" stroke="#2563eb" strokeWidth={2.5}/>
      <circle cx={cx} cy={cy} r={sr2} fill="#fff" stroke="#0369a1" strokeWidth={2}/>
      <circle cx={cx} cy={cy} r={3} fill="#334155"/>
      {(()=>{const o=pt(cx,cy,sr2>=22?12:sr2+10,225);   // inside the hole when it is big enough, never on its edge
        return <text x={o.x} y={o.y} textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="700" fill="#334155">O</text>;})()}
      <line x1={cx} y1={cy} x2={cx+sr1} y2={cy} stroke="#dc2626" strokeWidth={2}/>
      <text x={cx+sr1+6} y={cy} dominantBaseline="central" fontSize="12" fontWeight="700" fill="#dc2626">R = {ex.R}</text>
      <line x1={cx} y1={cy} x2={cx} y2={cy-sr2} stroke="#ea580c" strokeWidth={2}/>
      <text x={cx-6} y={sr2>=56?cy-sr2/2:cy-sr2-10} dominantBaseline="central" textAnchor="end" fontSize="12" fontWeight="700" fill="#ea580c">r = {ex.r}</text>
    </svg>;
  }

  return <div className="content">
    {showInfo&&<div className="info-box">
      <h3>🧩 הכל יחד</h3>
      <p>תרגילים משולבים — שימוש בכמה נוסחאות יחד.</p>
      <div className="center" style={{marginTop:6}}><button className="btn bp" onClick={()=>setShowInfo(false)} style={{fontSize:12}}>הבנתי ✓</button></div>
    </div>}

    <div className="card">
      <div className="card-t">{ex.steps?ex.title:ex.sub==='circToArea'?'מהיקף לשטח':ex.sub==='sectorToR'?'מגזרה לרדיוס':'שטח טבעת'}</div>

      {ex.steps&&<>
        <div className="area-q">
          <div className="graph-wrap"><CircleSVG rVal={ex.draw.rVal} showDiam={ex.draw.showDiam} dVal={ex.draw.dVal}
            sectorAngle={ex.draw.angle} label={ex.draw.label} sectorColor={ex.draw.strong?'rgba(3,105,161,0.28)':undefined}
            arcHighlight={ex.draw.arc?[0,ex.draw.angle]:null}
            extra={<>
              {ex.draw.inTag&&<text x={150} y={ex.draw.showDiam?84:90} textAnchor="middle" fontSize="14" fontWeight="700" fill="#0369a1">{ex.draw.inTag}</text>}
              {ex.draw.outTag&&<text x={150} y={36} textAnchor="middle" fontSize="14" fontWeight="700" fill="#2563eb">{ex.draw.outTag}</text>}
              {ex.draw.arcTag&&(()=>{const m=ex.draw.angle/2,q=pt(150,130,94,m);
                return <text x={q.x} y={m>80?q.y-2:q.y} textAnchor={m>80?'middle':'start'} dominantBaseline={m>80?undefined:'central'} fontSize="14" fontWeight="700" fill="#ea580c">{ex.draw.arcTag}</text>;})()}
            </>}/></div>
          <div className="area-f">
            <small>הנוסחה</small>
            {ex.formula[0]==='{'?<b dir="ltr"><Fx t={ex.formula.slice(1,-1)}/></b>:ex.formula.includes('[')?<span><Mx t={ex.formula}/></span>:<b dir="ltr">{ex.formula}</b>}
            {ex.formula2&&<b dir="ltr">{ex.formula2}</b>}
          </div>
        </div>
        {ex.given&&<p className="hint area-hint" dir="ltr">{ex.given}</p>}
        <p className="hint area-hint"><Mx t={ex.ask}/></p>
        {ex.steps.map((st,i)=>i<phase
          ?<div key={i} className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}><span>✓ <Fx t={st.done}/></span></div></div>
          :i===phase?<div key={i} className="step-card"><div className="step-label">{st.label}</div>
            {st.hint&&<p className="hint" dir="ltr"><Fx t={st.hint}/></p>}
            {st.hint2&&!st.solve&&<p className="hint">{st.hint2}</p>}
            {st.solve&&<CircEq key={round+'-'+i} spec={st.solve} goal={st.goal} hint={st.hint2} onDone={()=>st.ans!=null?setEqDone(true):solved()}/>}
            {(!st.solve||eqDone)&&<div className="eq-row"><span><Fx t={st.lhs}/></span> <input value={a1} aria-label={st.label} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:55}} onKeyDown={e=>e.key==='Enter'&&checkStep()}/>
              {st.unit&&<span>{st.unit}</span>}
              {st.ans2!=null&&<><span>{st.mid}</span> <input value={a2} aria-label="2r" onChange={e=>{setA2(e.target.value);setFb(null);}} style={{width:55}} onKeyDown={e=>e.key==='Enter'&&checkStep()}/></>}</div>}
            {fb==='err'&&st.tip&&<p className="hint ch5-tip">💡 <Mx t={st.tip}/></p>}</div>
          :null)}
      </>}

      {ex.sub==='circToArea'&&<>
        <div className="graph-wrap"><CircleSVG rVal="?"/></div>
        <p className="hint">היקף המעגל הוא <bdi dir="ltr">{ex.circCoeff}π</bdi>. מצא את שטחו.</p>
        {phase>0&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ 2πr = {ex.circCoeff}π → r = {ex.r}</div></div>}
        {phase===0&&<div className="step-card"><div className="step-label">שלב 1 — מצא r מהיקף</div>
          <CircEq key={round} spec={`2πr=${ex.circCoeff}π`} onDone={solved}/></div>}
        {phase>1&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ S = π · {ex.r}² = {ex.area}π</div></div>}
        {phase===1&&<div className="step-card"><div className="step-label">שלב 2 — חשב שטח</div>
          <div className="eq-row"><span>S = π·{ex.r}² =</span> <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:55}} onKeyDown={e=>e.key==='Enter'&&checkStep()}/> <span>π</span></div></div>}
      </>}

      {ex.sub==='sectorToR'&&<>
        <div className="graph-wrap"><CircleSVG rVal="?" sectorAngle={ex.angle} label={ex.angle+'°'}/></div>
        <p className="hint">שטח הגזרה הוא <bdi dir="ltr">{ex.sectorArea===1?'':ex.sectorArea}π</bdi>, <bdi dir="ltr">θ = {ex.angle}°</bdi>. מצא את הרדיוס.</p>
        {phase>0&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ r² = {ex.rSquared}</div></div>}
        {phase===0&&<div className="step-card"><div className="step-label">שלב 1 — פתור</div>
          <p className="hint" dir="ltr"><Frac n={ex.angle} d={360}/> · πr² = {ex.sectorArea===1?'':ex.sectorArea}π</p>
          <CircEq key={round} spec={(({p,q})=>({a:p,x:'r',pow:2,q,rhs:ex.sectorArea}))(turnPart(ex.angle))} goal="square" hint={`הכפל ב-${turnPart(ex.angle).q}:`} onDone={solved}/></div>}
        {phase>1&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ r = {ex.r}</div></div>}
        {phase===1&&<div className="step-card"><div className="step-label">שלב 2 — הוצא שורש</div>
          <div className="eq-row"><span>r = <Root>{ex.rSquared}</Root> =</span> <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:55}} onKeyDown={e=>e.key==='Enter'&&checkStep()}/></div></div>}
      </>}

      {ex.sub==='annulus'&&<>
        <div className="graph-wrap"><AnnulusSVG/></div>
        <p className="hint"><bdi dir="ltr">R = {ex.R}, r = {ex.r}</bdi>. חשב את שטח הטבעת (השטח בין שני המעגלים).</p>
        {phase>0&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ S₁ = π·{ex.R}² = {ex.bigArea}π</div></div>}
        {phase===0&&<div className="step-card"><div className="step-label">שלב 1 — שטח המעגל הגדול</div>
          <div className="eq-row"><span>S₁ = π·{ex.R}² =</span> <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:55}} onKeyDown={e=>e.key==='Enter'&&checkStep()}/> <span>π</span></div></div>}
        {phase>1&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ S₂ = π·{ex.r}² = {ex.smallArea}π</div></div>}
        {phase===1&&<div className="step-card"><div className="step-label">שלב 2 — שטח המעגל הקטן</div>
          <div className="eq-row"><span>S₂ = π·{ex.r}² =</span> <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:55}} onKeyDown={e=>e.key==='Enter'&&checkStep()}/> <span>π</span></div></div>}
        {phase>2&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ S = {ex.bigArea}π − {ex.smallArea}π = {ex.annulusArea}π</div></div>}
        {phase===2&&<div className="step-card"><div className="step-label">שלב 3 — שטח הטבעת</div>
          <div className="eq-row"><span>{ex.bigArea}π − {ex.smallArea}π =</span> <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:55}} onKeyDown={e=>e.key==='Enter'&&checkStep()}/> <span>π</span></div></div>}
      </>}

      {!allDone&&!eqStep&&<div className="center" style={{marginTop:8}}><button className="btn bg" onClick={checkStep}>✓ בדוק</button></div>}
      <Fb fb={fb}/>{!ex.steps&&<Tip fb={fb} t={tip}/>}
    </div>
    {allDone?<div className="banner">✅ כל הכבוד!<div style={{marginTop:12}}><button className="btn" style={{background:'#fff',color:'#16a34a',fontSize:17}} onClick={reset}>תרגיל חדש ↺</button></div></div>
      :<div className="center"><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>}
  </div>;
}

/* ═══ Chapter 6: Radians ═══ */
const radVals=[
  {deg:30,num:1,den:6},{deg:45,num:1,den:4},{deg:60,num:1,den:3},
  {deg:90,num:1,den:2},{deg:120,num:2,den:3},{deg:150,num:5,den:6},
  {deg:180,num:1,den:1},{deg:270,num:3,den:2},{deg:360,num:2,den:1}
];

/* Radians, right after the introduction, in three sub-chapters (Sulaiman, fixes board #49):
   א — degrees, ב — what a radian is, ג — how the two are related. */
const turnFracs=[
  {num:1,den:4,deg:90},{num:1,den:2,deg:180},{num:1,den:8,deg:45},{num:1,den:3,deg:120},{num:1,den:6,deg:60},
  {num:3,den:4,deg:270},{num:1,den:12,deg:30},{num:2,den:3,deg:240},{num:3,den:8,deg:135},{num:5,den:6,deg:300}
];
function genCh6(part){
  if(part===0){
    const sub=pick(['fracToDeg','degToFrac']);
    const f=pick(turnFracs);
    const others=turnFracs.filter(x=>x.deg!==f.deg);
    for(let i=others.length-1;i>0;i--){const j=randInt(0,i);[others[i],others[j]]=[others[j],others[i]];}
    const opts=[f,...others.slice(0,3)];
    for(let i=3;i>0;i--){const j=randInt(0,i);[opts[i],opts[j]]=[opts[j],opts[i]];}
    return{sub,...f,opts};
  }
  if(part===1){
    const sub=pick(['thetaArc','arcRad']);
    if(sub==='thetaArc'){
      const r=randInt(2,9),theta=pick([1,2,3,0.5,1.5,2.5]);
      return{sub,r,theta,L:r*theta};
    }
    const {angle,r}=pickAngleR(radVals.slice(0,7).map(v=>v.deg),2,12,(a,r)=>(a*r)%180===0);
    const rv=radVals.find(v=>v.deg===angle);
    return{sub,...rv,r,arcCoeff:(r*rv.num)/rv.den};
  }
  const sub=pick(['degToRad','radToDeg']);
  const rv=pick(radVals.slice(0,7));
  return{sub,...rv};
}

function Ch6(){
  const [part,setPart]=useState(0);
  return <>
    <div className="content" style={{marginBottom:0}}>
      <div className="sub-tabs">
        {['א. מעלות','ב. רדיאנים','ג. הקשר ביניהם'].map((l,i)=><button key={i} className={`sub-tab-btn ${part===i?'active':''}`} onClick={()=>setPart(i)}>{l}</button>)}
        <MoreBtn list={CIRC_MORE.rad} on={part===3} pick={()=>setPart(3)}/>
      </div>
    </div>
    {part===3?<MorePanel key="more" list={CIRC_MORE.rad}/>:<RadPart key={part} part={part}/>}
  </>;
}

function RadPart({part}){
  const [ex,setEx]=useState(()=>genCh6(part));
  const [fb,setFb]=useState(null);
  const [phase,setPhase]=useState(0);
  const [a1,setA1]=useState('');
  const [a2,setA2]=useState('');
  const [showInfo,setShowInfo]=useState(true);

  const totalSteps=ex.sub==='degToRad'||ex.sub==='radToDeg'?2:1;
  const allDone=phase>=totalSteps;
  const [tip,setTip]=useState(null);
  const reset=()=>{const k=e=>e.sub+e.deg+'|'+e.r+'|'+e.theta;let e=genCh6(part);for(let i=0;i<8&&k(e)===k(ex);i++)e=genCh6(part);
    setEx(e);setFb(null);setPhase(0);setA1('');setA2('');setTip(null);};
  const advance=()=>{setPhase(p=>p+1);setFb(null);setA1('');setA2('');setTip(null);};
  const pass=()=>{setFb('ok');setTip(null);setTimeout(advance,600);};
  const no=t=>{setFb('err');setTip(t);};
  const fr=`[${ex.num}|${ex.den}]`;

  const checkStep=()=>{
    if(ex.sub==='degToRad'){
      if(phase===0){if(parseInt(a1)===ex.deg)pass();else no(`מציבים את מספר המעלות במקום deg: {${ex.deg}}.`);}
      else{
        const n=a1.trim()===''&&a2.trim()!==''?1:parseInt(a1),d=a2.trim()===''&&a1.trim()!==''?1:parseInt(a2);
        // "פשט": only the fully reduced fraction finishes the step; an equal, unreduced one gets a nudge
        if(n===ex.num&&d===ex.den)pass();
        else if(!isNaN(n)&&!isNaN(d)&&d>0&&n*ex.den===d*ex.num)no(`השבר שווה, אבל אפשר לצמצם עוד: מחלקים את ${n} ואת ${d} ב-${gcd(n,d)}.`);
        else no(`מצמצמים את [${ex.deg}|180]: מחלקים את המונה ואת המכנה באותו מספר.`);
      }
    } else if(ex.sub==='radToDeg'){
      if(phase===0){if(parseInt(a1)===ex.num&&parseInt(a2)===ex.den)pass();
        else no(ex.den===1?`π הוא {1π}: במונה ${ex.num} ובמכנה 1.`:`מציבים את השבר שליד π: במונה ${ex.num} ובמכנה ${ex.den}.`);}
      else{if(parseInt(a1)===ex.deg)pass();
        else no(ex.den===1?`כופלים: {${ex.num} · 180}.`:`מחלקים {180 : ${ex.den} = ${180/ex.den}}, ואז כופלים ב-${ex.num}.`);}
    } else if(ex.sub==='arcRad'){
      if(parseInt(a1)===ex.arcCoeff)pass();
      else no(parseInt(a1)===ex.r?`צריך לכפול את ${ex.r} גם ב-${fr}.`:`{L = r · θ}: כופלים ${ex.r} ב-${fr}, וה-π נשאר.`);
    } else if(ex.sub==='fracToDeg'){
      const v=parseInt(a1);
      if(v===ex.deg)pass();
      else no(ex.num>1&&v===360/ex.den?`זה רק [1|${ex.den}] מסיבוב. צריך ${fr}: כפול ${ex.num}.`:`כופלים את החלק ב-360: {360 : ${ex.den}}${ex.num>1?`, ואז כפול ${ex.num}`:''}.`);
    } else if(ex.sub==='degToFrac'){
      if(a1===String(ex.deg))pass();else no(`כמה מתוך 360? כותבים [${ex.deg}|360] ומצמצמים.`);
    } else {
      const v=numOrFrac(a1);   // 2.5 or 5/2
      if(!isNaN(v)&&Math.abs(v-ex.theta)<1e-9)pass();
      else no(Math.abs(v-ex.L*ex.r)<1e-9?`מחלקים, לא כופלים: [${ex.L}|${ex.r}].`:Math.abs(v-ex.r/ex.L)<1e-9?`הפוך: אורך הקשת חלקי הרדיוס, [${ex.L}|${ex.r}].`:`זווית ברדיאנים = אורך הקשת חלקי הרדיוס: [${ex.L}|${ex.r}].`);
    }
  };

  const title={fracToDeg:'חלק מסיבוב → מעלות',degToFrac:'מעלות → חלק מסיבוב',thetaArc:'זווית ברדיאנים',arcRad:'אורך קשת ברדיאנים',degToRad:'מעלות → רדיאנים',radToDeg:'רדיאנים → מעלות'}[ex.sub];

  return <div className="content">
    {showInfo&&part===0&&<div className="info-box">
      <h3>🕐 מעלות</h3>
      <p>מחלקים סיבוב שלם ל-<b>360</b> חלקים שווים. כל חלק הוא <b>מעלה</b> אחת (1°).</p>
      <div className="rad-facts">
        <span>רבע סיבוב = <b>90°</b> (זווית ישרה)</span>
        <span>חצי סיבוב = <b>180°</b> (זווית שטוחה)</span>
        <span>סיבוב שלם = <b>360°</b></span>
      </div>
      <p style={{marginTop:6}}>כדי לדעת כמה מעלות יש בחלק מסיבוב, כופלים את החלק ב-360. למשל: <Frac n={1} d={8}/> מסיבוב = <bdi dir="ltr">360 : 8 = 45°</bdi></p>
      <div className="center" style={{marginTop:6}}><button className="btn bp" onClick={()=>setShowInfo(false)} style={{fontSize:12}}>הבנתי ✓</button></div>
    </div>}
    {showInfo&&part===1&&<div className="info-box">
      <h3>📏 רדיאנים</h3>
      <div className="rad-def">
        <CircleSVG sectorAngle={57.3} arcHighlight={[0,57.3]} label="1 rad" extra={<ArcTag deg={57.3} t="r" color="#dc2626"/>}/>
        <div>
          <p><b>רדיאן</b> הוא דרך נוספת למדוד זווית, בעזרת הרדיוס עצמו: מניחים קשת שאורכה <b>בדיוק כמו הרדיוס</b> על קו המעגל. הזווית שהיא יוצרת במרכז היא <b>רדיאן אחד</b> (בערך 57°).</p>
          <p>זווית ברדיאנים = אורך הקשת חלקי הרדיוס: <span className="circ-nowrap"><bdi dir="ltr">θ = <Frac n="L" d="r"/></bdi>,</span> ולכן <span className="circ-nowrap"><bdi dir="ltr">L = r · θ</bdi>.</span></p>
          <p>לאורך מעגל שלם נכנסים קצת יותר מ-6 רדיוסים: בדיוק <b><bdi dir="ltr">2π</bdi></b> (π הוא בערך 3.14, נכיר אותו מקרוב בפרק ההיקף). לכן סיבוב שלם = <b><bdi dir="ltr">2π</bdi> רדיאנים</b>.</p>
        </div>
      </div>
      <RadWrap/>
      <div className="center" style={{marginTop:6}}><button className="btn bp" onClick={()=>setShowInfo(false)} style={{fontSize:12}}>הבנתי ✓</button></div>
    </div>}
    {showInfo&&part===2&&<div className="info-box">
      <h3>🔄 הקשר בין מעלות לרדיאנים</h3>
      <p>חצי סיבוב הוא 180°, והוא גם π רדיאנים. לכן: <b><bdi dir="ltr">π rad = 180°</bdi></b></p>
      <div className="formula-box" style={{fontSize:16}}>rad = deg · <Frac n="π" d={180}/> &nbsp;|&nbsp; deg = rad · <Frac n={180} d="π"/></div>
      <table className="rad-table" style={{marginTop:10}}>
        <thead><tr><th>מעלות</th><th>0°</th><th>30°</th><th>45°</th><th>60°</th><th>90°</th><th>180°</th><th>360°</th></tr></thead>
        <tbody><tr><td><strong>רדיאנים</strong></td><td>0</td><td><PiFrac n={1} d={6}/></td><td><PiFrac n={1} d={4}/></td><td><PiFrac n={1} d={3}/></td><td><PiFrac n={1} d={2}/></td><td>π</td><td>2π</td></tr></tbody>
      </table>
      <div className="center" style={{marginTop:6}}><button className="btn bp" onClick={()=>setShowInfo(false)} style={{fontSize:12}}>הבנתי ✓</button></div>
    </div>}

    <div className="card">
      <div className="card-t">{title}</div>

      {ex.sub==='fracToDeg'&&<>
        <div className="graph-wrap"><CircleSVG sectorAngle={ex.deg} sectorColor="rgba(234,88,12,0.18)"/></div>
        <p className="hint" style={{fontSize:16}}>הזווית המסומנת היא <Frac n={ex.num} d={ex.den}/> מסיבוב שלם. כמה מעלות היא?</p>
        {phase>0?<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ <bdi dir="ltr">360 · <Frac n={ex.num} d={ex.den}/> = {ex.deg}°</bdi></div></div>
          :<div className="ans-row"><input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:60}} onKeyDown={e=>e.key==='Enter'&&checkStep()}/><span>°</span></div>}
      </>}

      {ex.sub==='degToFrac'&&<>
        <p className="hint" style={{fontSize:16}}>איזה חלק מסיבוב שלם היא זווית של <b><bdi dir="ltr">{ex.deg}°</bdi></b>?</p>
        <div className="choice-row">
          {ex.opts.map(o=><button key={o.deg} className={`choice-btn rad-frac ${a1===String(o.deg)?'active':''} ${allDone&&o.deg===ex.deg?'correct':''}`}
            onClick={()=>{if(!allDone){setA1(String(o.deg));setFb(null);}}} disabled={allDone}><Frac n={o.num} d={o.den}/></button>)}
        </div>
        {allDone&&<div className="graph-wrap"><CircleSVG sectorAngle={ex.deg} sectorColor="rgba(234,88,12,0.18)" label={ex.deg+'°'}/></div>}
      </>}

      {ex.sub==='thetaArc'&&<>
        <div className="graph-wrap"><CircleSVG rVal={ex.r} arcHighlight={[0,ex.theta*180/Math.PI]} sectorAngle={ex.theta*180/Math.PI} sectorColor="rgba(3,105,161,0.08)"
          extra={<ArcTag deg={ex.theta*180/Math.PI} t={'L = '+ex.L}/>}/></div>
        <p className="hint" style={{fontSize:16}}>הרדיוס הוא {ex.r}, ואורך הקשת הכתומה הוא {ex.L}. מה הזווית ברדיאנים?</p>
        {phase>0?<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ <bdi dir="ltr">θ = {ex.L} : {ex.r} = {ex.theta} rad</bdi></div></div>
          :<div className="eq-row">θ = <input value={a1} data-kp-extras="/" onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:60}} onKeyDown={e=>e.key==='Enter'&&checkStep()}/> rad</div>}
      </>}

      {ex.sub==='degToRad'&&<>
        <p className="hint" style={{fontSize:16}}>המר <bdi dir="ltr">{ex.deg}°</bdi> לרדיאנים</p>
        {phase>0&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ {ex.deg} · <Frac n="π" d={180}/></div></div>}
        {phase===0&&<div className="step-card"><div className="step-label">שלב 1 — כתוב נוסחה</div>
          <div className="eq-row"><input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:50}} onKeyDown={e=>e.key==='Enter'&&checkStep()}/> · <Frac n="π" d={180}/></div></div>}
        {phase>1&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ <PiFrac n={ex.num} d={ex.den}/></div></div>}
        {phase===1&&<div className="step-card"><div className="step-label">שלב 2 — פשט</div>
          <div className="ans-row"><span className="circ-ifrac"><span className="circ-ifrac-n"><input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:44}} placeholder="מונה" aria-label="מונה"/><span>π</span></span>
            <span className="circ-ifrac-d"><input value={a2} onChange={e=>{setA2(e.target.value);setFb(null);}} style={{width:44}} placeholder="מכנה" aria-label="מכנה" onKeyDown={e=>e.key==='Enter'&&checkStep()}/></span></span></div>
          <p className="hint">(למשל: <PiFrac n={1} d={3}/> → מונה=1, מכנה=3)</p></div>}
      </>}

      {ex.sub==='radToDeg'&&<>
        <p className="hint" style={{fontSize:16}}>המר <PiFrac n={ex.num} d={ex.den}/> רדיאנים למעלות</p>
        {phase>0&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ <Frac n={ex.num} d={ex.den}/> · 180</div></div>}
        {phase===0&&<div className="step-card"><div className="step-label">שלב 1 — הצב בנוסחה</div>
          <p className="hint circ-cancel">ה-π במונה וה-π במכנה מצטמצמים: <bdi dir="ltr">{ex.den===1?<>{ex.num>1?ex.num:''}<s>π</s></>:<Frac n={<>{ex.num>1?ex.num:''}<s>π</s></>} d={ex.den}/>} · <Frac n={180} d={<s>π</s>}/></bdi></p>
          <div className="eq-row"><span className="circ-ifrac"><span className="circ-ifrac-n"><input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:40}} aria-label="מונה"/></span><span className="circ-ifrac-d"><input value={a2} onChange={e=>{setA2(e.target.value);setFb(null);}} style={{width:40}} aria-label="מכנה" onKeyDown={e=>e.key==='Enter'&&checkStep()}/></span></span> · 180</div></div>}
        {phase>1&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ {ex.deg}°</div></div>}
        {phase===1&&<div className="step-card"><div className="step-label">שלב 2 — חשב</div>
          <div className="ans-row"><input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:55}} onKeyDown={e=>e.key==='Enter'&&checkStep()}/><span>°</span></div></div>}
      </>}

      {ex.sub==='arcRad'&&<>
        <div className="graph-wrap"><CircleSVG rVal={ex.r} arcHighlight={[0,ex.deg]} sectorAngle={ex.deg} sectorColor="rgba(3,105,161,0.08)" label={fmtFrac(ex.num,ex.den)}/></div>
        <p className="hint"><bdi dir="ltr">r = {ex.r}, θ = <PiFrac n={ex.num} d={ex.den}/> rad</bdi>. חשב אורך קשת.</p>
        <div className="formula-box" style={{fontSize:16}}>L = r · θ = {ex.r} · <PiFrac n={ex.num} d={ex.den}/></div>
        {phase>0&&<div className="step-card done"><div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ L = {ex.arcCoeff===1?'':ex.arcCoeff}π</div></div>}
        {phase===0&&<div className="step-card"><div className="step-label">חשב</div>
          <div className="eq-row">L = <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} style={{width:55}} onKeyDown={e=>e.key==='Enter'&&checkStep()}/> π</div></div>}
      </>}

      {!allDone&&<div className="center" style={{marginTop:8}}><button className="btn bg" onClick={checkStep}>✓ בדוק</button></div>}
      <Fb fb={fb}/><Tip fb={fb} t={tip}/>
    </div>
    {allDone?<div className="banner">✅ כל הכבוד!<div style={{marginTop:12}}><button className="btn" style={{background:'#fff',color:'#16a34a',fontSize:17}} onClick={reset}>תרגיל חדש ↺</button></div></div>
      :<div className="center"><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>}
  </div>;
}

/* ═══ App ═══ */
function App(){
  const [ch,setCh]=useState(0);
  // radians come right after the introduction (Sulaiman, fixes board #49)
  const chs=[
    {name:'1. היכרות',comp:Ch1},{name:'2. רדיאנים',comp:Ch6},{name:'3. היקף',comp:Ch2},
    {name:'4. שטח',comp:Ch3},{name:'5. קשת',comp:Ch4},{name:'6. הכל יחד',comp:Ch5}
  ];
  const Comp=chs[ch].comp;
  return <>
    <div className="hdr">
      <div className="hdr-title">מעגל</div>
      <div className="ch-btns">
        {chs.map((c,i)=><button key={i} className={`ch-btn ${ch===i?'active':''}`} onClick={()=>setCh(i)}>{c.name}</button>)}
      </div>
    </div>
    <GeoHost key={ch} Base={Comp} list={CIRC_MORE[chs[ch].name]}/>
  </>;
}

// ===== END ORIGINAL =====
// the "תרגול נוסף" types draw their picture with his circle (types/circ-ui.jsx; loaded lazily)
export { CircleSVG };

/* ═══ Two "see it" moments (improve pass 2026-12-11, Abed: "more creative and more understandable") ═══
   Plain SVG + one requestAnimationFrame loop, no library; with reduced motion the roll jumps to its end.
   Styles: src/styles/topic-fixes.css, prefix circ-. */
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const reducedMotion = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

// היקף: roll the circle one full turn. Its orange rim is laid down on the ground as it rolls, and the
// ground line comes out exactly π diameters long: three diameters and a bit.
function PiRoll() {
  const R = 30, D = 2 * R, X0 = 34, G = 104, LEN = Math.PI * D;   // X0 = where the wheel touches the ground at the start
  const [t, setT] = React.useState(0);           // 0 … 1 = part of the full turn
  const [playing, setPlaying] = React.useState(false);
  const raf = React.useRef(0);
  React.useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const play = () => {
    cancelAnimationFrame(raf.current);
    if (reducedMotion()) { setT(1); return; }
    const from = t >= 0.999 ? 0 : t, ms = 2400 * (1 - from), t0 = performance.now();   // at the end (or a hair before it) "roll again" starts over
    setPlaying(true);
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      setT(from + (1 - from) * easeIO(k));
      if (k < 1) raf.current = requestAnimationFrame(step); else setPlaying(false);
    };
    raf.current = requestAnimationFrame(step);
  };
  const th = 360 * t, cx = X0 + LEN * t, cy = G - R;
  const rest = 360 - th;                         // rim still painted: from the touching point, counter-clockwise
  const startPt = pt(cx, cy, R, -90 - th);       // the rim point that touched the ground first
  const done = t >= 0.999;
  return <div className="circ-roll">
    <svg viewBox="0 34 300 134" role="img" aria-label="מעגל מתגלגל סיבוב שלם, וקו המעגל נפרש על הקרקע: אורכו שלושה קטרים ועוד קצת">
      <line x1="14" y1={G} x2="290" y2={G} stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round"/>
      {/* three diameters laid along the ground, to compare */}
      {[0, 1, 2].map((k) => <g key={k} className={done ? 'circ-roll-d on' : 'circ-roll-d'}>
        <rect x={X0 + k * D + 1} y={G + 10} width={D - 2} height="7" rx="3.5" fill={k % 2 ? '#4ade80' : '#16a34a'}/>
        <text x={X0 + k * D + D / 2} y={G + 32} textAnchor="middle" fontSize="13" fontWeight="700" fill="#15803d">d</text>
      </g>)}
      {done && <g className="circ-roll-pi">
        <line x1={X0 + LEN} y1={G - 4} x2={X0 + LEN} y2={G + 40} stroke="#ea580c" strokeWidth="1.5" strokeDasharray="3 3"/>
        <text x={X0 + LEN} y={G + 56} textAnchor="middle" fontSize="13" fontWeight="800" fill="#c2410c">πd ≈ 3.14d</text>
      </g>}
      {/* the unrolled rim */}
      {t > 0.002 && <line x1={X0} y1={G} x2={cx} y2={G} stroke="#ea580c" strokeWidth="5" strokeLinecap="round"/>}
      <line x1={X0} y1={G - 7} x2={X0} y2={G + 7} stroke="#64748b" strokeWidth="1.5"/>
      {/* the wheel */}
      <circle cx={cx} cy={cy} r={R} fill="#f0f9ff" stroke="#bfdbfe" strokeWidth="2"/>
      {rest > 359.5 ? <circle cx={cx} cy={cy} r={R} fill="none" stroke="#ea580c" strokeWidth="4"/>
        : rest > 0.5 && <path d={arcD(cx, cy, R, -90, -90 + rest)} fill="none" stroke="#ea580c" strokeWidth="4" strokeLinecap="round"/>}
      <g transform={`rotate(${th} ${cx} ${cy})`}>
        <line x1={cx - R} y1={cy} x2={cx + R} y2={cy} stroke="#16a34a" strokeWidth="2.5"/>
      </g>
      {/* "d" stays upright, beside the turning diameter on its upper side */}
      {(() => { const f = th * Math.PI / 180, s = Math.cos(f) >= 0 ? 1 : -1;
        return <text x={cx + 11 * s * Math.sin(f)} y={cy - 11 * s * Math.cos(f)} textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="700" fill="#15803d">d</text>; })()}
      <circle cx={cx} cy={cy} r="2.5" fill="#334155"/>
      <circle cx={startPt.x} cy={startPt.y} r="4" fill="#dc2626" stroke="#fff" strokeWidth="1.5"/>
    </svg>
    <div className="circ-roll-ctl">
      <button type="button" className="circ-roll-btn" onClick={play} disabled={playing}>
        {done ? '↺ לגלגל שוב' : t > 0 ? '▶ להמשיך לגלגל' : '▶ לגלגל את המעגל'}</button>
      <input type="range" min="0" max="1000" value={Math.round(t * 1000)} dir="ltr" aria-label="כמה המעגל התגלגל"
        onChange={(e) => { cancelAnimationFrame(raf.current); setPlaying(false); setT(+e.target.value / 1000); }}/>
    </div>
    <p className={'circ-roll-say' + (done ? ' on' : '')}>{done
      ? <>סיבוב שלם פורש את כל קו המעגל: שלושה קטרים ועוד קצת, בדיוק <b>π</b> קטרים. לכן <bdi dir="ltr">C = πd = 2πr</bdi>.</>
      : <>גלגלו את המעגל סיבוב שלם: הקו הכתום שעל המעגל נפרש על הקרקע. כמה קטרים ייכנסו בו?</>}</p>
  </div>;
}

// קשת: drag the angle; the sector grows, and the orange arc is the same part of the whole circumference
// (the bar under the circle is the circumference unrolled).
function ArcSlider() {
  const [a, setA] = React.useState(90);
  const cx = 150, cy = 80, r = 62, X1 = 30, X2 = 270, BY = 182;
  const g = gcd(a, 360), part = (X2 - X1) * a / 360;
  const pa = pt(cx, cy, r, a);
  return <div className="circ-arc">
    <svg viewBox="0 0 300 200" role="img" aria-label={`גזרה של ${a} מעלות; הקשת שלה היא אותו חלק מההיקף`}>
      <path d={secD(cx, cy, r, 0, a)} fill="rgba(3,105,161,0.16)"/>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#2563eb" strokeWidth="2.5"/>
      <path d={arcD(cx, cy, r, 0, a)} fill="none" stroke="#ea580c" strokeWidth="5" strokeLinecap="round"/>
      <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#dc2626" strokeWidth="2"/>
      <line x1={cx} y1={cy} x2={pa.x} y2={pa.y} stroke="#dc2626" strokeWidth="2"/>
      <circle cx={cx} cy={cy} r="3" fill="#334155"/>
      {/* the circumference, unrolled */}
      <rect x={X1} y={BY - 5} width={X2 - X1} height="10" rx="5" fill="#dbeafe"/>
      <rect x={X1} y={BY - 5} width={Math.max(part, 10)} height="10" rx="5" fill="#ea580c"/>
      <text x={X1 + Math.max(part, 10) / 2} y={BY - 12} textAnchor="middle" fontSize="13" fontWeight="800" fill="#c2410c">L</text>
      <text x={X2} y={BY - 12} textAnchor="end" fontSize="12" fontWeight="700" fill="#1d4ed8">2πr</text>
    </svg>
    <input type="range" min="15" max="345" step="15" value={a} dir="ltr" aria-label="הזווית המרכזית"
      onChange={(e) => setA(+e.target.value)}/>
    <p className="circ-arc-say">
      <bdi dir="ltr">θ = {a}°</bdi>: הזווית היא <bdi dir="ltr"><Frac n={a} d={360}/>{g > 1 && a / g !== a ? <> = <Frac n={a / g} d={360 / g}/></> : null}</bdi> מסיבוב שלם,
      ולכן הקשת <b>L</b> היא <bdi dir="ltr"><Frac n={a / g} d={360 / g}/></bdi> מההיקף.
    </p>
  </div>;
}

// רדיאנים: lay arcs as long as the radius around the circle, one tap at a time. Six fit, the seventh
// does not: a full turn is about 6.28 radii, exactly 2π.
function RadWrap() {
  const [n, setN] = React.useState(0);          // arcs laid; 7 = the seventh was tried and only a bit fits
  const cx = 150, cy = 108, R = 70, D = 180 / Math.PI, F = 2 * Math.PI;
  const tag = (a, rad, t, size, fill, key) => { const q = pt(cx, cy, rad, a), c = Math.cos(a / D);
    return <text key={key} x={q.x} y={q.y} textAnchor={c > 0.35 ? 'start' : c < -0.35 ? 'end' : 'middle'} dominantBaseline="central" fontSize={size} fontWeight="700" fill={fill}>{t}</text>; };
  const full = Math.min(n, 6);
  return <div className="circ-wrap">
    <svg viewBox="0 6 300 206" role="img" aria-label={n < 7 ? `${full} קשתות באורך הרדיוס על המעגל` : 'שש קשתות באורך הרדיוס ועוד חלק קטן ממלאות את המעגל: 2π רדיוסים'}>
      <circle cx={cx} cy={cy} r={R} fill="#fff" stroke="#bfdbfe" strokeWidth="2.5"/>
      {Array.from({ length: full }, (_, k) => {
        const a0 = k * D, a1 = (k + 1) * D, nw = k === n - 1 ? ' circ-wrap-new' : '';
        return <g key={k} className={'circ-wrap-k' + nw}>
          <path d={secD(cx, cy, R, a0, a1)} fill={k % 2 ? 'rgba(251,191,36,.22)' : 'rgba(234,88,12,.14)'} stroke="#fdba74" strokeWidth="1"/>
          <path className="circ-wrap-arc" pathLength="1" d={arcD(cx, cy, R, a0, a1)} fill="none" stroke={k % 2 ? '#f59e0b' : '#ea580c'} strokeWidth="6" strokeLinecap="butt"/>
          {tag((a0 + a1) / 2, R * 0.66, String(k + 1), 14, '#9a3412')}
          {tag((a0 + a1) / 2, k === 0 && n === 7 ? R + 22 : R + 13, 'r', 13, '#dc2626')}
        </g>;
      })}
      {n === 7 && <g className="circ-wrap-k circ-wrap-new">
        <path d={secD(cx, cy, R, 6 * D, 360)} fill="rgba(124,58,237,.18)" stroke="#c4b5fd" strokeWidth="1"/>
        <path className="circ-wrap-arc" pathLength="1" d={arcD(cx, cy, R, 6 * D, 360)} fill="none" stroke="#7c3aed" strokeWidth="6"/>
        {/* the rest of the seventh arc does not fit: it would run past the start */}
        <path d={arcD(cx, cy, R + 7, 0, (7 - F) * D)} fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="4 4"/>
        {tag(6.14 * D, R + 13, '≈ 0.28r', 12, '#6d28d9')}
      </g>}
      <line x1={cx} y1={cy} x2={cx + R} y2={cy} stroke="#dc2626" strokeWidth="2.5"/>
      <text x={cx + R * 0.4} y={cy - 9} textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="700" fill="#dc2626">r</text>
      <circle cx={cx} cy={cy} r="3" fill="#334155"/>
    </svg>
    <button type="button" className="circ-roll-btn" onClick={() => setN(n >= 7 ? 0 : n + 1)}>
      {n >= 7 ? '↺ מההתחלה' : n === 0 ? '+ להניח קשת באורך r' : '+ עוד קשת באורך r'}</button>
    <p className={'circ-roll-say' + (n === 7 ? ' on' : '')} aria-live="polite">{n === 0
      ? <>מניחים על קו המעגל קשתות, כל אחת באורך הרדיוס <b>r</b>. כמה קשתות כאלה ייכנסו בסיבוב שלם?</>
      : n === 1 ? <>קשת אחת באורך <b>r</b> יוצרת במרכז זווית של <b>רדיאן אחד</b> (בערך <bdi dir="ltr">57°</bdi>).</>
      : n < 7 ? <>{n} קשתות באורך <b>r</b>: זווית של <b>{n} רדיאנים</b> (בערך <bdi dir="ltr">{Math.round(n * 57.3)}°</bdi>).{n === 6 ? ' האם תיכנס עוד אחת?' : ''}</>
      : <>הקשת השביעית לא נכנסת: יש מקום רק לעוד חלק קטן, בערך <bdi dir="ltr">0.28</bdi> של רדיוס. בסך הכול בערך <bdi dir="ltr">6.28</bdi> רדיוסים, בדיוק <b><bdi dir="ltr">2π</bdi></b>. לכן סיבוב שלם = <b><bdi dir="ltr">2π</bdi> רדיאנים</b>, וחצי סיבוב = <b>π רדיאנים</b>.</>}</p>
  </div>;
}

export default App;
