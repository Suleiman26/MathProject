'use client';
/* eslint-disable */
// Topic code by Sulaiman, copied unchanged from public/classic/powers-roots.html
// (tools/verify-logic.py proves it). Added: these lines + the export at the end.
// Removed: the old ReactDOM.createRoot(...).render(<App/>) line.
import React from 'react';
import ReactDOM from 'react-dom';
// The root sign that covers everything under it (fixes board #65).
import { Root, RootText } from '@/components/Root';
// Tab "תרגול נוסף" of chapters 1, 2 and 3 (qtypes): ./more.jsx
import { Ch1More, Ch2More, Ch3More, Ch4More, Ch5More } from './more';
// ===== BEGIN ORIGINAL =====

const {useState,useEffect,useRef,useCallback,useMemo}=React;
function randInt(a,b){return a+Math.floor(Math.random()*(b-a+1));}
function pick(arr){return arr[randInt(0,arr.length-1)];}
function Fb({fb}){if(!fb)return null;return fb==='ok'?<div className="fb ok">✓ נכון!</div>:<div className="fb err">✗ לא נכון, נסה שוב.</div>;}
function Frac({n,d,style}){return <span className="frac" style={style}><span className="frac-num">{n}</span><span className="frac-den">{d}</span></span>;}
// Shows a power the way it is written in a notebook (small raised exponent), never with "^".
// "x^12" → x¹², "2^(−3)" → 2⁻³, "x^2y^3" → x²y³.
// Roots get a real root sign whose bar covers everything under it: "√(x^4)", "√12" (board #65).
function Mx({s}){
  return <span className="mx"><RootText s={s} pow flat/></span>;
}
// Division is written as a fraction: numerator over denominator, never "÷" or "/" (board #122).
// Every part between " = " that holds a "÷" (or a "/") becomes a fraction:
// "x^7 ÷ x^3 = x^?" → x⁷ over x³ = x^?, "(2·2·2) ÷ (2·2)" → 2·2·2 over 2·2.
function splitTop(s,sep){let d=0;for(let i=0;i<s.length;i++){const c=s[i];if(c==='(')d++;else if(c===')')d--;else if(d===0&&s.startsWith(sep,i))return [s.slice(0,i),s.slice(i+sep.length)];}return null;}
function unwrap(s){s=s.trim();if(s[0]!=='('||s[s.length-1]!==')')return s;let d=0;for(let i=0;i<s.length;i++){if(s[i]==='(')d++;else if(s[i]===')'){d--;if(d===0&&i<s.length-1)return s;}}return s.slice(1,-1);}
function MxQ({s}){
  const parts=[];let rest=s,cut;
  while((cut=splitTop(rest,' = '))){parts.push(cut[0]);rest=cut[1];}
  parts.push(rest);
  return <span className="mx mxq">{parts.map((p,i)=>{
    const f=splitTop(p,' ÷ ')||splitTop(p,' / ')||splitTop(p,'/');
    return <React.Fragment key={i}>{i>0?' = ':''}{f?<Frac n={<Mx s={unwrap(f[0])}/>} d={<Mx s={unwrap(f[1])}/>}/>:<Mx s={p}/>}</React.Fragment>;
  })}</span>;
}
// A power as text for Mx; the exponent 1 is not written ("x^1" → "x").
function pw(b,e){return e===1?`${b}`:`${b}^${e}`;}
// Letters for the parametric exercises (not only x and y; more of them since board #122).
const VARS=['x','y','z','a','b','c','k','m','n','p','r','s','t','w'];
function pickVars(){const v=pick(VARS);let w=pick(VARS);while(w===v)w=pick(VARS);return [v,w];}

/* ═══════════════════════════════════════
   CHAPTER 1 — Understanding Powers (Visual)
   ═══════════════════════════════════════ */
function genCh1(){
  const mode = randInt(0,1); // 0=forward, 1=reverse
  if(mode===0){
    const base = randInt(2,6);
    const exp = randInt(2,5);
    const ans = Math.pow(base,exp);
    const visType = exp===2?'grid':exp===3?'cube':'chain';
    return {mode,base,exp,ans,visType};
  } else {
    const pairs=[[2,4,16],[2,5,32],[3,2,9],[3,3,27],[3,4,81],[4,2,16],[4,3,64],[5,2,25],[5,3,125],[2,6,64],[2,7,128],[6,2,36],[7,2,49],[8,2,64],[9,2,81],[10,2,100]];
    const [base,exp,ans]=pick(pairs);
    return {mode,base,exp,ans,visType:'chain'};
  }
}

function GridVis({n}){
  const s=20,g=2,total=s+g;
  return <svg viewBox={`0 0 ${n*total} ${n*total}`} style={{width:Math.min(160,n*total),height:Math.min(160,n*total)}}>
    {Array.from({length:n*n},(_,i)=>{
      const r=Math.floor(i/n),c=i%n;
      return <rect key={i} x={c*total} y={r*total} width={s} height={s} rx={3} fill="#7c3aed" opacity={0.7}/>;
    })}
  </svg>;
}

function ChainVis({base,exp}){
  const parts=[];
  for(let i=0;i<exp;i++){
    parts.push(<span key={'n'+i} style={{background:'#ede9fe',padding:'4px 8px',borderRadius:6,fontWeight:700,color:'#7c3aed'}}>{base}</span>);
    if(i<exp-1) parts.push(<span key={'x'+i} style={{margin:'0 4px',color:'#a78bfa'}}>×</span>);
  }
  return <div style={{display:'flex',alignItems:'center',justifyContent:'center',flexWrap:'wrap',gap:2,direction:'ltr'}}>{parts}</div>;
}

function genBaseExp(){
  const mode=randInt(0,1); // 0 = given a power: name base and exponent, 1 = given a repeated product: write it as a power
  return mode===0?{mode,base:randInt(2,12),exp:randInt(2,9)}:{mode,base:randInt(2,9),exp:randInt(2,6)};
}

function BaseExp(){
  const [ex,setEx]=useState(()=>genBaseExp());
  const [b,setB]=useState('');const [e,setE]=useState('');
  const [fb,setFb]=useState(null);const [done,setDone]=useState(false);
  const check=()=>{if(parseInt(b)===ex.base&&parseInt(e)===ex.exp){setFb('ok');setDone(true);}else setFb('err');};
  const reset=()=>{setEx(genBaseExp());setB('');setE('');setFb(null);setDone(false);};
  return <>
    <div className="card">
      <div className="card-t">זיהוי בסיס ומעריך</div>
      {ex.mode===0
        ?<div className="eq-box">{ex.base}<sup>{ex.exp}</sup></div>
        :<div className="eq-box"><ChainVis base={ex.base} exp={ex.exp}/></div>}
      <div className={`step-card ${done?'done':''}`}>
        <div className="step-label">{ex.mode===0?'מה הבסיס ומה המעריך?':'כתוב את הכפל כחזקה: מה הבסיס ומה המעריך?'}</div>
        {!done?<>
          <div className="ans-row">
            <span className="be-template">
              <input value={b} onChange={x=>{setB(x.target.value);setFb(null);}} placeholder="בסיס" style={{width:64}}/>
              <sup><input value={e} onChange={x=>{setE(x.target.value);setFb(null);}} placeholder="מעריך" style={{width:64}} onKeyDown={x=>x.key==='Enter'&&check()}/></sup>
            </span>
            <button className="btn bg" onClick={check}>✓ בדוק</button>
          </div>
          <Fb fb={fb}/>
        </>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ בסיס {ex.base}, מעריך {ex.exp}: {ex.base}<sup>{ex.exp}</sup> = {ChainText(ex.base,ex.exp)}</div>}
      </div>
    </div>
    {done?<div className="banner">✅ כל הכבוד!
      <div style={{marginTop:12}}><button className="btn" style={{background:'#fff',color:'#16a34a',fontSize:17}} onClick={reset}>תרגיל חדש ↺</button></div>
    </div>:<div className="center" style={{marginTop:8}}><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>}
  </>;
}
function ChainText(base,exp){return Array.from({length:exp},()=>base).join('·');}

function Ch1(){
  const [sub,setSub]=useState(0);
  return <div className="content">
    <div className="info pw-info">
      <p><b>חזקה</b> היא סימן מקוצר לכפל חוזר. כשכופלים מספר בעצמו כמה פעמים, לא כותבים את כל הכפל: כותבים את המספר פעם אחת, ולמעלה, בקטן, כמה פעמים כופלים אותו.</p>
      <div className="be-demo" dir="ltr">
        <span className="be-pow"><span className="be-b">2<em>בסיס</em></span><span className="be-e">4<em>מעריך</em></span></span>
        <span className="be-eq">= 2·2·2·2 = 16</span>
      </div>
      <p><b>הבסיס</b> הוא המספר שכופלים. <b>המעריך</b> אומר כמה פעמים כופלים אותו. קוראים: ״2 בחזקת 4״.</p>
      <p className="pw-warn">שימו לב: <span className="mx">2<sup>4</sup></span> זה לא <span className="mx">2·4</span>.<br/><span className="mx">2<sup>4</sup> = 2·2·2·2 = 16</span>, ואילו <span className="mx">2·4 = 8</span>.</p>
    </div>
    <div className="sub-btns">
      {['זיהוי בסיס ומעריך','חישוב חזקה'].map((l,i)=><button key={i} className={`sub-btn ${sub===i?'active':''}`} onClick={()=>setSub(i)}>{String.fromCharCode(1488+i)}. {l}</button>)}
      <button className={`sub-btn ${sub===2?'active':''}`} onClick={()=>setSub(2)}>תרגול נוסף</button>
    </div>
    {sub===0?<BaseExp key="be"/>:sub===1?<Ch1Calc key="calc"/>:<Ch1More key="more"/>}
  </div>;
}

