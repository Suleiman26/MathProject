'use client';
/* eslint-disable */
// Topic code by Sulaiman, copied unchanged from public/classic/inequalities.html
// (tools/verify-logic.py proves it). Added: these lines + the export at the end.
// Removed: the old ReactDOM.createRoot(...).render(<App/>) line.
import React from 'react';
import ReactDOM from 'react-dom';
// Chapter 4 (fixes board #84, Sulaiman 2026-11-21) comes from the "חדש" module: src/topics/new/ (Mount.jsx, chapters/).
import NewChapter from '../new/Mount';
import quadInequality from '../new/chapters/equations/quad-inequality.js';
// "תרגול נוסף" in chapters 1, 2, 3, 4 (qtypes ineq-*): ./more.jsx
import { GeoHost, MoreBtn, MorePanel } from '@/components/geo/GeoHost';
import { IQ_MORE, CH4_EXTRA } from './more';
// ===== BEGIN ORIGINAL =====

const {useState,useEffect,useRef} = React;

/* ---------- generic helpers ---------- */
function randInt(a,b){return Math.floor(Math.random()*(b-a+1))+a;}
function pick(arr){return arr[Math.floor(Math.random()*arr.length)];}
const SIGNS=['<','>','≤','≥'];
function flipSign(s){return {'<':'>','>':'<','≤':'≥','≥':'≤'}[s];}
function dirOfSign(s){return (s==='>'||s==='≥')?'right':'left';}
function closedOfSign(s){return (s==='≥'||s==='≤');}
function signFromDirClosed(dir,closed){
  if(dir==='right') return closed?'≥':'>';
  return closed?'≤':'<';
}
function parseIntList(text){const m=text.match(/-?\d+/g);return m?m.map(Number):[];}
function sameSet(a,b){
  const A=[...new Set(a)].sort((x,y)=>x-y);
  const B=[...new Set(b)].sort((x,y)=>x-y);
  return A.length===B.length && A.every((v,i)=>v===B[i]);
}
function integersInRange(lo,closedLo,hi,closedHi){
  const start=closedLo?lo:lo+1, end=closedHi?hi:hi-1;
  const out=[]; for(let i=start;i<=end;i++) out.push(i);
  return out;
}
// The final solution is always written with < or ≤ (x > 3 is shown as 3 < x).
function isLtSign(s){return s==='<'||s==='≤';}
function iqNum(n){return n<0?'−'+Math.abs(n):String(n);}
function ieqFinal(sign,value){
  return isLtSign(sign) ? `x ${sign} ${iqNum(value)}` : `${iqNum(value)} ${flipSign(sign)} x`;
}
function Fb({ok}){
  return <div className={`fb ${ok?'ok':'err'}`}>{ok?'✓ נכון!':'✗ לא נכון, נסו שוב'}</div>;
}

/* ---------- inequality term / solver logic ---------- */
function ieqMkTerm(type,coef){return {id:Math.random().toString(36).slice(2),type,coef};}
function ieqNegTerm(t){return {...t,coef:-t.coef};}
function ieqDoMove(state,side,id){
  const from = side==='left'?state.left:state.right;
  const to   = side==='left'?state.right:state.left;
  const term = from.find(t=>t.id===id);
  if(!term) return state;
  const newFrom = from.filter(t=>t.id!==id);
  const newTo   = [...to, ieqNegTerm(term)];
  return side==='left' ? {...state,left:newFrom,right:newTo} : {...state,left:newTo,right:newFrom};
}
function ieqDoSimplify(state){
  function combine(terms){
    let x=0,c=0;
    terms.forEach(t=>{ if(t.type==='x') x+=t.coef; else c+=t.coef; });
    const out=[];
    if(x!==0) out.push(ieqMkTerm('x',x));
    if(c!==0 || out.length===0) out.push(ieqMkTerm('const',c));
    return out;
  }
  return {...state,left:combine(state.left),right:combine(state.right)};
}
function ieqDoDivide(state,k){
  const all=[...state.left,...state.right];
  if(k===0 || all.some(t=>t.coef%k!==0)) return {ok:false};
  const div=terms=>terms.map(t=>ieqMkTerm(t.type,t.coef/k));
  let sign=state.sign;
  if(k<0) sign=flipSign(sign);
  return {ok:true,state:{...state,left:div(state.left),right:div(state.right),sign}};
}
function ieqCheckSolved(state){
  const {left,right,sign}=state;
  const isX1=arr=>arr.length===1 && arr[0].type==='x' && arr[0].coef===1;
  const isBareConst=arr=>arr.length===0 || (arr.length===1 && arr[0].type==='const');
  const constVal=arr=>arr.length===0?0:arr[0].coef;
  if(isX1(left) && isBareConst(right)) return {sign,value:constVal(right)};
  if(isX1(right) && isBareConst(left)) return {sign:flipSign(sign),value:constVal(left)};
  return null;
}
function makeIneqForSolution(v,sign){
  const a=randInt(2,5);
  const b=randInt(-10,10);
  const c=a*v+b;
  return {a,b,c,sign,v};
}
function fmtLinear(a,b){
  let s = a===1?'x':(a+'x');
  if(b>0) s+=' + '+b; else if(b<0) s+=' - '+Math.abs(b);
  return s;
}
function ineqText(a,b,c,sign){ return `${fmtLinear(a,b)}  ${sign}  ${c}`; }

/* ---------- drag-based term pill ---------- */
const LP=400;
function IeqTermPill({term,side,onMove,onDivideRequest}){
  const [grabbed,setGrabbed]=useState(false);
  const [ghost,setGhost]=useState(null);
  function label(t){
    if(t.type==='const') return String(t.coef);
    if(t.coef===1) return 'x';
    if(t.coef===-1) return '-x';
    return t.coef+'x';
  }
  function onPointerDown(e){
    e.stopPropagation();
    const startX=e.clientX, startY=e.clientY;
    let longPressed=false, moved=false;
    const timer=setTimeout(()=>{ longPressed=true; setGrabbed(true); setGhost({x:startX,y:startY}); },LP);
    function move(ev){
      const dx=ev.clientX-startX, dy=ev.clientY-startY;
      if(Math.abs(dx)>6||Math.abs(dy)>6) moved=true;
      if(longPressed) setGhost({x:ev.clientX,y:ev.clientY});
    }
    function up(ev){
      clearTimeout(timer);
      window.removeEventListener('pointermove',move);
      window.removeEventListener('pointerup',up);
      if(longPressed){
        setGrabbed(false); setGhost(null);
        const el=document.elementFromPoint(ev.clientX,ev.clientY);
        const zone=el && el.closest('[data-zone]');
        if(zone){
          const targetSide=zone.getAttribute('data-zone');
          if(targetSide!==side) onMove(side,term.id);
        }
      } else if(!moved){
        if(term.type==='x' && Math.abs(term.coef)!==1) onDivideRequest(term.coef);
      }
    }
    window.addEventListener('pointermove',move);
    window.addEventListener('pointerup',up);
  }
  return <>
    <span className={`ieq-pill ${grabbed?'ieq-grabbed':''}`} onPointerDown={onPointerDown}>{label(term)}</span>
    {ghost && ReactDOM.createPortal(
      <span className="ieq-ghost" style={{left:ghost.x,top:ghost.y}}>{label(term)}</span>,
      document.body
    )}
  </>;
}