function Ch1Calc(){
  const [ex,setEx]=useState(()=>genCh1());
  const [step,setStep]=useState(1);
  const [a1,setA1]=useState('');
  const [a2,setA2]=useState('');
  const [fb,setFb]=useState(null);

  const check1=()=>{
    if(ex.mode===0){
      // forward: enter multiplication chain result
      const v=parseInt(a1);
      if(v===ex.ans){setFb('ok');setTimeout(()=>{setStep(2);setFb(null);},600);}
      else setFb('err');
    } else {
      // reverse: enter exponent
      const v=parseInt(a1);
      if(v===ex.exp){setFb('ok');setStep(3);}
      else setFb('err');
    }
  };
  const check2=()=>{
    const v=parseInt(a2);
    if(v===ex.ans){setFb('ok');setStep(3);}
    else setFb('err');
  };
  const reset=()=>{const e=genCh1();setEx(e);setStep(1);setA1('');setA2('');setFb(null);};

  return <div>
    <div className="card">
      <div className="card-t">הבנת חזקות</div>
      {ex.mode===0?<>
        <div className="eq-box">{ex.base}<sup>{ex.exp}</sup> = ?</div>
        <div className="vis-wrap">
          {ex.visType==='grid'?<GridVis n={ex.base}/>:<ChainVis base={ex.base} exp={ex.exp}/>}
        </div>
        <div className={`step-card ${step>1?'done':''}`}>
          <div className="step-label">שלב 1 — חשב את הכפל החוזר</div>
          {step===1?<>
            <div className="ans-row">
              <ChainVis base={ex.base} exp={ex.exp}/>
              <span style={{margin:'0 6px'}}>=</span>
              <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} placeholder="?"
                onKeyDown={e=>e.key==='Enter'&&check1()}/>
              <button className="btn bg" onClick={check1}>✓ בדוק</button>
            </div>
            <Fb fb={fb}/>
          </>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ {ex.ans}</div>}
        </div>
      </>:<>
        <div className="eq-box">{ex.ans} = {ex.base}<sup>?</sup></div>
        <div className="vis-wrap"><ChainVis base={ex.base} exp={ex.exp}/></div>
        <div className={`step-card ${step>2?'done':''}`}>
          <div className="step-label">מצא את המעריך</div>
          {step<3?<>
            <div className="ans-row">
              <span style={{fontSize:18}}>{ex.ans} = {ex.base}</span>
              <sup style={{fontSize:14}}>
                <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} placeholder="?" style={{width:45}}
                  onKeyDown={e=>e.key==='Enter'&&check1()}/>
              </sup>
              <button className="btn bg" onClick={check1}>✓ בדוק</button>
            </div>
            <Fb fb={fb}/>
          </>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ {ex.base}<sup>{ex.exp}</sup> = {ex.ans}</div>}
        </div>
      </>}
    </div>
    {step>=3?<div className="banner">✅ כל הכבוד!
      <div style={{marginTop:12}}><button className="btn" style={{background:'#fff',color:'#16a34a',fontSize:17}} onClick={reset}>תרגיל חדש ↺</button></div>
    </div>:<div className="center" style={{marginTop:8}}><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>}
  </div>;
}

/* ═══════════════════════════════════════
   CHAPTER 2 — Power Laws (Numeric)
   ═══════════════════════════════════════ */
// Bases 2–10 in every law (board #120; 1 only where the exponent is not asked: 1 to any power is 1).
// Every exponent in the question is 1–10 (board #130), and an exponent 1 is not written (pw: 5^1 → 5).
// Step 1 always asks the law (the exponent, or the powers); step 2 asks the number itself only when it
// is at most 100,000 (10 up to 10⁶) — a bigger number stays a power. bigOk(7,5): 7⁵ = 16,807 → yes.
function maxExp(base){const lim=base===10?1e6:1e5;let e=0;while(Math.pow(base,e+1)<=lim)e++;return e;}
function bigOk(base,e){return e>=2&&e<=maxExp(base);}
function genLaw(lawIdx){
  if(lawIdx===0){// a^n * a^m = a^(n+m)
    const base=randInt(2,10),n=randInt(1,10),m=randInt(1,10);
    return {law:0,base,n,m,expAns:n+m,numAns:Math.pow(base,n+m),num:bigOk(base,n+m),
      q:`${pw(base,n)} · ${pw(base,m)} = ${base}^?`};
  }
  if(lawIdx===1){// a^n / a^m = a^(n-m); n and m are two different numbers from 1–10, every number equally often
    const base=randInt(2,10);let x,y;do{x=randInt(1,10);y=randInt(1,10);}while(x===y);
    const n=Math.max(x,y),m=Math.min(x,y);
    return {law:1,base,n,m,expAns:n-m,numAns:Math.pow(base,n-m),num:bigOk(base,n-m),
      q:`${pw(base,n)} ÷ ${pw(base,m)} = ${base}^?`};
  }
  if(lawIdx===2){// (a^n)^m = a^(n*m)
    const base=randInt(2,10),n=randInt(1,10),m=randInt(1,10);
    return {law:2,base,n,m,expAns:n*m,numAns:Math.pow(base,n*m),num:bigOk(base,n*m),
      q:`${pw(`(${pw(base,n)})`,m)} = ${base}^?`};
  }
  if(lawIdx===3){// (a*b)^n = a^n * b^n
    let a,b;do{a=randInt(1,10);b=randInt(1,10);}while(a===1&&b===1);
    const n=randInt(1,10);
    return {law:3,a,b,n,ansA:Math.pow(a,n),ansB:Math.pow(b,n),numAns:Math.pow(a*b,n),
      num:n>=2&&(a===1||n<=maxExp(a))&&(b===1||n<=maxExp(b)),
      q:`${pw(`(${a}·${b})`,n)} = ${a}^?·${b}^?`};
  }
  if(lawIdx===4){// a^0 = 1: alone, as a power divided by itself (exponent 1–10), or next to a number
    const mode=randInt(0,2);
    if(mode===0){const base=pick([1,2,3,4,5,6,7,8,9,10,13,42,100]);return {law:4,base,ans:1,q:`${base}^0 = ?`};}
    if(mode===1){const base=randInt(2,10),n=randInt(1,10);return {law:4,base,n,ans:1,q:`${pw(base,n)} ÷ ${pw(base,n)} = ?`};}
    const base=randInt(2,10),k=randInt(2,20);return {law:4,base,k,ans:k,q:`${k}·${base}^0 = ?`};
  }
  // lawIdx===5: a^(-n) = 1/a^n; step 1 the denominator as a power, step 2 its value when it is small
  const base=randInt(2,10),n=randInt(1,10),den=Math.pow(base,n);
  return {law:5,base,n,den,num:bigOk(base,n),q:`${base}^(−${n}) = ?`};
}

const lawNames=['כפל חזקות','חילוק חזקות','חזקה של חזקה','חזקה של מכפלה','חזקה אפס','חזקה שלילית'];
const lawFormulas=['aⁿ · aᵐ = aⁿ⁺ᵐ','aⁿ ÷ aᵐ = aⁿ⁻ᵐ','(aⁿ)ᵐ = aⁿ·ᵐ','(a·b)ⁿ = aⁿ·bⁿ','a⁰ = 1','a⁻ⁿ = 1/aⁿ'];
// "Why is it true?" for each law: a hint to try first, then the proof and an example.
const lawProofs=[
  {hint:<>כתבו כל חזקה ככפל חוזר, וספרו כמה פעמים מופיע a.</>,
   steps:[<><Mx s="a^n"/> זה a כפול עצמו n פעמים, ו-<Mx s="a^m"/> זה a כפול עצמו m פעמים.</>,
     <>כשכופלים אותם יחד, a מופיע <span className="mx">n+m</span> פעמים. כלומר <Mx s="a^n · a^m = a^(n+m)"/>.</>],
   ex:'2^3 · 2^2 = (2·2·2)·(2·2) = 2^5'},
  {hint:<>כתבו את החילוק כשבר, וצמצמו.</>,
   steps:[<>ב-<MxQ s="a^n ÷ a^m"/> יש במונה n פעמים a, ובמכנה m פעמים a.</>,
     <>כל a במכנה מצטמצם עם a אחד במונה, ונשארים <span className="mx">n−m</span> פעמים a. כלומר <Mx s="a^(n−m)"/>.</>],
   ex:'2^5 ÷ 2^2 = (2·2·2·2·2) ÷ (2·2) = 2·2·2 = 2^3'},
  {hint:<>כתבו את <Mx s="(a^n)^m"/> ככפל של <Mx s="a^n"/> בעצמו, והשתמשו בחוק 1.</>,
   steps:[<><Mx s="(a^n)^m"/> זה <Mx s="a^n"/> כפול עצמו m פעמים.</>,
     <>לפי חוק 1 מחברים את המעריכים: <span className="mx">n+n+…+n</span> (m פעמים), וזה <span className="mx">n·m</span>. כלומר <Mx s="a^(n·m)"/>.</>],
   ex:'(2^3)^2 = 2^3 · 2^3 = 2^(3+3) = 2^6'},
  {hint:<>כתבו את <Mx s="(a·b)^n"/> ככפל חוזר, ושנו את סדר הגורמים.</>,
   steps:[<><Mx s="(a·b)^n"/> זה <span className="mx">(a·b)</span> כפול עצמו n פעמים.</>,
     <>בכפל מותר לשנות סדר: מקבצים את כל ה-a יחד ואת כל ה-b יחד, ומקבלים <Mx s="a^n · b^n"/>.</>],
   ex:'(2·3)^2 = (2·3)·(2·3) = 2·2·3·3 = 2^2 · 3^2'},
  {hint:<>חלקו חזקה בעצמה בשתי דרכים: לפי חוק 2, ולפי מה שיודעים על מספר חלקי עצמו.</>,
   steps:[<>לפי חוק 2: <MxQ s="a^n ÷ a^n = a^(n−n) = a^0"/>.</>,
     <>אבל כל מספר (שאינו 0) חלקי עצמו שווה 1. לכן <Mx s="a^0 = 1"/>.</>],
   ex:'5^3 ÷ 5^3 = 5^0 = 1'},
  {hint:<>חשבו על <MxQ s="a^0 ÷ a^n"/> בשתי דרכים: לפי חוק 2 ולפי חוק 5.</>,
   steps:[<>לפי חוק 2: <MxQ s="a^0 ÷ a^n = a^(0−n) = a^(−n)"/>.</>,
     <>לפי חוק 5: <Mx s="a^0 = 1"/>, ולכן אותו חילוק שווה <MxQ s="1 ÷ a^n"/>.</>,
     <>שתי הדרכים נותנות את אותו מספר, ולכן <MxQ s="a^(−n) = 1 ÷ a^n"/>.</>],
   ex:'2^(−3) = 1 ÷ 2^3 = 1/8'},
];