function SolvedConfirm({sign,value,onCorrect}){
  const [txt,setTxt]=useState('');
  const [fb,setFb]=useState(null);
  function check(){
    const n=parseInt(txt,10);
    if(!isNaN(n) && n===value){ setFb('ok'); setTimeout(onCorrect,450); }
    else setFb('err');
  }
  const lt=isLtSign(sign);
  return <div>
    <div className="iq-final-t">כתבו את הפתרון הסופי. את הסימן כותבים תמיד כך: <span className="iq-m">{closedOfSign(sign)?'≤':'<'}</span></div>
    <div className="ans-row" style={{direction:'ltr'}}>
      {lt && <span style={{fontSize:'1.3rem',fontWeight:700,color:'#831843'}}>x {sign}</span>}
      <input value={txt} onChange={e=>{setTxt(e.target.value);setFb(null);}} style={{width:70}}/>
      {!lt && <span style={{fontSize:'1.3rem',fontWeight:700,color:'#831843'}}>{flipSign(sign)} x</span>}
      <button className="btn bp" onClick={check}>✓ בדוק</button>
      {fb==='err' && <Fb ok={false}/>}
      {fb==='ok' && <Fb ok={true}/>}
    </div>
  </div>;
}

// Solve like an equation: write an operation on both sides, then simplify. Each line stays on screen.
function iqTerms(terms){
  const parts=[];
  terms.forEach((t,i)=>{
    if(t.coef===0 && terms.length>1) return;
    const abs=Math.abs(t.coef);
    const body=t.type==='x'?(abs===1?'x':abs+'x'):String(abs);
    if(parts.length===0) parts.push((t.coef<0?'−':'')+body);
    else parts.push((t.coef<0?' − ':' + ')+body);
  });
  return parts.join('')||'0';
}
const IQ_OPS={'+':'+','-':'−','*':'·','/':'÷'};
function iqWithOp(terms,o,n){
  const side=iqTerms(terms);
  const num=n<0?'('+'−'+Math.abs(n)+')':String(n);
  const wrap=(o==='*'||o==='/')&&terms.filter(t=>t.coef!==0).length>1?'('+side+')':side;
  return wrap+' '+IQ_OPS[o]+' '+num;
}
function iqClean(terms){
  const out=terms.filter(t=>t.coef!==0);
  return out.length?out:[ieqMkTerm('const',0)];
}
function iqHasLike(terms){
  return terms.filter(t=>t.type==='x').length>1 || terms.filter(t=>t.type==='const').length>1;
}
function iqTermLabel(t,first){
  const abs=Math.abs(t.coef);
  const body=t.type==='x'?(abs===1?'x':abs+'x'):String(abs);
  return first?((t.coef<0?'−':'')+body):((t.coef<0?'− ':'+ ')+body);
}
// Add k to both sides. Where k meets its opposite number the pair cancels right away (board #75).
function iqAddBoth(state,k){
  let auto=null;
  function side(terms,name){
    const i=terms.findIndex(t=>t.type==='const'&&t.coef===-k);
    if(i<0) return iqClean([...terms,ieqMkTerm('const',k)]);
    auto=auto?'both':name;
    return iqClean(terms.filter((_,j)=>j!==i));
  }
  const left=side(state.left,'left'), right=side(state.right,'right');
  return {left,right,auto};
}
function IeqSolver({a,b,c,sign,onSolved}){
  const [state,setState]=useState(()=>({left:iqClean([ieqMkTerm('x',a),ieqMkTerm('const',b)]),right:[ieqMkTerm('const',c)],sign}));
  const [sel,setSel]=useState(()=>new Set());
  const [selErr,setSelErr]=useState('');
  const [hist,setHist]=useState([]);
  const [pending,setPending]=useState(null);
  const [opSym,setOpSym]=useState('-');
  const [opNum,setOpNum]=useState('');
  const [err,setErr]=useState(null);
  const [note,setNote]=useState(null);
  const [auto,setAuto]=useState(null);
  const [solvedInfo,setSolvedInfo]=useState(null);
  const [confirmed,setConfirmed]=useState(false);

  useEffect(()=>{
    if(confirmed) return;
    setSolvedInfo(pending?null:ieqCheckSolved(state));
  },[state,pending]);

  function applyOp(){
    const n=parseInt(String(opNum).replace('−','-'),10);
    if(isNaN(n)){ setErr('כתבו מספר'); return; }
    if((opSym==='*'||opSym==='/')&&n===0){ setErr(opSym==='/'?'אי אפשר לחלק ב-0':'כפל ב-0 מוחק את כל האי-שוויון'); return; }
    if((opSym==='+'||opSym==='-')&&n===0){ setErr('הוספה או חיסור של 0 לא משנים כלום'); return; }
    if(opSym==='/'&&[...state.left,...state.right].some(t=>t.coef%n!==0)){ setErr('לא כל האיברים מתחלקים ב-'+n+'. נסו פעולה אחרת קודם.'); return; }
    setErr(null); setNote(null); setAuto(null); setSel(new Set()); setSelErr('');
    if(opSym==='+'||opSym==='-'){
      // the number is written on both sides. Fixes board #75: on a side where it cancels a number
      // (x + 5 − 5) the computer simplifies by itself; the student joins like terms only on the other side
      const k=opSym==='+'?n:-n;
      const res=iqAddBoth(state,k);
      if(res.auto){
        const written=`${iqTerms([...state.left,ieqMkTerm('const',k)])}  ${state.sign}  ${iqTerms([...state.right,ieqMkTerm('const',k)])}`;
        setHist(h=>hist.length>0?[...h,cur,written]:[...h,written]);
      } else if(hist.length>0) setHist(h=>[...h,cur]);
      setAuto(res.auto?{side:res.auto,num:Math.abs(k),more:iqHasLike(res.left)||iqHasLike(res.right)}:null);
      setState({...state,left:res.left,right:res.right});
      setOpNum('');
      return;
    }
    setPending({o:opSym,n});
  }
  function toggleSel(id){
    setSel(prev=>{const n=new Set(prev); n.has(id)?n.delete(id):n.add(id); return n;});
    setSelErr('');
  }
  function combineSel(){
    const picked=[];
    [['left',state.left],['right',state.right]].forEach(([side,terms])=>terms.forEach(t=>{ if(sel.has(t.id)) picked.push({...t,side}); }));
    if(picked.length<2) return;
    if(new Set(picked.map(t=>t.type)).size>1){ setSelErr('לא ניתן לפשט איברים שאינם מאותה משפחה (x, מספרים)'); return; }
    if(new Set(picked.map(t=>t.side)).size>1){ setSelErr('ניתן לפשט רק איברים שנמצאים באותו צד'); return; }
    const side=picked[0].side, type=picked[0].type;
    const sum=picked.reduce((acc,t)=>acc+t.coef,0);
    let placed=false; const out=[];
    state[side].forEach(t=>{
      if(!sel.has(t.id)) out.push(t);
      else if(!placed){ placed=true; if(sum!==0) out.push(ieqMkTerm(type,sum)); }
    });
    setHist(h=>[...h,cur]);
    setState({...state,[side]:iqClean(out)}); setSel(new Set()); setSelErr(''); setNote(null); setAuto(null);
  }
  function simplify(){
    const {o,n}=pending;
    const line=`${iqWithOp(state.left,o,n)}  ${state.sign}  ${iqWithOp(state.right,o,n)}`;
    const f=t=>ieqMkTerm(t.type,o==='*'?t.coef*n:t.coef/n);
    const flip=n<0;
    const next={...state,left:iqClean(state.left.map(f)),right:iqClean(state.right.map(f)),sign:flip?flipSign(state.sign):state.sign};
    if(flip) setNote({verb:o==='*'?'כפלנו':'חילקנו',from:state.sign,to:next.sign});
    setHist(h=>[...h,line]);
    setState(next); setPending(null); setOpNum(''); setSel(new Set()); setSelErr('');
  }
  function undo(){
    if(pending){ setPending(null); return; }
  }
  const cur=`${iqTerms(state.left)}  ${state.sign}  ${iqTerms(state.right)}`;
  const hasLike=iqHasLike(state.left)||iqHasLike(state.right);
  const canTap=!solvedInfo && !pending && !confirmed && (state.left.length>1||state.right.length>1);
  const tapSide=terms=>terms.map((t,i)=><button key={t.id} type="button" className={`iq-term${sel.has(t.id)?' sel':''}`} aria-pressed={sel.has(t.id)} onClick={()=>toggleSel(t.id)}>{iqTermLabel(t,i===0)}</button>);
  return <div className="ieq-solver iq">
    <div className="iq-lines" dir="ltr">
      {hist.map((l,i)=><div key={i} className="iq-line old">{l}</div>)}
      {pending
        ? <div className="iq-line cur">{iqWithOp(state.left,pending.o,pending.n)}  {state.sign}  {iqWithOp(state.right,pending.o,pending.n)}</div>
        : canTap
          ? <div className="iq-line cur iq-tap">{tapSide(state.left)}<span className="iq-tap-sign">{state.sign}</span>{tapSide(state.right)}</div>
          : <div className="iq-line cur">{cur}</div>}
    </div>
    {note && <div className="iq-note">{note.verb} במספר שלילי, ולכן סימן אי-השוויון התהפך: במקום <span className="iq-m">{note.from}</span> כותבים <span className="iq-m">{note.to}</span></div>}
    {auto && !pending && !confirmed && sel.size===0 && <div className="iq-like iq-auto">{auto.side==='both'?<>ה-<span className="iq-m">{auto.num}</span> התבטל בשני האגפים, והמחשב פישט לבד.</>:<>ב{auto.side==='left'?'אגף שמאל':'אגף ימין'} ה-<span className="iq-m">{auto.num}</span> התבטל, והמחשב פישט לבד.{auto.more?' נשאר לכם לפשט את האגף השני: לחצו על שני המספרים ואז על ״פשט״.':''}</>}</div>}
    {canTap && hasLike && sel.size===0 && !auto && <div className="iq-like">לחצו על איברים מאותה משפחה באותו צד, ואז על ״פשט״</div>}
    {canTap && sel.size>0 && <div className="iq-like">{sel.size===1?'איבר אחד נבחר. בחרו עוד איבר מאותה משפחה':sel.size+' איברים נבחרו. לחצו ״פשט״ לאיחוד'}</div>}
    {canTap && sel.size>=2 && <div className="iq-act">
      <button className="btn bp" onClick={combineSel}>פשט ({sel.size})</button>
    </div>}
    {canTap && selErr && <div className="ieq-div-err">{selErr}</div>}
    {!solvedInfo && !pending && !hasLike && <div className="iq-op">
      <div className="iq-op-t">איזו פעולה עושים על שני האגפים?</div>
      <div className="iq-op-row" dir="ltr">
        {Object.keys(IQ_OPS).map(k=><button key={k} className={`iq-sym${opSym===k?' on':''}`} onClick={()=>{setOpSym(k);setErr(null);}} aria-label={{'+':'חיבור','-':'חיסור','*':'כפל','/':'חילוק'}[k]}>{IQ_OPS[k]}</button>)}
        <input className="iq-num" value={opNum} onChange={e=>{setOpNum(e.target.value);setErr(null);}} onKeyDown={e=>e.key==='Enter'&&applyOp()} placeholder="מספר" inputMode="numeric"/>
        <button className="btn bp" onClick={applyOp}>החל על שני האגפים</button>
      </div>
    </div>}
    {pending && <div className="iq-act">
      <button className="btn bp" onClick={simplify}>פשט ⟵</button>
      <button className="btn" onClick={undo}>ביטול הפעולה</button>
    </div>}
    {err && <div className="ieq-div-err">{err}</div>}
    {!solvedInfo && <div className="hint">כמו במשוואה: בוחרים פעולה (למשל − 4 או ÷ 3), והיא נכתבת על שני האגפים. בצד שבו הפעולה מבטלת מספר, המחשב מפשט לבד. בצד השני לוחצים על איברים מאותה משפחה (מספרים עם מספרים, x עם x), ורק אז מופיע ״פשט״. כפל או חילוק במספר שלילי הופכים את הסימן.</div>}
    {solvedInfo && !confirmed && <SolvedConfirm sign={solvedInfo.sign} value={solvedInfo.value} onCorrect={()=>{setConfirmed(true); onSolved(solvedInfo.sign,solvedInfo.value);}}/>}
    {confirmed && solvedInfo && <div className="iq-done" dir="ltr">{ieqFinal(solvedInfo.sign,solvedInfo.value)} ✓</div>}
  </div>;
}