function LawProof({i}){
  const [open,setOpen]=useState(0); // 0 closed, 1 try it, 2 proof shown
  const p=lawProofs[i];
  if(open===0)return <button className="proof-open" onClick={()=>setOpen(1)}>🧠 למה זה נכון? נסו להוכיח</button>;
  return <div className="proof">
    <div className="proof-head"><b>נסו להוכיח בעצמכם</b><button className="proof-x" aria-label="סגור" onClick={()=>setOpen(0)}>✕</button></div>
    <p className="proof-hint">💡 רמז: {p.hint}</p>
    {open===1?<button className="btn bp proof-show" onClick={()=>setOpen(2)}>הצג הוכחה</button>:<>
      <ol className="proof-steps">{p.steps.map((s,k)=><li key={k}>{s}</li>)}</ol>
      <div className="proof-ex"><span>דוגמה:</span> <MxQ s={p.ex}/></div>
    </>}
  </div>;
}

// Laws 1 and 2 work only when the bases are the same (board #119): a right example,
// an example with different bases where adding / subtracting the exponents is forbidden, and what to do there.
function NoSign(){
  return <svg className="sb-no" viewBox="0 0 24 24" aria-label="אסור" role="img"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeWidth="2.6"/><line x1="5.3" y1="5.3" x2="18.7" y2="18.7" stroke="currentColor" strokeWidth="2.6"/></svg>;
}
function SameBase({law}){
  const mul=law===0;
  return <div className="sb-note">
    <p className="sb-head">שימו לב: {mul?'מחברים':'מחסרים'} את המעריכים רק כשהבסיסים זהים.</p>
    <div className="sb-row sb-ok">
      <span className="sb-ic" aria-hidden="true">✓</span>
      <span className="sb-math"><MxQ s={mul?'2^3 · 2^2 = 2^(3+2) = 2^5':'3^5 ÷ 3^2 = 3^(5−2) = 3^3'}/></span>
      <span className="sb-why">{mul?'אותו בסיס: 2':'אותו בסיס: 3'}</span>
    </div>
    <div className="sb-row sb-bad">
      <span className="sb-ic"><NoSign/></span>
      <span className="sb-math"><MxQ s={mul?'2^3 · 3^2':'6^3 ÷ 2^2'}/> <s className="sb-x"><Mx s={mul?'= ?^(3+2)':'= ?^(3−2)'}/></s></span>
      <span className="sb-why">{mul?'בסיסים שונים (2 ו-3): אסור לחבר את המעריכים':'בסיסים שונים (6 ו-2): אסור לחסר את המעריכים'}</span>
    </div>
    <p className="sb-do">כשהבסיסים שונים מחשבים כל חזקה בנפרד: <MxQ s={mul?'2^3 · 3^2 = 8 · 9 = 72':'6^3 ÷ 2^2 = 216 ÷ 4 = 54'}/></p>
  </div>;
}

// a whole number typed by the student; the keypad's "−" and a typed "-" both count as minus
function intOf(t){const v=String(t).replace(/[−–]/g,'-').replace(/\s+/g,'');return /^-?\d+$/.test(v)?parseInt(v,10):NaN;}
// what step 1 found, written out (exponent 1: "5¹ = 5", so the student sees why 1 is right)
function law1Done(ex){
  if(ex.law<=2)return ex.expAns===1?`${ex.base}^1 = ${ex.base}`:`${ex.base}^${ex.expAns}`;
  if(ex.law===3)return `${pw(ex.a,ex.n)}·${pw(ex.b,ex.n)}`;
  if(ex.law===5)return ex.n===1?`1 ÷ ${ex.base}`:`1 ÷ ${ex.base}^${ex.n}`;
  return `${ex.ans}`;
}
function Ch2(){
  const [lawIdx,setLawIdx]=useState(0);
  const [ex,setEx]=useState(()=>genLaw(0));
  const [step,setStep]=useState(1);
  const [a1,setA1]=useState('');const [a2,setA2]=useState('');
  const [fb,setFb]=useState(null);

  const switchLaw=(i)=>{setLawIdx(i);const e=genLaw(i);setEx(e);setStep(1);setA1('');setA2('');setFb(null);};
  const reset=()=>{const e=genLaw(lawIdx);setEx(e);setStep(1);setA1('');setA2('');setFb(null);};

  // law 6 with exponent 1 (5⁻¹) asks the number at once: "1 over 5^?" would only ask for the 1
  const direct=ex.law===5&&ex.n===1;
  const fracOk=(t)=>{const v=String(t).trim();
    if(v.includes('/')){const ps=v.split('/');return intOf(ps[0])===1&&intOf(ps[1])===ex.den;}
    return intOf(v)===ex.den;};
  const check1=()=>{
    let correct=false;
    if(ex.law<=2)correct=intOf(a1)===ex.expAns;
    else if(ex.law===3)correct=intOf(a1)===ex.n&&intOf(a2)===ex.n;
    else if(ex.law===4)correct=intOf(a1)===ex.ans;
    else if(direct)correct=fracOk(a1);// the student fills the denominator of 1/? (typing 1/n still works)
    else correct=intOf(a1)===ex.n;
    if(!correct){setFb('err');return;}
    setFb('ok');
    if(ex.num&&!direct)setTimeout(()=>{setStep(2);setA1('');setA2('');setFb(null);},600);
    else setStep(3);
  };
  const check2=()=>{
    let correct=false;
    if(ex.law<=2)correct=intOf(a2)===ex.numAns;
    else if(ex.law===3){const v1=intOf(a1),v2=intOf(a2);correct=(v1===ex.ansA&&v2===ex.ansB)||(v1===ex.ansB&&v2===ex.ansA);}
    else correct=fracOk(a2);
    if(correct){setFb('ok');setStep(3);}
    else setFb('err');
  };
  const chk=()=>step===1?check1():check2();
  // a power whose number is too big to work out by hand stays a power: say so under step 1
  const big=!ex.num&&ex.law!==4&&!direct&&!(ex.law<=2&&ex.expAns===1)&&!(ex.law===3&&ex.n===1);
  const in1=(w,last=true)=><input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} placeholder="?" style={{width:w}} onKeyDown={last?(e=>e.key==='Enter'&&chk()):undefined}/>;
  const in2=(w)=><input value={a2} onChange={e=>{setA2(e.target.value);setFb(null);}} placeholder="?" style={{width:w}} onKeyDown={e=>e.key==='Enter'&&chk()}/>;
  const s1label=ex.law<=2?' — מצא את המעריך':ex.law===3?' — כתוב כמכפלה של חזקות':ex.law===5?(direct?' — כתוב כשבר: 1 חלקי ?':' — כתוב כשבר עם מעריך חיובי'):' — מצא את התוצאה';

  return <div className="content">
    <div className="sub-btns">
      {lawNames.map((l,i)=><button key={i} className={`sub-btn ${lawIdx===i?'active':''}`} onClick={()=>switchLaw(i)}>{i+1}. {l}</button>)}
      <button className={`sub-btn ${lawIdx===6?'active':''}`} onClick={()=>setLawIdx(6)}>תרגול נוסף</button>
    </div>
    {lawIdx===6?<Ch2More key="more"/>:<>
    <div className="law-card">
      <div className="law-title">חוק {lawIdx+1}: {lawNames[lawIdx]}</div>
      <div className="law-formula"><MxQ s={lawFormulas[lawIdx]}/></div>
      {lawIdx<=1&&<SameBase law={lawIdx}/>}
      <LawProof key={lawIdx} i={lawIdx}/>
    </div>
    <div className="card">
      <div className="card-t">תרגול — {lawNames[lawIdx]}</div>
      <div className="eq-box"><MxQ s={ex.q}/></div>

      <div className={`step-card ${step>1?'done':''}`}>
        <div className="step-label">שלב 1{s1label}</div>
        {step===1?<>
          <div className="ans-row">
            {ex.law<=2?<>
              <span style={{fontSize:18}}>{ex.base}<sup>{in1(45)}</sup></span>
            </>:ex.law===3?<>
              <span style={{fontSize:18}}>{ex.a}<sup>{in1(45,false)}</sup></span>
              <span>·</span>
              <span style={{fontSize:18}}>{ex.b}<sup>{in2(45)}</sup></span>
            </>:ex.law===5?<>
              {direct?<Frac n="1" d={in1(64)}/>:<Frac n="1" d={<span style={{fontSize:18}}>{ex.base}<sup>{in1(45)}</sup></span>}/>}
            </>:<>
              {in1(70)}
            </>}
            <button className="btn bg" onClick={check1}>✓ בדוק</button>
          </div>
          <Fb fb={fb}/>
        </>:<>
          <div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ <MxQ s={law1Done(ex)}/></div>
          {big&&<p className="pr-big">התוצאה היא מספר גדול מאוד, ולכן משאירים אותה בכתיב חזקה.</p>}
        </>}
      </div>

      {ex.num&&!direct&&ex.law!==4&&step>=2&&<div className={`step-card ${step>2?'done':''}`}>
        <div className="step-label">שלב 2 — {ex.law===3?'חשב כל חזקה בנפרד':'חשב את התוצאה המספרית'}</div>
        {step===2?<>
          <div className="ans-row">
            {ex.law<=2?<>
              <span style={{fontSize:18}}><Mx s={`${ex.base}^${ex.expAns}`}/> =</span>
              {in2(90)}
            </>:ex.law===3?<>
              <span style={{fontSize:18}}><Mx s={`${pw(ex.a,ex.n)}·${pw(ex.b,ex.n)}`}/> =</span>
              {in1(64,false)}<span>·</span>{in2(64)}
            </>:<>
              <span style={{fontSize:18}}><MxQ s={`1 ÷ ${ex.base}^${ex.n}`}/> =</span>
              <Frac n="1" d={in2(80)}/>
            </>}
            <button className="btn bg" onClick={check2}>✓ בדוק</button>
          </div>
          <Fb fb={fb}/>
        </>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ <MxQ s={ex.law<=2?`${ex.numAns}`:ex.law===3?`${ex.ansA}·${ex.ansB}`:`1 ÷ ${ex.den}`}/></div>}
      </div>}
    </div>
    {step>=3?<div className="banner">✅ כל הכבוד!
      <div style={{marginTop:12}}><button className="btn" style={{background:'#fff',color:'#16a34a',fontSize:17}} onClick={reset}>תרגיל חדש ↺</button></div>
    </div>:<div className="center" style={{marginTop:8}}><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>}
    </>}
  </div>;
}