/* ---------- number line ---------- */
function xOf(v){ return 20+(v+15)*20; }
function valueFromX(x){
  let v=Math.round((x-20)/20)-15;
  return Math.max(-15,Math.min(15,v));
}
function svgXFromEvent(svgEl,evt){
  const rect=svgEl.getBoundingClientRect();
  const scaleX=640/rect.width;
  return (evt.clientX-rect.left)*scaleX;
}
function Axis(){
  const ticks=[];
  for(let v=-15;v<=15;v++){
    const x=xOf(v);
    const isMajor=v%5===0;
    const isZero=v===0;
    ticks.push(<g key={v}>
      <line x1={x} y1={50} x2={x} y2={50+(isMajor?10:5)} stroke={isZero?'#111':'#94a3b8'} strokeWidth={isZero?2.5:1.5}/>
      {isMajor && <text x={x} y={75} textAnchor="middle" fontSize="11" fill="#334155">{v}</text>}
    </g>);
  }
  return <g><line x1={20} y1={50} x2={620} y2={50} stroke="#334155" strokeWidth={2}/>{ticks}</g>;
}
// Board #106: in a system the two ranges sit on their own rows (seg.y) so they never hide each other;
// seg.guide adds a dashed line down to the axis and the end number beside the circle.
function NlGuide({v,y,r,c}){
  return <line x1={xOf(v)} y1={y+r} x2={xOf(v)} y2={50} stroke={c} strokeWidth={2} strokeDasharray="4 4" opacity={0.85}/>;
}
function NlEndLabel({v,y,r,c,dir}){
  const x=xOf(v), left=(dir!=='left' && v>-13) || (dir==='left' && v>12);
  return <text className="nl-ep" x={left?x-r-6:x+r+6} y={y+5} textAnchor={left?'end':'start'} fontSize="15" fontWeight="800" fill={c}>{iqNum(v)}</text>;
}
function SegmentShape({seg}){
  const c=seg.color||'#db2777';
  const y=seg.y==null?38:seg.y, r=seg.guide?8:6, w=seg.guide?7:6;
  if(seg.type==='band'){
    const xa=xOf(seg.a), xb=xOf(seg.b);
    return <g>
      <rect x={xa-12} y={41} width={xb-xa+24} height={18} rx={9} fill={c} opacity={0.2}/>
      <line x1={xa} y1={50} x2={xb} y2={50} stroke={c} strokeWidth={5}/>
      <circle cx={xa} cy={50} r={8} fill={seg.closedA?c:'#fff'} stroke={c} strokeWidth={3}/>
      <circle cx={xb} cy={50} r={8} fill={seg.closedB?c:'#fff'} stroke={c} strokeWidth={3}/>
    </g>;
  }
  if(seg.type==='point'){
    if(seg.y==null) return <circle cx={xOf(seg.value)} cy={38} r={6} fill={c} stroke={c} strokeWidth={2}/>;
    return <g>
      <circle cx={xOf(seg.value)} cy={y} r={14} fill={c} opacity={0.2}/>
      <circle cx={xOf(seg.value)} cy={y} r={8} fill={c} stroke={c} strokeWidth={3}/>
    </g>;
  }
  if(seg.type==='ray'){
    const x1=xOf(seg.value), x2=seg.dir==='right'?xOf(15):xOf(-15);
    return <g>
      {seg.guide && <NlGuide v={seg.value} y={y} r={r} c={c}/>}
      {!seg.noDir && <line x1={x1} y1={y} x2={x2} y2={y} stroke={c} strokeWidth={w} strokeLinecap="round"/>}
      <circle cx={x1} cy={y} r={r} fill={seg.closed?c:'#fff'} stroke={c} strokeWidth={seg.guide?3:2.5}/>
      {seg.guide && <NlEndLabel v={seg.value} y={y} r={r} c={c} dir={seg.dir}/>}
    </g>;
  }
  if(seg.type==='interval'){
    const xa=xOf(seg.a), xb=xOf(seg.b);
    return <g>
      <line x1={xa} y1={38} x2={xb} y2={38} stroke={c} strokeWidth={6} strokeLinecap="round"/>
      <circle cx={xa} cy={38} r={6} fill={seg.closedA?c:'#fff'} stroke={c} strokeWidth={2.5}/>
      <circle cx={xb} cy={38} r={6} fill={seg.closedB?c:'#fff'} stroke={c} strokeWidth={2.5}/>
    </g>;
  }
  return null;
}
function nlViewBox(top){ return top?`0 ${-top} 640 ${90+top}`:'0 0 640 90'; }
function NumberLineStatic({segments,top}){
  return <div className="nl-wrap"><svg className="nl-svg" viewBox={nlViewBox(top)} style={top?{direction:'ltr'}:undefined}>
    <Axis/>
    {segments.map((s,i)=><SegmentShape key={i} seg={s}/>)}
  </svg></div>;
}