/* ═══════════════════════════════════════
   CHAPTER 3 — Power Laws (Parametric)
   ═══════════════════════════════════════ */
// Every exponent, in the question and in the answer, is between 1 and 50 (board #121); since board #131
// negative exponents and 0 too (−50 to 50). A power of a power takes any outer exponent 2–10 (board #131).
// A power written as text for Mx, also for 0 and negative exponents: pz('x',-4) → "x^(−4)".
function pz(b,e){return e===1?`${b}`:e<0?`${b}^(−${-e})`:`${b}^${e}`;}
// a coefficient raised to b stays a number a student works out by hand: k^b ≤ 1024 (2¹⁰, 4⁵, 10³)
function coefFor(b){let kmax=1;while(kmax<10&&Math.pow(kmax+1,b)<=1024)kmax++;return randInt(2,kmax);}
function genParam(subIdx){
  const [v,w]=pickVars();
  if(subIdx===0){// x^a * x^b = x^?
    let a,b;do{a=randInt(1,49);b=randInt(1,49);}while(a+b>50);
    return {v,w,sub:0,a,b,ans:a+b,q:`${pw(v,a)} · ${pw(v,b)} = ${v}^?`};
  }
  if(subIdx===1){// (x^a)^b * x^c = x^?
    const b=randInt(2,10),a=randInt(2,Math.floor(49/b)),c=randInt(1,50-a*b);
    return {v,w,sub:1,a,b,c,step1:a*b,ans:a*b+c,q:`(${v}^${a})^${b} · ${pw(v,c)} = ${v}^?`};
  }
  if(subIdx===2){// (kx^a)^b = ?·x^?
    const b=randInt(2,10);const k=coefFor(b);const a=randInt(1,Math.floor(50/b));
    return {v,w,sub:2,k,a,b,coefAns:Math.pow(k,b),expAns:a*b,q:`(${k}${pw(v,a)})^${b} = ?·${v}^?`};
  }
  // sub 3: x^a / x^b = x^?  (shown as a fraction)
  const a=randInt(2,50),b=randInt(1,a-1);
  return {v,w,sub:3,a,b,ans:a-b,q:`${v}^${a} ÷ ${pw(v,b)} = ${v}^?`};
}

// Sub-chapters ה–ז (board #131) are solved in steps, one law per step, like chapter 5.
// A step: {label, show (the part simplified now; '' = the whole question), type, ans, v (its letter)}.
// type: 'exp' x^? · '2exp' x^?·y^? · 'coefexp' ?·x^? · 'coef2exp' ?·x^?·y^? · 'num' a number · 'recip' 1 over x^?
const ZERO='חזקה אפס (כל ביטוי בחזקת 0 שווה 1)';
const NEGP='כתוב עם מעריך חיובי (חזקה שלילית)';
const PP='פשט את הסוגריים (חזקה של חזקה)';
// a whole number from lo to hi that is not 0
function nz(lo,hi){let x;do{x=randInt(lo,hi);}while(x===0);return x;}
function genParamSteps(kind){
  const [v,w]=pickVars();
  const k=randInt(2,20);
  const zero=[
    ()=>{const a=randInt(1,50);return {q:`${pw(v,a)} ÷ ${pw(v,a)} = ?`,steps:[
      st(1,'חלק (חילוק חזקות)',`${pw(v,a)} ÷ ${pw(v,a)}`,'exp',[0]),
      st(2,ZERO,`${v}^0`,'num',[1])]};},
    ()=>({q:`${k}${v}^0 = ?`,steps:one('num',[k])}),
    ()=>{const c=randInt(2,9),a=randInt(1,50),b=randInt(1,50);return {q:`(${c}${pw(v,a)}${pw(w,b)})^0 = ?`,steps:one('num',[1])};},
    ()=>{const a=randInt(1,50);return {q:`${pw(v,a)} · ${v}^0 = ${v}^?`,steps:one('exp',[a])};},
    ()=>{const a=randInt(2,50),b=randInt(1,50);return {q:`(${v}^${a})^0 · ${pw(w,b)} = ${w}^?`,steps:[{...one('exp',[b])[0],v:w}]};},
    ()=>{const a=randInt(1,50);return {q:`${k}${pw(v,a)} ÷ ${pw(v,a)} = ?`,steps:one('num',[k])};},
    ()=>({q:`${v}^0 + ${w}^0 = ?`,steps:one('num',[2])}),
  ];
  const neg=[
    ()=>{const a=randInt(1,50);return {q:`${pz(v,-a)} = 1 ÷ ${v}^?`,steps:one('recip',[a])};},
    ()=>{const a=randInt(1,50);return {q:`1 ÷ ${pw(v,a)} = ${v}^?`,steps:one('exp',[-a])};},
    ()=>{const b=randInt(2,50),a=randInt(1,b-1);return {q:`${pw(v,a)} ÷ ${v}^${b} = ?`,steps:[
      st(1,'חלק (חילוק חזקות)',`${pw(v,a)} ÷ ${v}^${b}`,'exp',[a-b]),
      st(2,NEGP,pz(v,a-b),'recip',[b-a])]};},
    ()=>{let a,b;do{a=randInt(1,50);b=randInt(1,50);}while(a===b);return {q:`${pz(v,-a)} · ${pw(v,b)} = ${v}^?`,steps:one('exp',[b-a])};},
    ()=>{const b=randInt(2,10),a=randInt(1,Math.floor(50/b));return {q:`(${pz(v,-a)})^${b} = ${v}^?`,steps:one('exp',[-a*b])};},
    ()=>{const b=randInt(2,10),a=randInt(2,Math.max(2,Math.floor(50/b)));return {q:`(${v}^${a})^(−${b}) = ${v}^?`,steps:one('exp',[-a*b])};},
    ()=>{const a=randInt(1,49),b=randInt(1,50-a);return {q:`${pz(v,-a)} ÷ ${pw(v,b)} = ${v}^?`,steps:one('exp',[-a-b])};},
    ()=>{const a=randInt(1,49),b=randInt(1,50-a);return {q:`${pw(v,a)} ÷ ${pz(v,-b)} = ${v}^?`,steps:one('exp',[a+b])};},
  ];
  const mixed=[
    // power of a product with a coefficient (the old pattern, now with outer exponents 2–10)
    ()=>{const c=randInt(2,10),K=coefFor(c),a=randInt(1,Math.floor(50/c)),b=randInt(1,Math.floor(50/c));
      return {q:`(${K}${pw(v,a)}${pw(w,b)})^${c} = ?·${v}^?·${w}^?`,steps:one('coef2exp',[Math.pow(K,c),a*c,b*c])};},
    // a quotient with coefficients (a stacked fraction); an exponent may come out negative
    ()=>{const m=randInt(2,9),r=randInt(2,9);let a,b,c,d;do{a=randInt(1,30);b=randInt(1,30);c=randInt(1,30);d=randInt(1,30);}while(a===c||b===d);
      return {q:`${m*r}${pw(v,a)}${pw(w,b)} ÷ ${m}${pw(v,c)}${pw(w,d)} = ?·${v}^?·${w}^?`,steps:one('coef2exp',[r,a-c,b-d])};},
    // power of a power, times, divided
    ()=>{const b=randInt(2,10),a=randInt(2,Math.max(2,Math.floor(40/b))),c=randInt(1,10);let d;do{d=randInt(1,50);}while(a*b+c-d===0||Math.abs(a*b+c-d)>50);
      return {q:`(${v}^${a})^${b} · ${pw(v,c)} ÷ ${pw(v,d)} = ${v}^?`,steps:[
      st(1,PP,`(${v}^${a})^${b}`,'exp',[a*b]),
      st(2,'פשט את המונה (כפל חזקות)',`${v}^${a*b} · ${pw(v,c)}`,'exp',[a*b+c]),
      st(3,DIV,`${v}^${a*b+c} ÷ ${pw(v,d)}`,'exp',[a*b+c-d])]};},
    // power of a product, divided
    ()=>{const c=randInt(2,10),a=randInt(1,Math.floor(50/c)),b=randInt(1,Math.floor(50/c));let d,e;
      do{d=randInt(1,50);e=randInt(1,50);}while(a*c===d||b*c===e||Math.abs(a*c-d)>50||Math.abs(b*c-e)>50);
      return {q:`(${pw(v,a)}${pw(w,b)})^${c} ÷ ${pw(v,d)}${pw(w,e)} = ${v}^?·${w}^?`,steps:[
      st(1,'פשט את המונה (חזקה של מכפלה)',`(${pw(v,a)}${pw(w,b)})^${c}`,'2exp',[a*c,b*c]),
      st(2,DIV,`${v}^${a*c}${w}^${b*c} ÷ ${pw(v,d)}${pw(w,e)}`,'2exp',[a*c-d,b*c-e])]};},
    // a power of a power over a power of a power
    ()=>{let a,b,c,d;do{b=randInt(2,10);d=randInt(2,10);a=randInt(2,Math.max(2,Math.floor(50/b)));c=randInt(2,Math.max(2,Math.floor(50/d)));}while(a*b===c*d);
      return {q:`(${v}^${a})^${b} ÷ (${v}^${c})^${d} = ${v}^?`,steps:[
      st(1,'פשט את המונה (חזקה של חזקה)',`(${v}^${a})^${b}`,'exp',[a*b]),
      st(2,'פשט את המכנה (חזקה של חזקה)',`(${v}^${c})^${d}`,'exp',[c*d]),
      st(3,DIV,`${v}^${a*b} ÷ ${v}^${c*d}`,'exp',[a*b-c*d])]};},
    // a negative exponent times a power of a power
    ()=>{const c=randInt(2,10),b=randInt(1,Math.floor(50/c));let a;do{a=randInt(1,50);}while(a===b*c);
      return {q:`${pz(v,-a)} · (${pw(v,b)})^${c} = ${v}^?`,steps:[
      st(1,PP,`(${pw(v,b)})^${c}`,'exp',[b*c]),
      st(2,'כפל את החזקות (כפל חזקות)',`${pz(v,-a)} · ${pz(v,b*c)}`,'exp',[b*c-a])]};},
    // a zero exponent inside a longer expression
    ()=>{const m=randInt(2,9),a=randInt(1,50),b=randInt(1,50),c=randInt(1,49),d=randInt(1,50-c);
      return {q:`(${m}${pw(w,a)}${pw(v,b)})^0 · ${pw(v,c)} · ${pw(v,d)} = ${v}^?`,steps:[
      st(1,ZERO,`(${m}${pw(w,a)}${pw(v,b)})^0`,'num',[1]),
      st(2,'כפל את החזקות (כפל חזקות)',`${pw(v,c)} · ${pw(v,d)}`,'exp',[c+d])]};},
    // power of a product with a coefficient, then divided by a monomial
    ()=>{const c=randInt(2,10),K=coefFor(c),KK=Math.pow(K,c);const divs=[];for(let m=2;m<KK;m++)if(KK%m===0)divs.push(m);const m=pick(divs);
      const a=randInt(1,Math.floor(50/c));let d;do{d=randInt(1,50);}while(a*c===d||Math.abs(a*c-d)>50);
      return {q:`(${K}${pw(v,a)})^${c} ÷ ${m}${pw(v,d)} = ?·${v}^?`,steps:[
      st(1,'פשט את המונה (חזקה של מכפלה)',`(${K}${pw(v,a)})^${c}`,'coefexp',[KK,a*c]),
      st(2,DIV,`${KK}${v}^${a*c} ÷ ${m}${pw(v,d)}`,'coefexp',[KK/m,a*c-d])]};},
  ];
  const list=kind==='zero'?zero:kind==='neg'?neg:mixed;
  const i=randInt(0,list.length-1);
  return {kind,pat:i,v,w,...list[i]()};
}
// the answer of a step, as text for MxQ (0 and negative exponents included)
function stepRes2(s,ex){
  const v=s.v||ex.v,w=ex.w,a=s.ans;
  return s.type==='num'?`${a[0]}`:s.type==='recip'?`1 ÷ ${pz(v,a[0])}`:s.type==='exp'?pz(v,a[0]):s.type==='2exp'?`${pz(v,a[0])}·${pz(w,a[1])}`
    :s.type==='coefexp'?`${a[0]}${pz(v,a[1])}`:`${a[0]}${pz(v,a[1])}${pz(w,a[2])}`;
}