function RayMarker({expected,color,onCorrect,staticSegments,rowY,top}){
  const svgRef=useRef(null);
  const [value,setValue]=useState(null);
  const [closed,setClosed]=useState(false);
  const [dir,setDir]=useState(null);
  const [fb,setFb]=useState(null);

  function handleClick(e){
    const x=svgXFromEvent(svgRef.current,e);
    const v=valueFromX(x);
    setValue(v); setDir(null); setFb(null);
  }
  function handlePointerDown(e){
    e.stopPropagation();
    if(value==null) return;
    const startX=e.clientX;
    function move(ev){
      const dx=ev.clientX-startX;
      if(Math.abs(dx)>6) setDir(dx>0?'right':'left');
    }
    function up(){
      window.removeEventListener('pointermove',move);
      window.removeEventListener('pointerup',up);
    }
    window.addEventListener('pointermove',move);
    window.addEventListener('pointerup',up);
  }
  function check(){
    if(value==null || dir==null){ setFb('err'); return; }
    const ok = value===expected.value && closed===expected.closed && dir===expected.dir;
    if(ok){ setFb('ok'); setTimeout(onCorrect,450); } else setFb('err');
  }
  const preview = value!=null ? {type:'ray',value,closed,dir:dir||'right',color:color||'#db2777',...(rowY!=null?{y:rowY,guide:true}:{})} : null;
  const hy=rowY==null?38:rowY;
  return <div>
    <div className="nl-wrap"><svg ref={svgRef} className="nl-svg" viewBox={nlViewBox(top)} style={top?{direction:'ltr'}:undefined}>
      <Axis/>
      {(staticSegments||[]).map((s,i)=><SegmentShape key={'s'+i} seg={s}/>)}
      {preview && dir && <SegmentShape seg={preview}/>}
      {value!=null && !dir && (rowY!=null
        ? <SegmentShape seg={{...preview,noDir:true}}/>
        : <circle cx={xOf(value)} cy={38} r={6} fill={closed?(color||'#db2777'):'#fff'} stroke={color||'#db2777'} strokeWidth={2.5}/>)}
      <rect x="0" y={top?-top:20} width="640" height={top?62+top:40} fill="transparent" onClick={handleClick} style={{cursor:'pointer'}}/>
      {value!=null && <circle cx={xOf(value)} cy={hy} r={rowY!=null?15:11} fill="transparent" stroke="transparent" onPointerDown={handlePointerDown} style={{cursor:'ew-resize'}}/>}
    </svg></div>
    <div className="nl-controls">
      <span className="hint" style={{margin:0}}>סוג נקודה:</span>
      <button className={`nl-toggle ${!closed?'active':''}`} onClick={()=>setClosed(false)}>○</button>
      <button className={`nl-toggle ${closed?'active':''}`} onClick={()=>setClosed(true)}>●</button>
    </div>
    <div className="hint" style={{textAlign:'center'}}>לחצו על הציר למיקום הנקודה, ואז גררו ממנה ימינה או שמאלה לבחירת כיוון הצביעה.</div>
    <div style={{textAlign:'center'}}><button className="btn bp" onClick={check}>✓ בדוק</button></div>
    {fb==='err' && <Fb ok={false}/>}
    {fb==='ok' && <Fb ok={true}/>}
  </div>;
}

function BoundaryPointsMarker({expectedPoints,color,onCorrect,staticSegments,pointY,top}){
  const svgRef=useRef(null);
  const [points,setPoints]=useState([]);
  const [fb,setFb]=useState(null);
  const n=expectedPoints.length;
  function handleClick(e){
    if(points.length>=n) return;
    const x=svgXFromEvent(svgRef.current,e);
    const v=valueFromX(x);
    setPoints(p=>[...p,{value:v,closed:false}]);
    setFb(null);
  }
  function toggleClosed(idx){
    setPoints(p=>p.map((pt,i)=>i===idx?{...pt,closed:!pt.closed}:pt));
  }
  function clear(){ setPoints([]); setFb(null); }
  function check(){
    if(points.length<n){ setFb('err'); return; }
    const norm=arr=>arr.map(p=>p.value+(p.closed?'c':'o')).sort();
    const ok = JSON.stringify(norm(points))===JSON.stringify(norm(expectedPoints));
    if(ok){ setFb('ok'); setTimeout(onCorrect,450); } else setFb('err');
  }
  return <div>
    <div className="nl-wrap"><svg ref={svgRef} className="nl-svg" viewBox={nlViewBox(top)} style={top?{direction:'ltr'}:undefined}>
      <Axis/>
      {(staticSegments||[]).map((s,i)=><SegmentShape key={'s'+i} seg={s}/>)}
      {points.map((p,i)=><circle key={i} cx={xOf(p.value)} cy={pointY==null?38:pointY} r={pointY==null?7:8} fill={p.closed?(color||'#16a34a'):'#fff'} stroke={color||'#16a34a'} strokeWidth={pointY==null?2.5:3}/>)}
      <rect x="0" y={top?-top:20} width="640" height={top?62+top:40} fill="transparent" onClick={handleClick} style={{cursor:points.length<n?'pointer':'default'}}/>
    </svg></div>
    {points.length>0 && <div className="nl-controls">
      {points.map((p,i)=><span key={i} style={{display:'flex',gap:4,alignItems:'center'}}>
        <span className="hint" style={{margin:0}}>נקודה {i+1} ({p.value}):</span>
        <button className={`nl-toggle ${!p.closed?'active':''}`} onClick={()=>toggleClosed(i)}>○</button>
        <button className={`nl-toggle ${p.closed?'active':''}`} onClick={()=>toggleClosed(i)}>●</button>
      </span>)}
    </div>}
    <div className="hint" style={{textAlign:'center'}}>לחצו על הציר למיקום {n===1?'הנקודה':'שתי הנקודות'}, ובחרו פתוחה/סגורה לכל נקודה.</div>
    <div style={{textAlign:'center',display:'flex',gap:8,justifyContent:'center'}}>
      <button className="btn" onClick={clear}>נקה</button>
      <button className="btn bp" onClick={check}>✓ בדוק</button>
    </div>
    {fb==='err' && <Fb ok={false}/>}
    {fb==='ok' && <Fb ok={true}/>}
  </div>;
}

function NotationInputRay({expectedSign,expectedValue,onCorrect}){
  const [sign,setSign]=useState(null);
  const [xFirst,setXFirst]=useState(true);
  const [txt,setTxt]=useState('');
  const [fb,setFb]=useState(null);
  function check(){
    const n=parseInt(String(txt).replace('−','-'),10);
    // "5 < x" is the same inequality as "x > 5"
    const meant=sign && (xFirst?sign:flipSign(sign));
    if(sign && !isNaN(n) && meant===expectedSign && n===expectedValue){ setFb('ok'); setTimeout(onCorrect,450); }
    else setFb('err');
  }
  const xEl=<span style={{fontSize:'1.2rem',fontWeight:700,color:'#831843'}}>x</span>;
  const numEl=<input value={txt} onChange={e=>{setTxt(e.target.value);setFb(null);}} style={{width:70}}/>;
  return <div>
    <div className="iq-final-t">בחרו את הסימן המתאים: <span className="iq-m">&lt;</span>, <span className="iq-m">≤</span>, <span className="iq-m">&gt;</span> או <span className="iq-m">≥</span>. כדי לכתוב את x בצד השני, לחצו ״החלפת צדדים״.</div>
    <div className="choice-row" style={{direction:'ltr'}}>
      {xFirst?xEl:numEl}
      {['<','≤','>','≥'].map(s=><button key={s} className={`choice-btn ${sign===s?'active':''}`} onClick={()=>{setSign(s);setFb(null);}}>{s}</button>)}
      {xFirst?numEl:xEl}
    </div>
    <div style={{textAlign:'center'}}><button type="button" className="btn iq-swap" onClick={()=>{setXFirst(v=>!v);setFb(null);}}>⇄ החלפת צדדים</button></div>
    <div style={{textAlign:'center'}}><button className="btn bp" onClick={check}>✓ בדוק</button></div>
    {fb==='err' && <Fb ok={false}/>}
    {fb==='ok' && <Fb ok={true}/>}
  </div>;
}

/* ---------- explanations shown before the practice ---------- */
function IqMiniLine({value,closed,dir,color}){
  const c=color||'#7c3aed';
  const xv=v=>150+(v-value)*38;
  const end=dir==='right'?288:12;
  const tip=dir==='right'?`${end},30 ${end-11},23 ${end-11},37`:`${end},30 ${end+11},23 ${end+11},37`;
  const ticks=[];
  for(let v=value-3;v<=value+3;v++){
    ticks.push(<g key={v}>
      <line x1={xv(v)} y1={44} x2={xv(v)} y2={52} stroke="#64748b" strokeWidth={1.5}/>
      <text x={xv(v)} y={70} textAnchor="middle" fontSize="14" fontWeight={v===value?800:500} fill={v===value?c:'#334155'}>{iqNum(v)}</text>
    </g>);
  }
  return <svg className="iq-mini" viewBox="0 0 300 78" role="img" aria-label={closed?'עיגול מלא על ציר המספרים':'עיגול ריק על ציר המספרים'}>
    <line x1={8} y1={48} x2={292} y2={48} stroke="#334155" strokeWidth={2}/>
    {ticks}
    <line x1={xv(value)} y1={30} x2={dir==='right'?end-8:end+8} y2={30} stroke={c} strokeWidth={6} strokeLinecap="round"/>
    <polygon points={tip} fill={c}/>
    <circle cx={xv(value)} cy={30} r={9} fill={closed?c:'#fff'} stroke={c} strokeWidth={3}/>
  </svg>;
}
function IqExplainCircles(){
  return <details className="iq-explain" open>
    <summary>הסבר: עיגול מלא ועיגול ריק</summary>
    <div className="iq-ex-body">
      <p>העיגול על הציר מראה אם המספר שבקצה שייך לפתרון. הקו הצבוע מראה את כל שאר המספרים שמתאימים.</p>
      <div className="iq-ex-grid">
        <div className="iq-ex-card">
          <div className="iq-ex-h"><span className="iq-dot full"></span>עיגול מלא: המספר בפנים</div>
          <div className="iq-ex-t">מתאים לסימנים <span className="iq-m">≥</span> ו-<span className="iq-m">≤</span> (גדול או שווה, קטן או שווה).</div>
          <div className="iq-ex-f">2 ≤ x</div>
          <IqMiniLine value={2} closed={true} dir="right"/>
          <div className="iq-ex-t">גם 2 עצמו וגם כל המספרים שגדולים ממנו.</div>
        </div>
        <div className="iq-ex-card">
          <div className="iq-ex-h"><span className="iq-dot"></span>עיגול ריק: המספר בחוץ</div>
          <div className="iq-ex-t">מתאים לסימנים <span className="iq-m">&gt;</span> ו-<span className="iq-m">&lt;</span> (גדול ממש, קטן ממש).</div>
          <div className="iq-ex-f">x &lt; 5</div>
          <IqMiniLine value={5} closed={false} dir="left"/>
          <div className="iq-ex-t">רק המספרים שקטנים מ-5. המספר 5 עצמו לא שייך לפתרון.</div>
        </div>
      </div>
    </div>
  </details>;
}
function IqExplainSolve(){
  return <details className="iq-explain" open>
    <summary>הסבר ודוגמה: איך פותרים אי-שוויון?</summary>
    <div className="iq-ex-body">
      <p>פותרים אי-שוויון כמו משוואה: עושים אותה פעולה על שני האגפים, עד ש-x נשאר לבד.</p>
      <div className="iq-ex-card">
        <div className="iq-ex-h">דוגמה פתורה</div>
        <div className="iq-ex-steps">
          <div className="iq-ex-f">2x + 3 &gt; 11</div>
          <div className="iq-ex-w">מחסרים 3 משני האגפים</div>
          <div className="iq-ex-f">2x + 3 − 3 &gt; 11 − 3</div>
          <div className="iq-ex-w">מפשטים</div>
          <div className="iq-ex-f">2x &gt; 8</div>
          <div className="iq-ex-w">מחלקים ב-2. זה מספר חיובי, ולכן הסימן נשאר</div>
          <div className="iq-ex-f">2x ÷ 2 &gt; 8 ÷ 2</div>
          <div className="iq-ex-f">x &gt; 4</div>
          <div className="iq-ex-w">בפתרון הסופי כותבים תמיד <span className="iq-m">&lt;</span>: מחליפים צדדים</div>
          <div className="iq-ex-f res">4 &lt; x</div>
        </div>
      </div>
      <div className="iq-rule">
        <div className="iq-rule-h">הכלל החשוב</div>
        <div className="iq-rule-t">כשכופלים או מחלקים את שני האגפים ב<b>מספר שלילי</b>, סימן אי-השוויון <b>מתהפך</b>.</div>
        <div className="iq-rule-flip">
          <span><b>&gt;</b> הופך ל-<b>&lt;</b></span>
          <span><b>&lt;</b> הופך ל-<b>&gt;</b></span>
          <span><b>≥</b> הופך ל-<b>≤</b></span>
          <span><b>≤</b> הופך ל-<b>≥</b></span>
        </div>
        <div className="iq-rule-t">למה? <span className="iq-m">2 &lt; 5</span>, אבל אחרי כפל ב-<span className="iq-m">(−1)</span> מקבלים <span className="iq-m">−2 &gt; −5</span>.</div>
      </div>
      <div className="iq-ex-card">
        <div className="iq-ex-h">דוגמה פתורה עם מספר שלילי</div>
        <div className="iq-ex-steps">
          <div className="iq-ex-f">−3x + 2 ≤ 14</div>
          <div className="iq-ex-w">מחסרים 2 משני האגפים ומפשטים</div>
          <div className="iq-ex-f">−3x ≤ 12</div>
          <div className="iq-ex-w flip">מחלקים ב-<span className="iq-m">(−3)</span>. זה מספר שלילי, ולכן הסימן מתהפך!</div>
          <div className="iq-ex-f">−3x ÷ (−3) <b className="iq-flip">≥</b> 12 ÷ (−3)</div>
          <div className="iq-ex-f">x <b className="iq-flip">≥</b> −4</div>
          <div className="iq-ex-w">בפתרון הסופי כותבים תמיד <span className="iq-m">≤</span>: מחליפים צדדים</div>
          <div className="iq-ex-f res">−4 ≤ x</div>
        </div>
      </div>
    </div>
  </details>;
}