// The explanation and a worked example before the practice (Sulaiman's pattern).
const paramInfo={
  // body: text lines ({t}) and formulas on their own line ({m}); ex: the worked example [expression, why, result]
  zero:{title:'חוק: חזקה אפס',formula:'x^0 = 1',
    body:[{t:<>כל ביטוי (שאינו 0) בחזקת 0 שווה 1. למה? לפי חילוק חזקות:</>},{m:'x^5 ÷ x^5 = x^(5−5) = x^0'},
      {t:<>ומצד שני, כל ביטוי חלקי עצמו שווה 1.</>},
      {w:<>שימו לב: רק מה שבחזקת 0 שווה 1. ב-<Mx s="4x^0"/> רק x בחזקת 0, אבל ב-<Mx s="(4x)^0"/> כל הסוגריים בחזקת 0:</>},{m:'4x^0 = 4·1 = 4    (4x)^0 = 1'}],
    ex:[['x^7 · y^0',<>כי <Mx s="y^0 = 1"/></>,'x^7 · 1 = x^7'],['(3x^2y^5)^0','כל הסוגריים בחזקת 0','1']]},
  neg:{title:'חוק: חזקה שלילית',formula:'x^(−n) = 1 ÷ x^n',
    body:[{t:<>מעריך שלילי לא הופך את הביטוי לשלילי: הוא מעביר את החזקה למכנה.</>},
      {t:<>כל חוקי החזקות עובדים גם עם מעריכים שליליים. מחברים ומחסרים אותם כמו מספרים מכוונים:</>},{m:'x^(−3) · x^5 = x^(−3+5) = x^2'}],
    ex:[['x^3 ÷ x^7',<>חילוק חזקות: <Mx s="3 − 7 = −4"/></>,'x^(−4)'],['x^(−4)','מעריך חיובי: החזקה עוברת למכנה','1 ÷ x^4']]},
  mixed:{title:'איך פותרים ביטוי מעורב',formula:'',
    body:[{t:<>בביטוי מעורב יש כמה חוקים. פותרים בשלבים, חוק אחד בכל שלב: קודם הסוגריים (חזקה של חזקה, חזקה של מכפלה, חזקה אפס), אחר כך הכפל, ובסוף החילוק.</>}],
    ex:[['(x^3)^4 · x^2 ÷ x^5','',''],['(x^3)^4',<>חזקה של חזקה: <Mx s="3·4 = 12"/></>,'x^12'],['x^12 · x^2',<>כפל חזקות: <Mx s="12 + 2 = 14"/></>,'x^14'],['x^14 ÷ x^5',<>חילוק חזקות: <Mx s="14 − 5 = 9"/></>,'x^9']]},
};
function ParamInfo({kind}){
  const p=paramInfo[kind];
  return <div className="law-card pr-law">
    <div className="law-title">{p.title}</div>
    {p.formula&&<div className="law-formula"><MxQ s={p.formula}/></div>}
    {p.body.map((b,i)=>b.m?<div key={i} className="pr-m">{b.m.split('    ').map((m,k)=><MxQ key={k} s={m}/>)}</div>
      :<p key={i} className={`pr-say ${b.w?'pr-warn':''}`}>{b.t||b.w}</p>)}
    <div className="pr-ex">
      <div className="pr-ex-h">דוגמה פתורה</div>
      {p.ex.map(([e,why,res],i)=>res===''?<div key={i} className="pr-ex-q"><MxQ s={e}/></div>
        :<div key={i} className="pr-ex-row"><span className="pr-ex-m"><MxQ s={`${e} = ${res}`}/></span><span className="pr-ex-why">{why}</span></div>)}
    </div>
  </div>;
}

function ParamSteps({kind}){
  const [ex,setEx]=useState(()=>genParamSteps(kind));
  const [si,setSi]=useState(0); // the step being solved
  const [ans,setAns]=useState(['','','']);
  const [fb,setFb]=useState(null);const [done,setDone]=useState(false);
  const reset=()=>{setEx(genParamSteps(kind));setSi(0);setAns(['','','']);setFb(null);setDone(false);};
  const setA=(k,val)=>{setAns(a=>{const n=a.slice();n[k]=val;return n;});setFb(null);};
  const check=()=>{
    const s=ex.steps[si];
    if(!s.ans.every((x,k)=>intOf(ans[k])===x)){setFb('err');return;}
    setFb('ok');
    if(si===ex.steps.length-1){setDone(true);return;}
    setTimeout(()=>{setSi(si+1);setAns(['','','']);setFb(null);},600);
  };
  const inp=(k,ph,wd,last)=><input value={ans[k]} onChange={e=>setA(k,e.target.value)} placeholder={ph} style={{width:wd}}
    onKeyDown={last?(e=>e.key==='Enter'&&check()):undefined}/>;
  return <>
    <ParamInfo kind={kind}/>
    <div className="card">
      <div className="card-t">חוקי חזקות — פרמטרי</div>
      <div className="eq-box"><MxQ s={ex.q}/></div>
      {ex.steps.map((s,i)=>{
        if(i>si)return null;
        const ok=i<si||done;const sv=s.v||ex.v;
        return <div key={i} className={`step-card ${ok?'done':''}`}>
          <div className="step-label">{s.label}</div>
          {ok?<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>
            ✓ <MxQ s={(s.show?s.show+' = ':'')+stepRes2(s,ex)}/>
          </div>:<><div className="ans-row">
            {s.show?<><MxQ s={s.show}/><span>=</span></>:null}
            {s.type==='num'?inp(0,'?',70,true)
            :s.type==='recip'?<Frac n="1" d={<span>{sv}<sup>{inp(0,'?',45,true)}</sup></span>}/>
            :s.type==='exp'?<span>{sv}<sup>{inp(0,'?',50,true)}</sup></span>
            :s.type==='2exp'?<>
              <span>{ex.v}<sup>{inp(0,'?',45)}</sup></span>
              <span>· {ex.w}<sup>{inp(1,'?',45,true)}</sup></span>
            </>:s.type==='coefexp'?<>
              {inp(0,'מקדם',56)}
              <span>· {ex.v}<sup>{inp(1,'?',45,true)}</sup></span>
            </>:<>
              {inp(0,'מקדם',56)}
              <span>· {ex.v}<sup>{inp(1,'?',45)}</sup></span>
              <span>· {ex.w}<sup>{inp(2,'?',45,true)}</sup></span>
            </>}
            <button className="btn bg" onClick={check}>✓ בדוק</button>
          </div><Fb fb={fb}/></>}
        </div>;
      })}
    </div>
    {done?<div className="banner">✅ כל הכבוד!
      <div style={{marginTop:12}}><button className="btn" style={{background:'#fff',color:'#16a34a',fontSize:17}} onClick={reset}>ביטוי חדש ↺</button></div>
    </div>:<div className="center" style={{marginTop:8}}><button className="btn bp" onClick={reset}>ביטוי חדש ↺</button></div>}
  </>;
}

// ה and ו are new (board #131); the mixed expression moved to the end (ז) and keeps its stored name
// "ה. ביטוי מעורב" (data-mp-key), so its earlier practice, stats and links still count.
const paramNames=['כפל פשוט','חזקה של חזקה + כפל','חזקה עם מקדם','חילוק','חזקה אפס','חזקה שלילית','ביטוי מעורב'];
const paramKinds=[null,null,null,null,'zero','neg','mixed'];