/* ================= Chapter 1 ================= */
function genCh1(){
  const v=randInt(-10,10);
  const sign=pick(SIGNS);
  return makeIneqForSolution(v,sign);
}
function Ch1(){
  const [data,setData]=useState(genCh1);
  const [phase,setPhase]=useState('solve');
  function reset(){ setData(genCh1()); setPhase('solve'); }
  return <div className="content">
    <div className="card">
      <div className="card-t">אי-שוויון פשוט</div>
      <IqExplainSolve/>
      <div className="formula-box" style={{direction:'ltr'}}>{ineqText(data.a,data.b,data.c,data.sign)}</div>
      {phase==='solve' && <div className="step-card">
        <div className="hint">שלב 1: פתרו את האי-שוויון, כמו משוואה</div>
        <IeqSolver key={data.a+'-'+data.b+'-'+data.c} a={data.a} b={data.b} c={data.c} sign={data.sign}
          onSolved={()=>setPhase('line')}/>
      </div>}
      {phase==='line' && <div className="step-card">
        <div className="iq-sols" dir="ltr"><span className="c0">{ieqFinal(data.sign,data.v)}</span></div>
        <div className="hint">שלב 2: סמנו את הפתרון על ציר המספרים</div>
        <RayMarker expected={{value:data.v,closed:closedOfSign(data.sign),dir:dirOfSign(data.sign)}}
          color="#db2777" onCorrect={()=>setPhase('done')}/>
      </div>}
      {phase==='done' && <div className="banner">✅ כל הכבוד! פתרתם נכון.
        <button className="btn bg" onClick={reset}>אי-שוויון חדש ↺</button>
      </div>}
    </div>
  </div>;
}

/* ================= Chapter 2 ================= */
function genCh2A(){
  const dir=pick(['left','right']);
  const closed=Math.random()<0.5;
  const value=randInt(-10,10);
  return {value,closed,dir,sign:signFromDirClosed(dir,closed)};
}
function Ch2A(){
  const [data,setData]=useState(genCh2A);
  const [done,setDone]=useState(false);
  function reset(){ setData(genCh2A()); setDone(false); }
  return <div className="step-card">
    <div className="hint">כתבו את אי-השוויון המתאים לתחום המסומן על הציר</div>
    <NumberLineStatic segments={[{type:'ray',value:data.value,closed:data.closed,dir:data.dir,color:'#7c3aed'}]}/>
    {!done && <NotationInputRay expectedSign={data.sign} expectedValue={data.value} onCorrect={()=>setDone(true)}/>}
    {done && <div className="banner">✅ כל הכבוד!
      <button className="btn bg" onClick={reset}>תרגיל חדש ↺</button>
    </div>}
  </div>;
}
function genCh2B(){
  const sign=pick(SIGNS);
  const value=randInt(-10,10);
  // the given inequality comes both ways (x > 3 / 3 < x); only final answers are always < / ≤
  const xFirst=Math.random()<0.5;
  return {sign,value,xFirst,closed:closedOfSign(sign),dir:dirOfSign(sign)};
}
function Ch2B(){
  const [data,setData]=useState(genCh2B);
  const [done,setDone]=useState(false);
  function reset(){ setData(genCh2B()); setDone(false); }
  return <div className="step-card">
    <div className="hint">סמנו על הציר את התחום המתאים לאי-השוויון</div>
    <div className="formula-box" style={{direction:'ltr'}}>{data.xFirst?`x ${data.sign} ${iqNum(data.value)}`:`${iqNum(data.value)} ${flipSign(data.sign)} x`}</div>
    {!done && <RayMarker expected={{value:data.value,closed:data.closed,dir:data.dir}} color="#7c3aed" onCorrect={()=>setDone(true)}/>}
    {done && <div className="banner">✅ כל הכבוד!
      <button className="btn bg" onClick={reset}>תרגיל חדש ↺</button>
    </div>}
  </div>;
}
function genCh2C(){
  const lo=randInt(-9,5);
  const span=randInt(2,6);
  const hi=Math.min(10,lo+span);
  const closedLo=Math.random()<0.5, closedHi=Math.random()<0.5;
  return {lo,hi,closedLo,closedHi};
}
function Ch2C(){
  const [data,setData]=useState(genCh2C);
  const [txt,setTxt]=useState('');
  const [fb,setFb]=useState(null);
  const [done,setDone]=useState(false);
  function reset(){ setData(genCh2C()); setTxt(''); setFb(null); setDone(false); }
  function check(){
    const expected=integersInRange(data.lo,data.closedLo,data.hi,data.closedHi);
    const got=parseIntList(txt);
    if(sameSet(got,expected)){ setFb('ok'); setDone(true); } else setFb('err');
  }
  return <div className="step-card">
    <div className="hint">כתבו את כל הערכים השלמים המקיימים את התחום המסומן</div>
    <NumberLineStatic segments={[{type:'interval',a:data.lo,b:data.hi,closedA:data.closedLo,closedB:data.closedHi,color:'#7c3aed'}]}/>
    {!done && <div className="ans-row">
      <input value={txt} onChange={e=>{setTxt(e.target.value);setFb(null);}} placeholder={'לדוגמה: \u20661, 2, 3\u2069'} style={{minWidth:160}}/>
      <button className="btn bp" onClick={check}>✓ בדוק</button>
    </div>}
    {fb==='err' && <Fb ok={false}/>}
    {done && <div className="banner">✅ כל הכבוד!
      <button className="btn bg" onClick={reset}>תרגיל חדש ↺</button>
    </div>}
  </div>;
}
function Ch2(){
  const [sub,setSub]=useState('a');
  return <div className="content">
    <div className="card">
      <div className="card-t">הצגה על ציר המספרים וקריאתה</div>
      <IqExplainCircles/>
      <div className="sub-tabs">
        <button className={`sub-tab ${sub==='a'?'active':''}`} onClick={()=>setSub('a')}>מציר לכתיב</button>
        <button className={`sub-tab ${sub==='b'?'active':''}`} onClick={()=>setSub('b')}>מכתיב לציר</button>
        <button className={`sub-tab ${sub==='c'?'active':''}`} onClick={()=>setSub('c')}>קריאת תחום</button>
        <MoreBtn cls="sub-tab" list={IQ_MORE[2]} on={sub==='more'} pick={()=>setSub('more')}/>
      </div>
      {sub==='a' && <Ch2A key="a"/>}
      {sub==='b' && <Ch2B key="b"/>}
      {sub==='c' && <Ch2C key="c"/>}
      {sub==='more' && <MorePanel key="more" list={IQ_MORE[2]}/>}
    </div>
  </div>;
}