function Ch3(){
  const [subIdx,setSubIdx]=useState(0);
  const [ex,setEx]=useState(()=>genParam(0));
  const [step,setStep]=useState(1);
  const [a1,setA1]=useState('');const [a2,setA2]=useState('');
  const [fb,setFb]=useState(null);

  const switchSub=(i)=>{setSubIdx(i);if(i<4)setEx(genParam(i));setStep(1);setA1('');setA2('');setFb(null);};
  const reset=()=>{setEx(genParam(subIdx));setStep(1);setA1('');setA2('');setFb(null);};

  const check=()=>{
    let correct=false;
    if(ex.sub===0||ex.sub===3){correct=parseInt(a1)===ex.ans;}
    else if(ex.sub===1){
      if(step===1){correct=parseInt(a1)===ex.step1;}
      else{correct=parseInt(a2)===ex.ans;}
    }
    else if(ex.sub===2){correct=parseInt(a1)===ex.coefAns&&parseInt(a2)===ex.expAns;}
    if(correct){
      if(ex.sub===1&&step===1){setFb('ok');setTimeout(()=>{setStep(2);setFb(null);},600);}
      else{setFb('ok');setStep(10);}
    } else setFb('err');
  };

  return <div className="content">
    <div className="sub-btns">
      {paramNames.map((l,i)=><button key={i} className={`sub-btn ${subIdx===i?'active':''}`} data-mp-key={i===6?'ה. ביטוי מעורב':undefined} onClick={()=>switchSub(i)}>{String.fromCharCode(1488+i)}. {l}</button>)}
      <button className={`sub-btn ${subIdx===7?'active':''}`} onClick={()=>setSubIdx(7)}>תרגול נוסף</button>
    </div>
    {subIdx===7?<Ch3More key="more"/>:subIdx>=4?<ParamSteps key={subIdx} kind={paramKinds[subIdx]}/>:<>
    <div className="card">
      <div className="card-t">חוקי חזקות — פרמטרי</div>
      <div className="eq-box"><MxQ s={ex.q}/></div>

      {(ex.sub===0||ex.sub===3)?<div className={`step-card ${step>=10?'done':''}`}>
        <div className="step-label">מצא את המעריך</div>
        {step<10?<><div className="ans-row">
          <span style={{fontSize:18}}>{ex.v}<sup><input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} placeholder="?" style={{width:45}} onKeyDown={e=>e.key==='Enter'&&check()}/></sup></span>
          <button className="btn bg" onClick={check}>✓ בדוק</button>
        </div><Fb fb={fb}/></>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ {ex.v}<sup>{ex.ans}</sup></div>}
      </div>

      :ex.sub===1?<>
        <div className={`step-card ${step>1?'done':''}`}>
          <div className="step-label">שלב 1 — פשט ({ex.v}<sup>{ex.a}</sup>)<sup>{ex.b}</sup></div>
          {step===1?<><div className="ans-row">
            <span style={{fontSize:18}}>{ex.v}<sup><input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} placeholder="?" style={{width:45}} onKeyDown={e=>e.key==='Enter'&&check()}/></sup></span>
            <button className="btn bg" onClick={check}>✓ בדוק</button>
          </div><Fb fb={fb}/></>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ {ex.v}<sup>{ex.step1}</sup></div>}
        </div>
        {step>=2&&<div className={`step-card ${step>=10?'done':''}`}>
          <div className="step-label">שלב 2 — חשב <Mx s={`${ex.v}^${ex.step1} · ${pw(ex.v,ex.c)}`}/></div>
          {step<10?<><div className="ans-row">
            <span style={{fontSize:18}}>{ex.v}<sup><input value={a2} onChange={e=>{setA2(e.target.value);setFb(null);}} placeholder="?" style={{width:45}} onKeyDown={e=>e.key==='Enter'&&check()}/></sup></span>
            <button className="btn bg" onClick={check}>✓ בדוק</button>
          </div><Fb fb={fb}/></>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ {ex.v}<sup>{ex.ans}</sup></div>}
        </div>}
      </>

      :<div className={`step-card ${step>=10?'done':''}`}>
        <div className="step-label">מצא את המקדם והמעריך</div>
        {step<10?<><div className="ans-row">
          <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} placeholder="מקדם" style={{width:60}}/>
          <span>· {ex.v}<sup><input value={a2} onChange={e=>{setA2(e.target.value);setFb(null);}} placeholder="?" style={{width:45}}
            onKeyDown={e=>e.key==='Enter'&&check()}/></sup></span>
          <button className="btn bg" onClick={check}>✓ בדוק</button>
        </div><Fb fb={fb}/></>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ {ex.coefAns}{ex.v}<sup>{ex.expAns}</sup></div>}
      </div>}
    </div>
    {step>=10?<div className="banner">✅ כל הכבוד!
      <div style={{marginTop:12}}><button className="btn" style={{background:'#fff',color:'#16a34a',fontSize:17}} onClick={reset}>ביטוי חדש ↺</button></div>
    </div>:<div className="center" style={{marginTop:8}}><button className="btn bp" onClick={reset}>ביטוי חדש ↺</button></div>}
    </>}
  </div>;
}

/* ═══════════════════════════════════════
   CHAPTER 4 — Square Roots
   ═══════════════════════════════════════ */
function genRoot(subIdx){
  if(subIdx===0){// exact: √n² = n
    const n=pick([2,3,4,5,6,7,8,9,10,11,12,13,14,15]);
    return {sub:0,val:n*n,ans:n};
  }
  if(subIdx===1){// simplify: √(a²·b) = a√b
    const pairs=[[2,2,8],[2,3,12],[2,5,20],[2,7,28],[3,2,18],[3,3,27],[3,5,45],[4,2,32],[4,3,48],[5,2,50],[5,3,75],[6,2,72]];
    const [a,b,val]=pick(pairs);
    return {sub:1,val,a,b,q:`√${val}`};
  }
  if(subIdx===2){// operations
    const opType=randInt(0,3);
    if(opType===0){// √a · √b = √(ab)
      const pairs=[[3,12,36,6],[2,8,16,4],[5,20,100,10],[2,18,36,6],[3,27,81,9],[2,32,64,8]];
      const [a,b,prod,ans]=pick(pairs);
      return {sub:2,opType:0,a,b,prod,ans,q:`√${a} · √${b}`};
    }
    if(opType===1){// √a / √b
      const pairs=[[50,2,25,5],[72,2,36,6],[75,3,25,5],[48,3,16,4],[98,2,49,7]];
      const [a,b,div,ans]=pick(pairs);
      return {sub:2,opType:1,a,b,div,ans,q:`√${a} ÷ √${b}`};
    }
    if(opType===2){// k√a + m√a = (k+m)√a
      const base=pick([2,3,5,7]);const k=randInt(1,5),m=randInt(1,5);
      return {sub:2,opType:2,base,k,m,ans:k+m,q:`${k}√${base} + ${m}√${base}`};
    }
    // opType===3: √8 + √2 = 3√2
    const triples=[[8,2,3,2],[18,2,4,2],[12,3,3,3],[27,3,4,3],[20,5,3,5],[45,5,4,5],[50,2,6,2]];
    const [a,b,coef,base]=pick(triples);
    return {sub:2,opType:3,a,b,coef,base,q:`√${a} + √${b}`};
  }
  return genRoot(0);
}

const rootNames=['שורשים מדויקים','פישוט שורשים','פעולות עם שורשים'];

// Exact roots: an example and the multiplication table, whose diagonal holds every perfect square.
function RootExactInfo(){
  const n=[1,2,3,4,5,6,7,8,9,10];
  // open on computers; on phones it starts closed so the exercise stays close
  const [wide]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(min-width: 700px)').matches);
  return <div className="info pw-info">
    <p><b>דוגמה:</b> <span className="mx"><Root>49</Root> = 7</span>, כי <span className="mx">7<sup>2</sup> = 7·7 = 49</span>. שואלים: איזה מספר כפול עצמו נותן 49?</p>
    <p>השורשים המדויקים נמצאים על <b>האלכסון של לוח הכפל</b>: שם כל מספר כפול עצמו.</p>
    <details className="sq-details" open={wide}>
      <summary>לוח הכפל — האלכסון</summary>
      <div className="sq-wrap"><table className="sq-table" dir="ltr"><tbody>
        <tr><th>×</th>{n.map(c=><th key={c}>{c}</th>)}</tr>
        {n.map(r=><tr key={r}><th>{r}</th>{n.map(c=><td key={c} className={r===c?'d':''}>{r*c}</td>)}</tr>)}
      </tbody></table></div>
    </details>
    <p className="pw-warn">⭐ חשוב לדעת בעל פה את השורשים המדויקים לפחות עד 100:</p>
    <div className="sq-chips" dir="ltr">{n.map(k=><span key={k}><Root>{k*k}</Root> = {k}</span>)}</div>
  </div>;
}

// Simplifying roots: the rule, why it is true (law 4: power of a product), and an example.
function RootSimplifyInfo(){
  return <div className="info pw-info">
    <p><b>הכלל:</b> <Mx s="√(a·b) = √a · √b"/>. שורש של מכפלה שווה למכפלת השורשים (כש-a ו-b אינם שליליים).</p>
    <p><b>למה?</b> לפי חוק 4 בחוקי חזקות (חזקה של מכפלה): <Mx s="(√a · √b)^2 = (√a)^2 · (√b)^2 = a·b"/>. כלומר <Mx s="√a · √b"/> הוא המספר שבריבוע נותן <span className="mx">a·b</span>, ולכן הוא <Mx s="√(a·b)"/>.</p>
    <p><b>דוגמה:</b> <Mx s="√12 = √(4·3) = √4 · √3 = 2√3"/></p>
    <p>הטריק: מחפשים את <b>הריבוע המושלם הגדול ביותר</b> שמחלק את המספר (מהאלכסון של לוח הכפל), ומוציאים את השורש שלו מחוץ לשורש.</p>
  </div>;
}

function Ch4(){
  const [subIdx,setSubIdx]=useState(0);
  const [ex,setEx]=useState(()=>genRoot(0));
  const [step,setStep]=useState(1);
  const [a1,setA1]=useState('');const [a2,setA2]=useState('');
  const [fb,setFb]=useState(null);

  const switchSub=(i)=>{setSubIdx(i);setEx(genRoot(i));setStep(1);setA1('');setA2('');setFb(null);};
  const reset=()=>{setEx(genRoot(subIdx));setStep(1);setA1('');setA2('');setFb(null);};

  const check=()=>{
    let correct=false;
    if(ex.sub===0){correct=parseInt(a1)===ex.ans;}
    else if(ex.sub===1){
      if(step===1){// decomposition: a² and b
        const v1=parseInt(a1),v2=parseInt(a2);
        correct=(v1===ex.a*ex.a&&v2===ex.b);
      } else {// final: coef√base
        const v1=parseInt(a1),v2=parseInt(a2);
        correct=v1===ex.a&&v2===ex.b;
      }
    } else {
      if(ex.opType===0){correct=parseInt(a1)===ex.ans;}
      else if(ex.opType===1){correct=parseInt(a1)===ex.ans;}
      else if(ex.opType===2){correct=parseInt(a1)===ex.ans;}
      else{// √a+√b = coef√base
        const v1=parseInt(a1),v2=parseInt(a2);
        correct=v1===ex.coef&&v2===ex.base;
      }
    }
    if(correct){
      if(ex.sub===1&&step===1){setFb('ok');setTimeout(()=>{setStep(2);setFb(null);},600);}
      else{setFb('ok');setStep(10);}
    } else setFb('err');
  };

  return <div className="content">
    <div className="info">
      <b>שורש ריבועי</b> הוא הפעולה ההפוכה לחזקה שנייה: <span style={{direction:'ltr',display:'inline-block'}}><Root>n²</Root> = n</span>
    </div>
    <div className="sub-btns">
      {rootNames.map((l,i)=><button key={i} className={`sub-btn ${subIdx===i?'active':''}`} onClick={()=>switchSub(i)}>{String.fromCharCode(1488+i)}. {l}</button>)}
      <button className={`sub-btn ${subIdx===3?'active':''}`} onClick={()=>setSubIdx(3)}>תרגול נוסף</button>
    </div>
    {subIdx===3?<Ch4More key="more"/>:<>
    {subIdx===0&&<RootExactInfo/>}
    {subIdx===1&&<RootSimplifyInfo/>}
    <div className="card">
      <div className="card-t">{rootNames[subIdx]}</div>

      {ex.sub===0?<>
        <div className="eq-box"><Root>{ex.val}</Root> = ?</div>
        <div className="vis-wrap">
          <div style={{textAlign:'center'}}>
            <svg viewBox="0 0 120 120" style={{width:100,height:100}}>
              <rect x={5} y={5} width={110} height={110} fill="#ede9fe" stroke="#7c3aed" strokeWidth={2} rx={6}/>
              <text x={60} y={50} textAnchor="middle" fontSize="14" fill="#7c3aed" fontWeight="700">שטח = {ex.val}</text>
              <text x={60} y={75} textAnchor="middle" fontSize="14" fill="#6d28d9">צלע = ?</text>
            </svg>
          </div>
        </div>
        <div className={`step-card ${step>=10?'done':''}`}>
          <div className="step-label">איזה מספר בריבוע נותן {ex.val}?</div>
          {step<10?<><div className="ans-row">
            <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} placeholder="?" onKeyDown={e=>e.key==='Enter'&&check()}/>
            <button className="btn bg" onClick={check}>✓ בדוק</button>
          </div><Fb fb={fb}/></>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>✓ {ex.ans}</div>}
        </div>
      </>

      :ex.sub===1?<>
        <div className="eq-box"><RootText s={ex.q} flat/> = ?<Root>?</Root></div>
        <div className={`step-card ${step>1?'done':''}`}>
          <div className="step-label">שלב 1 — פרק: <span className="mx"><Root>{ex.val}</Root> = <Root>__ · __</Root></span></div>
          {step===1?<><div className="ans-row">
            <Root row>
            <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} placeholder="ריבועי" style={{width:55}}/>
            <span>·</span>
            <input value={a2} onChange={e=>{setA2(e.target.value);setFb(null);}} placeholder="שארית" style={{width:55}} onKeyDown={e=>e.key==='Enter'&&check()}/>
            </Root>
            <button className="btn bg" onClick={check}>✓ בדוק</button>
          </div><Fb fb={fb}/></>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}><span>✓ <Root>{ex.a*ex.a}·{ex.b}</Root></span></div>}
        </div>
        {step>=2&&<div className={`step-card ${step>=10?'done':''}`}>
          <div className="step-label">שלב 2 — הוצא מהשורש</div>
          {step<10?<><div className="ans-row">
            <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} placeholder="מקדם" style={{width:50}}/>
            <Root row><input value={a2} onChange={e=>{setA2(e.target.value);setFb(null);}} placeholder="?" style={{width:50}} onKeyDown={e=>e.key==='Enter'&&check()}/></Root>
            <button className="btn bg" onClick={check}>✓ בדוק</button>
          </div><Fb fb={fb}/></>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}><span>✓ {ex.a}<Root>{ex.b}</Root></span></div>}
        </div>}
      </>

      :<>
        <div className="eq-box"><MxQ s={ex.q+' = ?'}/></div>
        <div className={`step-card ${step>=10?'done':''}`}>
          <div className="step-label">חשב</div>
          {step<10?<><div className="ans-row">
            {(ex.opType===3)?<>
              <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} placeholder="מקדם" style={{width:50}}/>
              <Root row><input value={a2} onChange={e=>{setA2(e.target.value);setFb(null);}} placeholder="?" style={{width:50}} onKeyDown={e=>e.key==='Enter'&&check()}/></Root>
            </>:ex.opType===2?<>
              <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} placeholder="מקדם" style={{width:50}} onKeyDown={e=>e.key==='Enter'&&check()}/>
              <Root>{ex.base}</Root>
            </>:<>
              <input value={a1} onChange={e=>{setA1(e.target.value);setFb(null);}} placeholder="?" onKeyDown={e=>e.key==='Enter'&&check()}/>
            </>}
            <button className="btn bg" onClick={check}>✓ בדוק</button>
          </div><Fb fb={fb}/></>:<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>
            {ex.opType===3?<span>✓ {ex.coef}<Root>{ex.base}</Root></span>:ex.opType===2?<span>✓ {ex.ans}<Root>{ex.base}</Root></span>:`✓ ${ex.ans}`}
          </div>}
        </div>
      </>}
    </div>
    {step>=10?<div className="banner">✅ כל הכבוד!
      <div style={{marginTop:12}}><button className="btn" style={{background:'#fff',color:'#16a34a',fontSize:17}} onClick={reset}>תרגיל חדש ↺</button></div>
    </div>:<div className="center" style={{marginTop:8}}><button className="btn bp" onClick={reset}>תרגיל חדש ↺</button></div>}
    </>}
  </div>;
}

/* ═══════════════════════════════════════
   CHAPTER 5 — Everything Together
   ═══════════════════════════════════════ */