/* ================= Chapter 3 ================= */
function checkIntersectionNotation(text,result){
  let t=(text||'').replace(/\s+/g,'').replace(/<=/g,'≤').replace(/>=/g,'≥').replace(/−/g,'-');
  if(result.type==='empty') return /אין/.test(text) && /פתרון/.test(text);
  if(result.type==='point'){
    const m=t.match(/^x=(-?\d+)$/);
    return !!m && parseInt(m[1],10)===result.value;
  }
  // the range is written only with < or ≤ ("-2 < x ≤ 5"); a > or ≥ gets a hint
  if(/[>≥]/.test(t)) return 'gt';
  const m=t.match(/^(-?\d+)(≤|<)x(≤|<)(-?\d+)$/);
  if(!m) return false;
  const lo=parseInt(m[1],10), signA=m[2], signB=m[3], hi=parseInt(m[4],10);
  return lo===result.lo && hi===result.hi && signA===(result.closedLo?'≤':'<') && signB===(result.closedHi?'≤':'<');
}
/* The common range is built by tapping signs (fixes board #98): typing ≤ in a right-to-left box
   was hard on a phone and showed the math mirrored. Both directions are accepted (board #97):
   "−2 < x ≤ 5" and "5 ≥ x > −2". */
function rangeFromPick(A,s1,s2,B){
  if(isLtSign(s1)!==isLtSign(s2)) return 'dir';
  if(isLtSign(s1)) return {lo:A,closedLo:s1==='≤',hi:B,closedHi:s2==='≤'};
  return {lo:B,closedLo:s2==='≥',hi:A,closedHi:s1==='≥'};
}
function checkRangePick(mode,pick,result){
  if(mode==='none') return result.type==='empty' ? 'ok' : 'err';
  if(mode==='point'){
    const v=parseInt(String(pick.p).replace(/[−–]/g,'-'),10);
    if(isNaN(v)) return 'missing';
    return result.type==='point' && v===result.value ? 'ok' : 'err';
  }
  const A=parseInt(String(pick.a).replace(/[−–]/g,'-'),10), B=parseInt(String(pick.b).replace(/[−–]/g,'-'),10);
  if(isNaN(A)||isNaN(B)||!pick.s1||!pick.s2) return 'missing';
  const r=rangeFromPick(A,pick.s1,pick.s2,B);
  if(r==='dir') return 'dir';
  if(result.type==='point') return r.lo===result.value && r.hi===result.value && r.closedLo && r.closedHi ? 'ok' : 'err';
  if(result.type!=='interval') return 'err';
  return r.lo===result.lo && r.hi===result.hi && r.closedLo===result.closedLo && r.closedHi===result.closedHi ? 'ok' : 'err';
}
function RangeBuilder({result,onCorrect}){
  const [mode,setMode]=useState('range');
  const [pk,setPk]=useState({a:'',s1:null,s2:null,b:'',p:''});
  const [fb,setFb]=useState(null);
  const set=(k,v)=>{ setPk(o=>({...o,[k]:v})); setFb(null); };
  function check(){
    const r=checkRangePick(mode,pk,result);
    setFb(r);
    if(r==='ok') setTimeout(onCorrect,500);
  }
  const signs=k=><div className="iq-rb-signs" role="group" aria-label="בחירת סימן">
    {['<','≤','>','≥'].map(s=><button key={s} type="button" className={`iq-rb-s ${pk[k]===s?'active':''}`} onClick={()=>set(k,s)}>{s}</button>)}
  </div>;
  const box=k=><input className="iq-rb-n" value={pk[k]} inputMode="text" dir="ltr" aria-label="מספר" onChange={e=>set(k,e.target.value)}/>;
  return <div className="iq-rb">
    <div className="iq-rb-modes">
      {[['range','תחום'],['point','ערך אחד'],['none','אין פתרון']].map(([m,t])=><button key={m} type="button" className={`choice-btn ${mode===m?'active':''}`} onClick={()=>{setMode(m);setFb(null);}}>{t}</button>)}
    </div>
    {mode==='range' && <>
      <div className="iq-final-t">כתבו את המספרים ובחרו את הסימנים בלחיצה.</div>
      <div className="iq-rb-row" dir="ltr">{box('a')}{signs('s1')}<span className="iq-rb-x">x</span>{signs('s2')}{box('b')}</div>
    </>}
    {mode==='point' && <div className="iq-rb-row" dir="ltr"><span className="iq-rb-x">x</span><span className="iq-rb-eq">=</span>{box('p')}</div>}
    {mode==='none' && <div className="iq-final-t">אין אף מספר שמקיים את שני האי-שוויונות.</div>}
    <div style={{textAlign:'center'}}><button className="btn bp" onClick={check}>✓ בדוק</button></div>
    {fb==='err' && <Fb ok={false}/>}
    {fb==='missing' && <div className="fb err">השלימו את שני המספרים ואת שני הסימנים.</div>}
    {fb==='dir' && <div className="fb err">שני הסימנים צריכים להצביע לאותו כיוון. לדוגמה: <span className="iq-m">−2 &lt; x ≤ 5</span> או <span className="iq-m">5 ≥ x &gt; −2</span></div>}
    {fb==='ok' && <Fb ok={true}/>}
  </div>;
}
function genCh3(){
  const scenario=pick(['interval','interval','interval','empty','point']);
  let sign1,v1,sign2,v2,result;
  if(scenario==='interval'){
    const lo=randInt(-8,5);
    const span=randInt(2,8);
    const hi=Math.min(10,lo+span);
    const closedLo=Math.random()<0.5, closedHi=Math.random()<0.5;
    sign1=closedLo?'≥':'>'; v1=lo;
    sign2=closedHi?'≤':'<'; v2=hi;
    result={type:'interval',lo,hi,closedLo,closedHi};
  } else if(scenario==='point'){
    const v=randInt(-8,8);
    sign1='≥'; v1=v;
    sign2='≤'; v2=v;
    result={type:'point',value:v};
  } else {
    const lo=randInt(-8,2);
    const hi=lo+randInt(1,5);
    sign1='≥'; v1=hi;
    sign2='≤'; v2=lo;
    result={type:'empty'};
  }
  return {scenario,ineq1:makeIneqForSolution(v1,sign1),ineq2:makeIneqForSolution(v2,sign2),result};
}
function Ch3(){
  const [data,setData]=useState(genCh3);
  const [phase,setPhase]=useState(0);
  const [boundaryOk,setBoundaryOk]=useState(false);
  const [done1,setDone1]=useState(false);
  const [done2,setDone2]=useState(false);
  useEffect(()=>{ if(phase===0&&done1&&done2) setPhase(2); },[done1,done2,phase]);

  function reset(){
    setDone1(false); setDone2(false);
    setData(genCh3()); setPhase(0); setBoundaryOk(false);
  }
  const r1={value:data.ineq1.v,closed:closedOfSign(data.ineq1.sign),dir:dirOfSign(data.ineq1.sign)};
  const r2={value:data.ineq2.v,closed:closedOfSign(data.ineq2.sign),dir:dirOfSign(data.ineq2.sign)};
  // board #106: each range on its own row above the axis, the common range as a band on the axis
  const NL_TOP=28, ROW1=20, ROW2=-12;
  const seg1={type:'ray',value:r1.value,closed:r1.closed,dir:r1.dir,color:'#2563eb',y:ROW1,guide:true};
  const seg2={type:'ray',value:r2.value,closed:r2.closed,dir:r2.dir,color:'#ea580c',y:ROW2,guide:true};

  return <div className="content">
    <div className="card">
      <div className="card-t">מערכת אי-שוויונות</div>
      <div className="formula-box" style={{direction:'ltr',fontSize:'1.15rem'}}>
        {ineqText(data.ineq1.a,data.ineq1.b,data.ineq1.c,data.ineq1.sign)}<br/>
        {ineqText(data.ineq2.a,data.ineq2.b,data.ineq2.c,data.ineq2.sign)}
      </div>

      {phase<=1 && <div className="step-card">
        <div className="hint">שלב 1: פתרו את שני האי-שוויונות (בכל סדר)</div>
        <div className="iq-pair">
          <div className="iq-col c1"><div className="iq-col-t">אי-שוויון 1</div>
            <IeqSolver key={'s1-'+data.ineq1.a+data.ineq1.b+data.ineq1.c} a={data.ineq1.a} b={data.ineq1.b} c={data.ineq1.c} sign={data.ineq1.sign} onSolved={()=>setDone1(true)}/></div>
          <div className="iq-col c2"><div className="iq-col-t">אי-שוויון 2</div>
            <IeqSolver key={'s2-'+data.ineq2.a+data.ineq2.b+data.ineq2.c} a={data.ineq2.a} b={data.ineq2.b} c={data.ineq2.c} sign={data.ineq2.sign} onSolved={()=>setDone2(true)}/></div>
        </div>
      </div>}

      {phase>=2 && phase<6 && <div className="iq-sols">
        <span className="c1">{ieqFinal(data.ineq1.sign,data.ineq1.v)}</span>
        <span className="iq-and">וגם</span>
        <span className="c2">{ieqFinal(data.ineq2.sign,data.ineq2.v)}</span>
      </div>}

      {phase===2 && <div className="step-card">
        <div className="hint">שלב 2: סמנו את תחום הפתרון של האי-שוויון הראשון על הציר</div>
        <RayMarker expected={r1} color="#2563eb" rowY={ROW1} top={NL_TOP} onCorrect={()=>setPhase(3)}/>
      </div>}

      {phase===3 && <div className="step-card">
        <div className="hint">שלב 2: סמנו את תחום הפתרון של האי-שוויון השני על הציר</div>
        <RayMarker expected={r2} color="#ea580c" rowY={ROW2} top={NL_TOP} staticSegments={[seg1]} onCorrect={()=>setPhase(4)}/>
      </div>}

      {phase===4 && <div className="step-card">
        <div className="hint">שלב 3: מצאו את התחום המשותף לשני האי-שוויונות</div>
        {data.result.type!=='empty' && !boundaryOk && <BoundaryPointsMarker
          expectedPoints={data.result.type==='point'
            ? [{value:data.result.value,closed:true}]
            : [{value:data.result.lo,closed:data.result.closedLo},{value:data.result.hi,closed:data.result.closedHi}]}
          color="#16a34a" pointY={50} top={NL_TOP} staticSegments={[seg1,seg2]} onCorrect={()=>setBoundaryOk(true)}/>}
        {(data.result.type==='empty' || boundaryOk) && <div>
          <NumberLineStatic top={NL_TOP} segments={[seg1,seg2,...(data.result.type==='point'?[{type:'point',value:data.result.value,color:'#16a34a',y:50}]:data.result.type==='interval'?[{type:'band',a:data.result.lo,b:data.result.hi,closedA:data.result.closedLo,closedB:data.result.closedHi,color:'#16a34a'}]:[])]}/>
          <div className="hint">{data.result.type==='empty'?'האם יש תחום משותף לשני האי-שוויונות? כתבו את הפתרון של המערכת.':'בירוק: התחום המשותף. כתבו אותו.'}</div>
          <RangeBuilder result={data.result} onCorrect={()=>setPhase(6)}/>
        </div>}
      </div>}

      {phase===6 && <div className="banner">✅ כל הכבוד! פתרתם את המערכת בהצלחה.
        <button className="btn bg" onClick={reset}>מערכת חדשה ↺</button>
      </div>}
    </div>
  </div>;
}