// Board #122: division as a fraction, bigger exponents, more letters, and harder exercises with
// several laws that the student solves in steps (one law per step).
// An exercise = q (the whole expression) + steps: {label, show (the part simplified in this step;
// '' = the whole question), type, ans}. type: 'exp' x^? · '2exp' x^?·y^? · 'coefexp' ?·x^? · 'coef2exp' ?·x^?·y^?
function one(type,ans){return [{label:'פשט את הביטוי',show:'',type,ans}];}
function st(n,label,show,type,ans){return {label:`שלב ${n} — ${label}`,show,type,ans};}
const DIV='חלק את המונה במכנה (חילוק חזקות)';
function genCombined(diff){
  const [v,w]=pickVars();
  // easy: one power law, or two laws in two steps
  const easy=[
    ()=>{const h=randInt(2,20);return {q:`√(${v}^${2*h}) = ${v}^?`,steps:one('exp',[h])};},
    ()=>{const a=randInt(2,25),b=randInt(2,25);return {q:`${v}^${a} · ${v}^${b} = ${v}^?`,steps:one('exp',[a+b])};},
    ()=>{const a=randInt(5,40),b=randInt(1,a-1);return {q:`${v}^${a} ÷ ${pw(v,b)} = ${v}^?`,steps:one('exp',[a-b])};},
    ()=>{const a=randInt(2,12),b=randInt(2,4);return {q:`(${v}^${a})^${b} = ${v}^?`,steps:one('exp',[a*b])};},
    ()=>{const a=randInt(1,15),b=randInt(1,15),c=randInt(1,15),d=randInt(1,15);
      return {q:`${pw(v,a)}${pw(w,b)} · ${pw(v,c)}${pw(w,d)} = ${v}^?·${w}^?`,steps:one('2exp',[a+c,b+d])};},
    ()=>{const a=randInt(3,12),b=randInt(1,2*a-1);return {q:`(${v}^${a})^2 ÷ ${pw(v,b)} = ${v}^?`,steps:[
      st(1,'פשט את המונה (חזקה של חזקה)',`(${v}^${a})^2`,'exp',[2*a]),
      st(2,DIV,`${v}^${2*a} ÷ ${pw(v,b)}`,'exp',[2*a-b])]};},
    ()=>{const a=randInt(2,20),b=randInt(2,20),c=randInt(1,a+b-1);return {q:`${v}^${a} · ${v}^${b} ÷ ${pw(v,c)} = ${v}^?`,steps:[
      st(1,'פשט את המונה (כפל חזקות)',`${v}^${a} · ${v}^${b}`,'exp',[a+b]),
      st(2,DIV,`${v}^${a+b} ÷ ${pw(v,c)}`,'exp',[a+b-c])]};},
  ];
  // medium: a root together with a power law
  const medium=[
    ()=>{const h=randInt(2,15);return {q:`(√${v})^${2*h} = ${v}^?`,steps:one('exp',[h])};},
    ()=>{const h=randInt(1,15),b=randInt(1,20);return {q:`√(${v}^${2*h}) · ${pw(v,b)} = ${v}^?`,steps:[
      st(1,'פשט את השורש',`√(${v}^${2*h})`,'exp',[h]),
      st(2,'כפל את החזקות (כפל חזקות)',`${pw(v,h)} · ${pw(v,b)}`,'exp',[h+b])]};},
    ()=>{const h=randInt(1,15),a=randInt(h+1,h+20);return {q:`${v}^${a} ÷ √(${v}^${2*h}) = ${v}^?`,steps:[
      st(1,'פשט את המכנה (שורש)',`√(${v}^${2*h})`,'exp',[h]),
      st(2,DIV,`${v}^${a} ÷ ${pw(v,h)}`,'exp',[a-h])]};},
    ()=>{const k=randInt(2,10),a=randInt(1,15);return {q:`(${k}${pw(v,a)})^2 = ?·${v}^?`,steps:one('coefexp',[k*k,2*a])};},
    ()=>{const c=randInt(2,4),a=randInt(1,10),b=randInt(1,10);return {q:`(${pw(v,a)}${pw(w,b)})^${c} = ${v}^?·${w}^?`,steps:one('2exp',[a*c,b*c])};},
  ];
  // hard: several laws in one expression; the long ones are solved in steps
  const hard=[
    ()=>{const p=randInt(1,15),r=randInt(1,15);return {q:`√(${v}^${2*p}·${w}^${2*r}) = ${v}^?·${w}^?`,steps:one('2exp',[p,r])};},
    ()=>{const r=randInt(2,12),a=2*randInt(1,15);return {q:`√(${r*r}${v}^${a}) = ?·${v}^?`,steps:one('coefexp',[r,a/2])};},
    ()=>{let a,b;do{a=2*randInt(0,14)+1;b=2*randInt(0,14)+1;}while(a===1&&b===1);
      const rt=(e)=>e===1?`√${v}`:`√(${v}^${e})`;
      return {q:`${rt(a)} · ${rt(b)} = ${v}^?`,steps:one('exp',[(a+b)/2])};},
    ()=>{const a=randInt(1,15),b=randInt(a+1,a+20);return {q:`${v}^(−${a}) · ${v}^${b} = ${v}^?`,steps:one('exp',[b-a])};},
    ()=>{const a=randInt(2,8),b=randInt(2,8),c=randInt(2,4),d=randInt(1,a*c-1);
      return {q:`(${v}^${a}${w}^${b})^${c} ÷ ${pw(v,d)} = ${v}^?·${w}^?`,steps:[
      st(1,'פשט את המונה (חזקה של מכפלה)',`(${v}^${a}${w}^${b})^${c}`,'2exp',[a*c,b*c]),
      st(2,DIV,`${v}^${a*c}${w}^${b*c} ÷ ${pw(v,d)}`,'2exp',[a*c-d,b*c])]};},
    ()=>{const a=randInt(2,8),b=randInt(2,4),c=randInt(1,15),d=randInt(1,a*b+c-1);
      return {q:`(${v}^${a})^${b} · ${pw(v,c)} ÷ ${pw(v,d)} = ${v}^?`,steps:[
      st(1,'פשט את הסוגריים (חזקה של חזקה)',`(${v}^${a})^${b}`,'exp',[a*b]),
      st(2,'פשט את המונה (כפל חזקות)',`${v}^${a*b} · ${pw(v,c)}`,'exp',[a*b+c]),
      st(3,DIV,`${v}^${a*b+c} ÷ ${pw(v,d)}`,'exp',[a*b+c-d])]};},
    ()=>{const c=randInt(2,3),k=c===2?randInt(2,6):randInt(2,4),K=Math.pow(k,c);
      const divs=[];for(let m=2;m<K;m++)if(K%m===0)divs.push(m);const m=pick(divs);
      const a=randInt(1,8),b=randInt(1,8),d=randInt(1,a*c-1),e=randInt(1,b*c-1);
      return {q:`(${k}${pw(v,a)}${pw(w,b)})^${c} ÷ ${m}${pw(v,d)}${pw(w,e)} = ?·${v}^?·${w}^?`,steps:[
      st(1,'פשט את המונה (חזקה של מכפלה)',`(${k}${pw(v,a)}${pw(w,b)})^${c}`,'coef2exp',[K,a*c,b*c]),
      st(2,DIV,`${K}${v}^${a*c}${w}^${b*c} ÷ ${m}${pw(v,d)}${pw(w,e)}`,'coef2exp',[K/m,a*c-d,b*c-e])]};},
    ()=>{let a,b,c,d,e;do{a=randInt(1,6);b=randInt(1,6);c=randInt(2,3);d=randInt(2,6);e=randInt(2,3);}while((a+b)*c<=d*e);
      return {q:`(${pw(v,a)} · ${pw(v,b)})^${c} ÷ (${v}^${d})^${e} = ${v}^?`,steps:[
      st(1,'פשט את המונה',`(${pw(v,a)} · ${pw(v,b)})^${c}`,'exp',[(a+b)*c]),
      st(2,'פשט את המכנה (חזקה של חזקה)',`(${v}^${d})^${e}`,'exp',[d*e]),
      st(3,DIV,`${v}^${(a+b)*c} ÷ ${v}^${d*e}`,'exp',[(a+b)*c-d*e])]};},
    ()=>{let a,b,c,d,e,f;do{a=randInt(1,12);b=randInt(1,12);c=randInt(1,12);d=randInt(1,12);e=randInt(1,12);f=randInt(1,12);}while(e>=a+c||f>=b+d);
      return {q:`${pw(v,a)}${pw(w,b)} · ${pw(v,c)}${pw(w,d)} ÷ ${pw(v,e)}${pw(w,f)} = ${v}^?·${w}^?`,steps:[
      st(1,'פשט את המונה (כפל חזקות)',`${pw(v,a)}${pw(w,b)} · ${pw(v,c)}${pw(w,d)}`,'2exp',[a+c,b+d]),
      st(2,DIV,`${v}^${a+c}${w}^${b+d} ÷ ${pw(v,e)}${pw(w,f)}`,'2exp',[a+c-e,b+d-f])]};},
  ];
  return {diff,v,w,...pick([easy,medium,hard][diff])()};
}
// the answer of a step, as text for MxQ
function stepRes(type,v,w,a){
  return type==='exp'?pw(v,a[0]):type==='2exp'?`${pw(v,a[0])}·${pw(w,a[1])}`:type==='coefexp'?`${a[0]}${pw(v,a[1])}`:`${a[0]}${pw(v,a[1])}${pw(w,a[2])}`;
}

const diffNames=['קל','בינוני','קשה'];

function Ch5(){
  const [diff,setDiff]=useState(0);
  const [ex,setEx]=useState(()=>genCombined(0));
  const [si,setSi]=useState(0); // the step being solved
  const [ans,setAns]=useState(['','','']);
  const [fb,setFb]=useState(null);const [done,setDone]=useState(false);

  const fresh=(e)=>{setEx(e);setSi(0);setAns(['','','']);setFb(null);setDone(false);};
  const switchDiff=(d)=>{setDiff(d);fresh(genCombined(d));};
  const reset=()=>fresh(genCombined(diff));
  const setA=(k,val)=>{setAns(a=>{const n=a.slice();n[k]=val;return n;});setFb(null);};

  const check=()=>{
    const s=ex.steps[si];
    const correct=s.ans.every((x,k)=>parseFloat(String(ans[k]).replace('−','-'))===x);
    if(!correct){setFb('err');return;}
    setFb('ok');
    if(si===ex.steps.length-1){setDone(true);return;}
    setTimeout(()=>{setSi(si+1);setAns(['','','']);setFb(null);},600);
  };
  const inp=(k,ph,wd,last)=><input value={ans[k]} onChange={e=>setA(k,e.target.value)} placeholder={ph} style={{width:wd}}
    onKeyDown={last?(e=>e.key==='Enter'&&check()):undefined}/>;

  return <div className="content">
    <div className="sub-btns">
      {diffNames.map((l,i)=><button key={i} className={`sub-btn ${diff===i?'active':''}`} onClick={()=>switchDiff(i)}>{l}</button>)}
      <button className={`sub-btn ${diff===3?'active':''}`} onClick={()=>setDiff(3)}>תרגול נוסף</button>
    </div>
    {diff===3?<Ch5More key="more"/>:<>
    <div className="card">
      <div className="card-t">הכל יחד</div>
      <div className="eq-box"><MxQ s={ex.q}/></div>
      {ex.steps.map((s,i)=>{
        if(i>si)return null;
        const ok=i<si||done;
        return <div key={i} className={`step-card ${ok?'done':''}`}>
          <div className="step-label">{s.label}</div>
          {ok?<div className="ans-row" style={{color:'#16a34a',fontWeight:700}}>
            ✓ <MxQ s={(s.show?s.show+' = ':'')+stepRes(s.type,ex.v,ex.w,s.ans)}/>
          </div>:<><div className="ans-row">
            {s.show?<><MxQ s={s.show}/><span>=</span></>:null}
            {s.type==='exp'?<>
              <span>{ex.v}<sup>{inp(0,'?',45,true)}</sup></span>
            </>:s.type==='2exp'?<>
              <span>{ex.v}<sup>{inp(0,'?',40)}</sup></span>
              <span>· {ex.w}<sup>{inp(1,'?',40,true)}</sup></span>
            </>:s.type==='coefexp'?<>
              {inp(0,'מקדם',50)}
              <span>· {ex.v}<sup>{inp(1,'?',40,true)}</sup></span>
            </>:<>
              {inp(0,'מקדם',50)}
              <span>· {ex.v}<sup>{inp(1,'?',40)}</sup></span>
              <span>· {ex.w}<sup>{inp(2,'?',40,true)}</sup></span>
            </>}
            <button className="btn bg" onClick={check}>✓ בדוק</button>
          </div><Fb fb={fb}/></>}
        </div>;
      })}
    </div>
    {done?<div className="banner">✅ כל הכבוד!
      <div style={{marginTop:12}}><button className="btn" style={{background:'#fff',color:'#16a34a',fontSize:17}} onClick={reset}>ביטוי חדש ↺</button></div>
    </div>:<div className="center" style={{marginTop:8}}><button className="btn bp" onClick={reset}>ביטוי חדש ↺</button></div>}
    </>}
  </div>;
}

/* ═══════ Main App ═══════ */
function App(){
  const [ch,setCh]=useState(1);
  const labels=['הבנת חזקות','חוקי חזקות','פרמטרי','שורשים','הכל יחד'];
  return <div>
    <div className="hdr">
      <div className="hdr-title">חזקות ושורשים</div>
      <div className="ch-btns">
        {labels.map((l,i)=><button key={i} className={`ch-btn ${ch===i+1?'active':''}`} onClick={()=>setCh(i+1)}>{i+1}. {l}</button>)}
      </div>
    </div>
    {ch===1?<Ch1 key="c1"/>:ch===2?<Ch2 key="c2"/>:ch===3?<Ch3 key="c3"/>:ch===4?<Ch4 key="c4"/>:<Ch5 key="c5"/>}
  </div>;
}


// ===== END ORIGINAL =====
export default App;