/* ================= App ================= */
function App(){
  const [chapter,setChapter]=useState(1);
  return <div>
    <div className="hdr">
      <h1>תרגול אי-שוויונות</h1>
      <div className="ch-nav">
        <button className={`ch-btn ${chapter===1?'active':''}`} onClick={()=>setChapter(1)}>1. אי-שוויון פשוט</button>
        <button className={`ch-btn ${chapter===2?'active':''}`} onClick={()=>setChapter(2)}>2. ציר מספרים</button>
        <button className={`ch-btn ${chapter===3?'active':''}`} onClick={()=>setChapter(3)}>3. מערכת אי-שוויונות</button>
        <button className={`ch-btn ${chapter===4?'active':''}`} onClick={()=>setChapter(4)}>4. אי-שוויון ריבועי</button>
      </div>
    </div>
    {chapter===1 && <GeoHost Base={Ch1} list={IQ_MORE[1]}/>}
    {chapter===2 && <Ch2/>}
    {chapter===3 && <GeoHost Base={Ch3} list={IQ_MORE[3]}/>}
    {chapter===4 && <NewChapter ch={quadInequality} extra={CH4_EXTRA}/>}
  </div>;
}


// ===== END ORIGINAL =====
export { IqMiniLine };   // his small ray drawing, reused by WhatsWrong.jsx, NearEnd.jsx (qtypes ineq-2-1-c, ineq-2-3-e)
export default App;
