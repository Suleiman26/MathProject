'use client';
/* eslint-disable */
// Topic code by Sulaiman, copied unchanged from public/classic/equations-advanced.html
// (tools/verify-logic.py proves it). Added: these lines + the export at the end.
// Removed: the old ReactDOM.createRoot(...).render(<App/>) line.
import React from 'react';
import ReactDOM from 'react-dom';
// Chapters 1–3 (fixes board #84, Sulaiman 2026-11-21) come from the "חדש" module: src/topics/new/ (Mount.jsx, chapters/).
import NewChapter from '../new/Mount';
import shortMult from '../new/chapters/algebra/short-mult.js';
import factoring from '../new/chapters/algebra/factoring.js';
import algFractions from '../new/chapters/algebra/alg-fractions.js';
// EqBox (2026-12-07, design/eq-tools/eqbox-spec.md): the site's one "same operation on both sides" tool.
// It replaced this topic's drag-across tools and the typed "solve / arrange" steps (ch. 4–7).
import EqBox from '../../components/eqbox/EqBox';
// Board #164: ch. 4 example = the whole equation in brackets × the common denominator, curved arrows to every term.
import LcdArrows from '../../components/LcdArrows';
import DistributeArrows from '../../components/DistributeArrows';
// Board #177: ch. 2's mixed practice = factoring only (common factor, trinomial, formula).
import MixFactor from './MixFactor';
// qtypes (2026-12-19): the "תרגול נוסף" tab of ch. 1, 2, 3 and 6 (an `extra` entry after END ORIGINAL; ch. 3 by a 1-line display patch; ch. 6 through SOLVE_TABS after END ORIGINAL).
import { Ch1More, Ch2More, Ch3More, Ch6More, MORE4, MORE5 } from './more';
// ch. 4 and 5 have no tab row: the shared row "תרגול · תרגול נוסף" above them (2 one-line display patches in App); his chapter names in the stats stay as they were.
import { GeoHost } from '../../components/geo/GeoHost';
import { parseEquation as eqbParse } from '../../components/eqbox/eq-core';
// ===== BEGIN ORIGINAL =====

const { useState, useEffect, useRef } = React;

// ─── Fraction component ───────────────────────
function Frac({ num, den, big }) {
  const sz = big ? { fontSize: '1.15em' } : {};
  return (
    <span className="frac" style={sz}>
      <span className="num">{num}</span>
      <span className="den">{den}</span>
    </span>
  );
}

// ─── Math helpers ─────────────────────────────
function gcd(a, b) { a=Math.abs(a); b=Math.abs(b); while(b){[a,b]=[b,a%b];} return a; }
function rand(min, max) { return Math.floor(Math.random()*(max-min+1))+min; }
function randNonZero(min, max) { let v; do{v=rand(min,max);}while(v===0); return v; }
function pick(arr) { return arr[Math.floor(Math.random()*arr.length)]; }

// ─── Expr helpers ─────────────────────────────
function coeffStr(c, varStr, first) {
  // returns string for c*varStr term
  if (c === 0) return '';
  if (varStr === '') {
    if (first) return String(c);
    return c > 0 ? `+ ${c}` : `− ${Math.abs(c)}`;
  }
  const cStr = Math.abs(c)===1 ? '' : String(Math.abs(c));
  if (first) return (c < 0 ? '−' : '') + cStr + varStr;
  return (c > 0 ? '+ ' : '− ') + cStr + varStr;
}
function expandedStr(x2, x1, x0) {
  const parts = [];
  if (x2!==0) parts.push(coeffStr(x2,'x²',true));
  if (x1!==0) parts.push(coeffStr(x1,'x',parts.length===0));
  if (x0!==0) parts.push(coeffStr(x0,'',parts.length===0));
  return parts.join(' ') || '0';
}

// ─── Section 1 generator ─────────────────────────────────
function makeLinearEq(level) {
  if (level === 1) {
    // x/a + b = c  →  ×a  →  x + ba = ca
    let a, b, c, x;
    do { a=pick([2,3,4,5,6]); b=rand(-5,5); c=rand(-8,8); x=a*(c-b); }
    while (x===0||Math.abs(x)>30);
    const lhsTerms=[{coeff:1,power:1}];
    if(b*a!==0) lhsTerms.push({coeff:b*a,power:0});
    const rhsTerms=c*a!==0?[{coeff:c*a,power:0}]:[{coeff:0,power:0}];
    return { level:1, display:{type:'xOverA_plus_b_eq_c',a,b,c},
      solution:x, lcmVal:a, lhsTerms, rhsTerms, lhsC:b*a, rhsC:c*a };
  }
  if (level === 2) {
    // (ax+b)/d = c  →  ×d  →  ax+b = cd
    let a,b,d,c,x; let tries=0;
    while(true) {
      tries++; if(tries>300){a=1;b=1;d=2;c=3;x=c*2-1;break;}
      a=pick([1,1,2,2,3]); d=pick([2,3,4,5,6]); c=rand(-6,6); b=rand(-8,8);
      if(a===0)a=1;
      const num=c*d-b; if(num%a!==0) continue;
      x=num/a; if(x===0||Math.abs(x)>20) continue;
      break;
    }
    const lhsTerms=[{coeff:a,power:1}];
    if(b!==0) lhsTerms.push({coeff:b,power:0});
    const rhsTerms=c*d!==0?[{coeff:c*d,power:0}]:[{coeff:0,power:0}];
    return { level:2, display:{type:'axPlusB_overD_eq_c',a,b,d,c},
      solution:x, lcmVal:d, lhsTerms, rhsTerms, lhsX:a, lhsC:b, rhsC:c*d };
  }
  // level 3, second kind: (x+r)/(x+p) = s/(x+p) + b  →  ×(x+p)  →  x+r = bx+(s+bp)
  // Half of these give x = −p, which is outside the domain, so the equation has no solution.
  if (Math.random() < 0.6) {
    const reject = Math.random() < 0.5;
    for (let t=0; t<500; t++) {
      const p=randNonZero(-5,5), r=rand(-5,5), b=pick([-3,-2,-1,2,3]);
      if (r===p) continue;
      let x, s;
      if (reject) { x=-p; s=r-p; }
      else { x=randNonZero(-8,8); if (x===-p) continue; s=x+r-b*(x+p); }
      if (s===0||Math.abs(s)>20) continue;
      const lhsX=1, lhsC=r, rhsX=b, rhsC=s+b*p;
      const lhsTerms=[{coeff:lhsX,power:1}]; if(lhsC!==0) lhsTerms.push({coeff:lhsC,power:0});
      const rhsTerms=[{coeff:rhsX,power:1}]; if(rhsC!==0) rhsTerms.push({coeff:rhsC,power:0});
      return { level:3, display:{type:'xPlusR_over_xPlusP_eq_s_over_xPlusP_plus_b',r,s,b,p},
        solution:x, rejected:reject, lcmVal:null, lhsTerms, rhsTerms, lhsX, lhsC, rhsX, rhsC };
    }
  }
  // level 3: a/(x+p) + b = c  →  ×(x+p)  →  bx+(a+bp) = cx+cp
  let a,b,c,p,x; let tries=0;
  while(true) {
    tries++; if(tries>400){return makeLinearEq(2);}
    a=randNonZero(-6,6); b=rand(-4,4); c=rand(-6,6);
    if(c===b) continue;
    const diff=c-b; if(a%diff!==0) continue;
    p=rand(-5,5); x=a/diff-p;
    if(!Number.isInteger(x)||x===0||x+p===0) continue;
    if(Math.abs(x)>15) continue;
    break;
  }
  const lhsX=b, lhsC=a+b*p, rhsX=c, rhsC=c*p;
  const lhsTerms=[], rhsTerms=[];
  if(lhsX!==0) lhsTerms.push({coeff:lhsX,power:1});
  if(lhsC!==0) lhsTerms.push({coeff:lhsC,power:0});
  if(rhsX!==0) rhsTerms.push({coeff:rhsX,power:1});
  if(rhsC!==0) rhsTerms.push({coeff:rhsC,power:0});
  return { level:3, display:{type:'a_over_xPlusP_plus_b_eq_c',a,b,c,p},
    solution:x, lcmVal:null,
    lhsTerms:lhsTerms.length?lhsTerms:[{coeff:0,power:0}],
    rhsTerms:rhsTerms.length?rhsTerms:[{coeff:0,power:0}],
    lhsX, lhsC, rhsX, rhsC };
}

// ─── Section 1 interactive-solver helpers ─────
// improve2 2026-12-11: by value, so "3+x" counts like "x+3" (it was refused)
function checkLCDStr(inp, p) {
  const s = inp.replace(/\s/g,'').replace(/[−–]/g,'-').replace(/^\(|\)$/g,'');
  if (!/^[-+]?(\d+|x)([-+](\d+|x))?$/.test(s)) return false;
  const q = parseExpr(s);
  return !!q && q.xC===1 && q.kC===p;
}
// improve2: the student's x for the domain step, also with "−" or spaces; NaN when it is not a number
const numOf = (v) => { const s=String(v||'').replace(/\s/g,'').replace(/[−–]/g,'-'); return /^[-+]?\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN; };
// "x = 3" or "3 + 3 = 6" kept left-to-right inside a Hebrew message
const iso = (t) => '\u2066'+t+'\u2069';
// two solutions typed: why they are wrong (improve2: it only said "לא נכון")
function solsFb(v1, v2, sols) {
  const [s1,s2]=sols, has=(v)=>v===s1||v===s2;
  if((-v1===s1&&-v2===s2)||(-v1===s2&&-v2===s1)){
    const r=s1||s2;   // a solution that is not 0, as the example
    return '✗ שימו לב לסימנים: אם '+iso('x '+sgnTerm(-r)+' = 0')+' אז '+iso('x = '+mn(r))+'.';
  }
  if(has(v1)!==has(v2)) return '✗ '+iso('x = '+mn(has(v1)?v1:v2))+' נכון, הפתרון השני לא. הציבו אותו במשוואה ובדקו.';
  return '✗ לא נכון. הציבו כל פתרון במשוואה ובדקו שמתקבל 0.';
}

// ── EqBox helpers ──
// terms [{coeff, power}] → "2x²-3x+4" (what EqBox reads); 0 when nothing is left
function termsEqStr(terms) {
  const live=(terms||[]).filter(t=>t.coeff!==0);
  if(!live.length) return '0';
  return live.map((t,i)=>{
    const v=t.power===2?'x²':t.power===1?'x':'', abs=Math.abs(t.coeff);
    return (t.coeff<0?'-':(i?'+':''))+(v&&abs===1?'':String(abs))+v;
  }).join('');
}
// the student's own equation when EqBox can read it, else the expected one
function eqbStart(text, fallback) {
  const s=String(text||'').replace(/−/g,'-');
  return s&&eqbParse(s).ok ? s : fallback;
}

function parseExpr2(s) {
  s=(s||'').replace(/\s/g,'').replace(/−/g,'-').replace(/x\^2/gi,'Q').replace(/x²/g,'Q');
  if(!s) return null;
  if(s[0]!=='-'&&s[0]!=='+') s='+'+s;
  const tokens=s.match(/[+\-][^+\-]*/g)||[];
  let x2C=0,xC=0,kC=0;
  for(const tok of tokens){
    const sign=tok[0]==='-'?-1:1, rest=tok.slice(1);
    if(rest==='Q'){x2C+=sign;}
    else if(rest.endsWith('Q')){const n=parseInt(rest.slice(0,-1)||'1');if(!isNaN(n))x2C+=sign*n;}
    else if(rest==='x'){xC+=sign;}
    else if(rest.endsWith('x')){const n=parseInt(rest.slice(0,-1)||'1');if(!isNaN(n))xC+=sign*n;}
    else{const n=parseInt(rest);if(!isNaN(n))kC+=sign*n;}
  }
  return {x2C,xC,kC};
}
function parseExprToTerms2(s) {
  s=(s||'').replace(/\s/g,'').replace(/−/g,'-').replace(/x\^2/gi,'Q').replace(/x²/g,'Q');
  if(!s) return null;
  if(s[0]!=='-'&&s[0]!=='+') s='+'+s;
  const tokens=s.match(/[+\-][^+\-]*/g)||[];
  const terms=[];
  for(const tok of tokens){
    const sign=tok[0]==='-'?-1:1, rest=tok.slice(1);
    if(rest==='Q') terms.push({coeff:sign,power:2});
    else if(rest.endsWith('Q')){const n=parseInt(rest.slice(0,-1)||'1');if(!isNaN(n))terms.push({coeff:sign*n,power:2});}
    else if(rest==='x') terms.push({coeff:sign,power:1});
    else if(rest.endsWith('x')){const n=parseInt(rest.slice(0,-1)||'1');if(!isNaN(n))terms.push({coeff:sign*n,power:1});}
    else{const n=parseInt(rest);if(!isNaN(n))terms.push({coeff:sign*n,power:0});}
  }
  return terms.length?terms:null;
}
// (x − p)(x − q) in either order; improve2: each bracket by value, so "(−2+x)" counts like "(x−2)"
function checkLCDQuad(inp, p, q) {
  const s=inp.replace(/\s/g,'').replace(/[−–]/g,'-');
  const m=s.match(/^\(([^()]+)\)[·*]?\(([^()]+)\)$/);
  if(!m) return false;
  return (checkLCDStr(m[1],-p)&&checkLCDStr(m[2],-q))||(checkLCDStr(m[1],-q)&&checkLCDStr(m[2],-p));
}

function makeQuadEq(level) {
  if (level === 1) {
    let r1,r2;
    do { r1=randNonZero(-6,6); r2=randNonZero(-6,6); } while(r1===r2||Math.abs(r1+r2)>10||Math.abs(r1*r2)>18);
    const b=r1+r2, a=r1*r2;
    // x + a/x = b  →  ×x  →  x²+a = bx
    const lhsT=[{coeff:1,power:2}];
    if(a!==0) lhsT.push({coeff:a,power:0});
    const rhsT=b!==0?[{coeff:b,power:1}]:[{coeff:0,power:0}];
    return { level:1, display:{type:'x_plus_a_over_x_eq_b',a,b},
      solutions:[r1,r2].sort((x,y)=>x-y), forbiddenX:[0],
      lcmStr:'x', lcmLevel:'var',
      lhsTerms:lhsT, rhsTerms:rhsT,
      lhsExp:{x2C:1,xC:0,kC:a}, rhsExp:{x2C:0,xC:b,kC:0},
      quadA:1, quadB:-b, quadC:a };
  }
  if (level === 2 && Math.random()<0.4) {
    // improve2 2026-12-11: (x² + sx)/(x + p) = t/(x + p). After × (x + p): x² + sx − t = 0, whose roots are
    // f = −p (it makes the denominator 0, so it is rejected) and r. The chapter's "פתרון שמאפס מכנה נפסל" was never practised.
    let p,r,s,t; let tries=0;
    do { tries++; p=randNonZero(-5,5); r=randNonZero(-6,6); s=p-r; t=p*r; }
    while(tries<200&&(r===-p||Math.abs(t)>30||Math.abs(s)>10));
    const lhsT=[{coeff:1,power:2}]; if(s) lhsT.push({coeff:s,power:1});
    const pStr=p>=0?`x+${p}`:`x-${Math.abs(p)}`;
    return { level:2, display:{type:'x2_plus_sx_over_xPlusP_eq_t_over_xPlusP',s,t,p},
      solutions:[-p,r].sort((x,y)=>x-y), forbiddenX:[-p],
      lcmStr:pStr, lcmLevel:'var',
      lhsTerms:lhsT, rhsTerms:[{coeff:t,power:0}],
      lhsExp:{x2C:1,xC:s,kC:0}, rhsExp:{x2C:0,xC:0,kC:t},
      quadA:1, quadB:s, quadC:-t };
  }
  if (level === 2) {
    // Form: kx + a/(x+p) = b  →  LCD=(x+p)
    // After ×(x+p): kx²+kpx+a = bx+bp
    // Build from k,p,r1,r2: b=k(r1+r2+p), a=k(r1+p)(r2+p)
    let k,p,r1,r2,a,b; let tries=0;
    while(true) {
      tries++; if(tries>500) return makeQuadEq(1);
      k=pick([2,3,4,5]); p=randNonZero(-4,4);
      r1=randNonZero(-5,5); r2=randNonZero(-5,5);
      if(r1===r2||r1===-p||r2===-p) continue;
      b=k*(r1+r2+p); a=k*(r1+p)*(r2+p);
      if(b===0||Math.abs(b)>24||Math.abs(a)>30) continue;
      break;
    }
    const lhsT=[{coeff:k,power:2}];
    if(k*p!==0) lhsT.push({coeff:k*p,power:1});
    if(a!==0) lhsT.push({coeff:a,power:0});
    const rhsT=[];
    if(b!==0) rhsT.push({coeff:b,power:1});
    if(b*p!==0) rhsT.push({coeff:b*p,power:0});
    if(!rhsT.length) rhsT.push({coeff:0,power:0});
    const pStr=p>=0?`x+${p}`:`x-${Math.abs(p)}`;
    return { level:2, display:{type:'kx_plus_a_over_xPlusP_eq_b',k,a,p,b},
      solutions:[r1,r2].sort((x,y)=>x-y), forbiddenX:[-p],
      lcmStr:pStr, lcmLevel:'var',
      lhsTerms:lhsT, rhsTerms:rhsT,
      lhsExp:{x2C:k,xC:k*p,kC:a}, rhsExp:{x2C:0,xC:b,kC:b*p},
      quadA:k, quadB:k*p-b, quadC:a-b*p };
  }
  // level 3: a/(x-p) + b/(x-q) = c
  let tries=0;
  while(tries<400){
    tries++;
    const p3=randNonZero(-4,4); let q3; do{q3=randNonZero(-4,4);}while(q3===p3);
    const a3=randNonZero(-3,3), b3=randNonZero(-3,3), c3=randNonZero(-2,2);
    const A=c3, B=-(c3*(p3+q3)+a3+b3), C3=c3*p3*q3+a3*q3+b3*p3;
    const disc=B*B-4*A*C3; if(disc<=0) continue;   // two different solutions (the page asks for x₁ and x₂)
    const sqd=Math.round(Math.sqrt(disc)); if(sqd*sqd!==disc) continue;
    const r1f=(-B+sqd)/(2*A), r2f=(-B-sqd)/(2*A);
    if(!Number.isInteger(r1f)||!Number.isInteger(r2f)) continue;
    const r1=r1f, r2=r2f;
    if(r1===p3||r1===q3||r2===p3||r2===q3||Math.abs(r1)>12||Math.abs(r2)>12) continue;
    // LHS after mult: a3(x-q3)+b3(x-p3) = (a3+b3)x - (a3q3+b3p3)
    const lhsXC=a3+b3, lhsKC=-(a3*q3+b3*p3);
    const lhsT=[]; if(lhsXC!==0) lhsT.push({coeff:lhsXC,power:1}); if(lhsKC!==0) lhsT.push({coeff:lhsKC,power:0});
    if(!lhsT.length) lhsT.push({coeff:0,power:0});
    // RHS after mult: c3(x-p3)(x-q3) = c3x²-c3(p3+q3)x+c3p3q3
    const rhsX2C=c3, rhsXC=-c3*(p3+q3), rhsKC=c3*p3*q3;
    const rhsT=[]; if(rhsX2C!==0) rhsT.push({coeff:rhsX2C,power:2}); if(rhsXC!==0) rhsT.push({coeff:rhsXC,power:1}); if(rhsKC!==0) rhsT.push({coeff:rhsKC,power:0});
    if(!rhsT.length) rhsT.push({coeff:0,power:0});
    return { level:3, display:{type:'a_over_xMinusP_plus_b_over_xMinusQ_eq_c',a:a3,b:b3,p:p3,q:q3,c:c3},
      solutions:[r1,r2].sort((x,y)=>x-y), forbiddenX:[p3,q3],
      lcmStr: `(x${p3>=0?'-'+p3:'+'+Math.abs(p3)})(x${q3>=0?'-'+q3:'+'+Math.abs(q3)})`,
      lcmLevel:'var2', p3, q3,
      lhsTerms:lhsT, rhsTerms:rhsT,
      lhsExp:{x2C:0,xC:lhsXC,kC:lhsKC}, rhsExp:{x2C:rhsX2C,xC:rhsXC,kC:rhsKC},
      quadA:A, quadB:B, quadC:C3 };
  }
  return makeQuadEq(2);
}

// ─── Section 1 & 2 renderers ──────────────────
// a real minus sign for shown numbers, and "+ 3" / "− 3" for a term (improve 2026-12-11: "+0", "-3" with a hyphen)
const mn = (v) => (v<0 ? '−'+Math.abs(v) : String(v));
const sgnTerm = (v) => (v<0 ? '− '+Math.abs(v) : '+ '+v);
function renderLinearEq(display) {
  const {type,a,b,c,p,d} = display;
  if (type==='xOverA_plus_b_eq_c') return (
    <span style={{display:'inline-flex',alignItems:'center',gap:8,direction:'ltr',fontSize:22,fontWeight:'bold'}}>
      <Frac num="x" den={String(a)} big/>{b!==0&&<span style={{color:'#555'}}>{sgnTerm(b)}</span>}<span style={{color:'#c62828'}}>=</span><span>{mn(c)}</span>
    </span>);
  if (type==='axPlusB_overD_eq_c') return (
    <span style={{display:'inline-flex',alignItems:'center',gap:8,direction:'ltr',fontSize:22,fontWeight:'bold'}}>
      <Frac num={<span>{a===1?'':a}x{b!==0?' '+sgnTerm(b):''}</span>} den={String(d)} big/><span style={{color:'#c62828'}}>=</span><span>{mn(c)}</span>
    </span>);
  if (type==='a_over_xPlusP_plus_b_eq_c') {
    const denStr = p===0?'x':p>0?`x + ${p}`:`x − ${Math.abs(p)}`;
    return (
      <span style={{display:'inline-flex',alignItems:'center',gap:8,direction:'ltr',fontSize:22,fontWeight:'bold'}}>
        <Frac num={mn(a)} den={denStr} big/>
        {b!==0&&<span style={{color:'#555'}}>{sgnTerm(b)}</span>}
        <span style={{color:'#c62828'}}>=</span><span>{mn(c)}</span>
      </span>);
  }
  if (type==='xPlusR_over_xPlusP_eq_s_over_xPlusP_plus_b') {
    const {r,s}=display;
    const denStr = p>=0?`x + ${p}`:`x − ${Math.abs(p)}`;
    const numStr = r===0?'x':r>0?`x + ${r}`:`x − ${Math.abs(r)}`;
    return (
      <span style={{display:'inline-flex',alignItems:'center',gap:8,direction:'ltr',fontSize:22,fontWeight:'bold'}}>
        <Frac num={numStr} den={denStr} big/>
        <span style={{color:'#c62828'}}>=</span>
        <Frac num={mn(s)} den={denStr} big/>
        <span style={{color:'#555'}}>{b>0?'+ '+b:'− '+Math.abs(b)}</span>
      </span>);
  }
  return null;
}

function renderQuadEq(display) {
  const {type} = display;
  if (type==='x_plus_a_over_x_eq_b') {
    const {a,b}=display; return (
    <span style={{display:'inline-flex',alignItems:'center',gap:8,direction:'ltr',fontSize:22,fontWeight:'bold'}}>
      <span>x</span><span style={{color:'#555'}}>{a<0?'−':'+'}</span><Frac num={String(Math.abs(a))} den="x" big/><span style={{color:'#c62828'}}>=</span><span>{mn(b)}</span>
    </span>);}
  if (type==='ax_plus_b_over_x_eq_c') {
    const {a,b,c}=display; return (
    <span style={{display:'inline-flex',alignItems:'center',gap:8,direction:'ltr',fontSize:22,fontWeight:'bold'}}>
      <span>{a}x</span><span style={{color:'#555'}}>+</span><Frac num={String(b)} den="x" big/><span style={{color:'#c62828'}}>=</span><span>{c}</span>
    </span>);}
  if (type==='x2_plus_sx_over_xPlusP_eq_t_over_xPlusP') {
    const {s,t,p}=display;
    const denStr=p>=0?`x + ${p}`:`x − ${Math.abs(p)}`;
    return (
    <span style={{display:'inline-flex',alignItems:'center',gap:8,direction:'ltr',fontSize:22,fontWeight:'bold'}}>
      <Frac num={s?`x² ${sgnTerm(s)}x`.replace(/ 1x$/,' x'):'x²'} den={denStr} big/><span style={{color:'#c62828'}}>=</span>
      <Frac num={mn(t)} den={denStr} big/>
    </span>);}
  if (type==='kx_plus_a_over_xPlusP_eq_b') {
    const {k,a,p,b}=display;
    const denStr=p>=0?`x + ${p}`:`x − ${Math.abs(p)}`;
    const aSign=a>=0?'+':'−';
    return (
    <span style={{display:'inline-flex',alignItems:'center',gap:8,direction:'ltr',fontSize:22,fontWeight:'bold'}}>
      <span>{k}x</span><span style={{color:'#555'}}>{aSign}</span>
      <Frac num={String(Math.abs(a))} den={denStr} big/><span style={{color:'#c62828'}}>=</span><span>{mn(b)}</span>
    </span>);}
  if (type==='a_over_xMinusP_plus_b_over_xMinusQ_eq_c') {
    const {a,b,p,q,c}=display;
    const d1=p>0?`x − ${p}`:`x + ${Math.abs(p)}`;
    const d2=q>0?`x − ${q}`:`x + ${Math.abs(q)}`;
    const bSign=b>=0?'+':'−';
    return (
    <span style={{display:'inline-flex',alignItems:'center',gap:8,direction:'ltr',fontSize:22,fontWeight:'bold'}}>
      <Frac num={mn(a)} den={d1} big/><span style={{color:'#555'}}>{bSign}</span>
      <Frac num={String(Math.abs(b))} den={d2} big/><span style={{color:'#c62828'}}>=</span><span>{mn(c)}</span>
    </span>);}
  return null;
}

// Parse expression into {xC, kC} totals (for validation)
function parseExpr(s) {
  s = (s||'').replace(/\s/g,'').replace(/−/g,'-').replace(/\+\-/g,'-').replace(/\-\+/g,'-');
  if(!s) return null;
  if(s[0]!=='-' && s[0]!=='+') s='+'+s;
  const tokens = s.match(/[+\-][^+\-]*/g)||[];
  let xC=0, kC=0;
  for(const tok of tokens) {
    const sign=tok[0]==='-'?-1:1;
    const rest=tok.slice(1);
    if(rest==='x') { xC+=sign; continue; }
    if(rest.endsWith('x')) { const n=parseInt(rest.slice(0,-1)||'1'); if(!isNaN(n)) xC+=sign*n; }
    else { const n=parseInt(rest); if(!isNaN(n)) kC+=sign*n; }
  }
  return {xC, kC};
}

// Parse expression into array of individual terms [{coeff, power}, ...]
function parseExprToTerms(s) {
  s = (s||'').replace(/\s/g,'').replace(/−/g,'-').replace(/\+\-/g,'-').replace(/\-\+/g,'-');
  if(!s) return null;
  if(s[0]!=='-' && s[0]!=='+') s='+'+s;
  const tokens = s.match(/[+\-][^+\-]*/g)||[];
  const terms = [];
  for(const tok of tokens) {
    const sign=tok[0]==='-'?-1:1;
    const rest=tok.slice(1);
    if(rest==='x') { terms.push({coeff:sign, power:1}); }
    else if(rest.endsWith('x')) { const n=parseInt(rest.slice(0,-1)||'1'); if(!isNaN(n)) terms.push({coeff:sign*n, power:1}); }
    else { const n=parseInt(rest); if(!isNaN(n)) terms.push({coeff:sign*n, power:0}); }
  }
  return terms.length ? terms : null;
}

// ─── Section 1 ────────────────────────────────
function Section1() {
  const [level, setLevel] = useState(2);
  const [eq, setEq] = useState(() => makeLinearEq(2));
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState(0);
  const [lcmInp, setLcmInp] = useState('');
  const [fb, setFb] = useState('');
  const [domInp, setDomInp] = useState('');
  const [domOk, setDomOk] = useState(false);
  const [domFb, setDomFb] = useState('');

  function reset(l) {
    const lv=l||level; const e=makeLinearEq(lv);
    setEq(e); setRound(r=>r+1); setPhase(0); setLcmInp(''); setDomInp(''); setDomOk(false); setDomFb('');
    setFb('');
  }

  function checkLCD() {
    if(eq.level===3){
      if(checkLCDStr(lcmInp, eq.display.p)){ setPhase(1); setFb(''); }
      else setFb('✗ לא נכון. כל המכנים כאן הם אותו ביטוי עם x, והוא המכנה המשותף. כתבו אותו, למשל x+3 או x-2');
    } else {
      const v=numOf(lcmInp);
      if(v===eq.lcmVal){ setPhase(1); setFb(''); }
      else if(v>0&&v%eq.lcmVal===0) setFb('✗ גם בו אפשר לכפול, אבל מחפשים את המכנה המשותף הקטן ביותר.');
      else setFb('✗ לא נכון. המכנה המשותף הוא המספר הקטן ביותר שכל מכנה מתחלק בו.');
    }
  }

  // EqBox reached x = number (the value is the solution: every step keeps the equation equivalent)
  function onSolved(r) {
    if(r.kind!=='value') return;
    setPhase(eq.level===3?3:99); setFb('');
  }

  function checkDomain() {
    const v=numOf(domInp), p=eq.display.p;
    if(v===-p){ setDomOk(true); setDomFb(''); }
    else if(isNaN(v)) setDomFb('✗ כתבו מספר אחד, למשל 3 או −2.');
    else if(p===0) setDomFb('✗ המכנה הוא x. איזה x נותן 0?');
    // improve2: show why (put the typed x in: x + 3 at x = 3 gives 6, not 0)
    else setDomFb('✗ הציבו '+iso('x = '+mn(v))+' במכנה: '+iso(mn(v)+' '+sgnTerm(p)+' = '+mn(v+p))+', לא 0. איזה x נותן 0?');
  }
  function answerInDomain(yes) {
    if(yes===!eq.rejected){ setPhase(99); setFb(''); }
    else setFb(eq.rejected?'✗ בדקו שוב: האם הפתרון מאפס את המכנה?':'✗ בדקו שוב: הפתרון לא מאפס את המכנה, אז הוא מתקבל.');
  }

  const {display, level:lv} = eq;
  const excluded = lv===3 ? -display.p : null;

  // EqBox starts from the fractions themselves: the student picks × the common denominator
  // (level 3: the "× (x+p)" chip of EqBox, round 2; the page keeps its own domain check)
  const startEq = (()=>{
    const {a,b,c,d,p}=display, bs=b?(b>0?'+':'')+b:'';
    if(lv===1) return `x/${a}${bs}=${c}`;
    if(lv===2) return b?`(${a===1?'':a}x${bs})/${d}=${c}`:`${a===1?'':a}x/${d}=${c}`;
    const den=p===0?'x':`(x${p>0?'+':''}${p})`;
    if(display.type==='xPlusR_over_xPlusP_eq_s_over_xPlusP_plus_b'){
      const {r,s}=display;
      return `(x${r?(r>0?'+':'')+r:''})/${den}=${s}/${den}${b>0?'+':''}${b}`;
    }
    return `${a}/${den}${bs}=${c}`;
  })();

  return (
    <div className="section-wrapper">
      <div className="section-title">תת-פרק 4 — משוואה לינארית עם נעלם במכנה</div>
      <div className="info-box ea-explain" data-mp-nofold="">
        <b>למה מכנה משותף?</b> מחפשים מספר (או ביטוי) שאם נכפול בו <b>את כל המשוואה</b>, כל המכנים יצטמצמו, ונקבל משוואה רגילה בלי שברים.
        <div className="ea-ex ea-ex--lcd" dir="ltr"><LcdArrows by="3" sides={[[<Frac num="x" den="3"/>,'+','2'],['5']]} result={[['x','+','6'],['15']]}/></div>
        {lv===3&&<div className="ea-dom"><b>נעלם במכנה:</b> אסור לחלק ב-0. לכן לפני שפותרים, מוצאים איזה x מאפס את המכנה. כל השאר הוא <b>תחום ההגדרה</b>. אם בסוף יוצא בדיוק הערך האסור, הפתרון <b>נפסל</b>.</div>}
      </div>
      <div className="difficulty-row">
        {[[1,'שבר פשוט'],[2,'ביטוי במונה'],[3,'נעלם במכנה']].map(([k,l])=>(
          <button key={k} className={`diff-btn${level===k?' active':''}`} onClick={()=>{setLevel(k);reset(k);}}>{l}</button>))}
        <button className="btn btn-new" style={{marginRight:'auto'}} onClick={()=>reset()}>משוואה חדשה ↺</button>
      </div>

      <div className="eq-card">
        <div className="phase-title">המשוואה:</div>
        <div className="eq-row">{renderLinearEq(display)}</div>
        {lv===3&&domOk&&<div style={{textAlign:'center',fontSize:14,color:'#3949ab',fontWeight:600,marginTop:6}}>תחום הגדרה: <bdi dir="ltr">x ≠ {excluded}</bdi></div>}
      </div>

      {/* שלב 0 — תחום הגדרה (נעלם במכנה) */}
      {lv===3&&(
        <div className="eq-card" style={{opacity:domOk?0.5:1,pointerEvents:domOk?'none':'auto'}}>
          <div className="phase-title">שלב 1 — תחום הגדרה: איזה x אסור?</div>
          <div style={{fontSize:14,color:'#555',marginBottom:8}}>המכנה לא יכול להיות 0. מצאו את ה-x שמאפס אותו.</div>
          <div className="input-row">
            <label>x ≠</label>
            <input className="math-input" style={{width:72}} value={domInp}
              onChange={e=>setDomInp(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&!domOk&&checkDomain()}
              disabled={domOk}/>
            {!domOk&&<button className="btn btn-primary" onClick={checkDomain}>✓ אשר</button>}
          </div>
          {domFb&&!domOk&&<div className="feedback-err" style={{marginTop:6}}>{domFb}</div>}
        </div>)}

      {/* שלב 1 — מ״מ */}
      {(lv!==3||domOk)&&<div className="eq-card" style={{opacity:phase>0?0.5:1,pointerEvents:phase>0?'none':'auto'}}>
        <div className="phase-title">{lv===3?'שלב 2':'שלב 1'} — מהו המכנה המשותף?</div>
        {lv===3&&<div className="info-box" style={{fontSize:13,marginBottom:8}}>כאן המכנה המשותף הוא ביטוי עם x, לא מספר.</div>}
        <div className="input-row">
          <label>מ״מ =</label>
          <input className="math-input" style={{width:lv===3?110:72}} value={lcmInp}
            onChange={e=>setLcmInp(e.target.value)}
            onKeyDown={e=>e.key==='Enter'&&phase===0&&checkLCD()}
            disabled={phase>0}/>
          {phase===0&&<button className="btn btn-primary" onClick={checkLCD}>✓ אשר</button>}
        </div>
        {fb&&phase===0&&<div className="feedback-err" style={{marginTop:6}}>{fb}</div>}
      </div>}

      {/* שלב 2 (רמה 3: שלב 3) — כפל במ״מ ופתרון ב-EqBox; נעלם במכנה: הכפתור "כפל במכנה" של EqBox */}
      {phase>=1&&(
        <div className="eq-card">
          <div className="phase-title">{lv===3?'שלב 3':'שלב 2'} — כפול את שני האגפים במ״מ ופתור:</div>
          <EqBox key={'s1-'+round} equation={startEq} cross={false} domain="page" bare tone="topic" onSolved={onSolved}/>
        </div>)}

      {phase===3&&(
        <div className="eq-card">
          <div className="phase-title">שלב 4 — בדיקה: האם <bdi dir="ltr">x = {eq.solution}</bdi> בתחום ההגדרה (<bdi dir="ltr">x ≠ {excluded}</bdi>)?</div>
          <div style={{display:'flex',gap:10,justifyContent:'center',flexWrap:'wrap',marginTop:6}}>
            <button className="btn btn-success" onClick={()=>answerInDomain(true)}>כן, הפתרון מתקבל</button>
            <button className="btn btn-primary" onClick={()=>answerInDomain(false)}>לא, הפתרון נפסל</button>
          </div>
          {fb&&<div className="feedback-err" style={{marginTop:8,textAlign:'center'}}>{fb}</div>}
        </div>)}

      {phase===99&&(
        <><div className="success-banner">{eq.rejected?<>✅ נכון! <bdi dir="ltr">x = {eq.solution}</bdi> מאפס את המכנה, ולכן הוא נפסל: <b>למשוואה אין פתרון</b>.</>:<>✅ נכון! <bdi dir="ltr">x = {eq.solution}</bdi></>}</div>
          <div style={{textAlign:'center',marginTop:14}}>
            <button className="btn btn-new" onClick={()=>reset()}>משוואה חדשה ↺</button>
          </div>
        </>)}
    </div>);
}

// ─── Section 2 ────────────────────────────────
function Section2() {
  const [level, setLevel] = useState(2);
  const [eq, setEq] = useState(()=>makeQuadEq(2));
  const [phase, setPhase] = useState(0);
  const [lcmInp, setLcmInp] = useState('');
  // phase 1 (level 3 only): parenthesized coefficients
  const [aParenInp, setAParenInp] = useState('');
  const [bParenInp, setBParenInp] = useState('');
  const [cParenInp, setCParenInp] = useState('');
  const [arranged, setArranged] = useState(null); // EqBox's ax²+bx+c = 0, as the student arranged it
  const [round, setRound] = useState(0);
  const [aInp, setAInp] = useState('');
  const [bInp, setBInp] = useState('');
  const [cInp, setCInp] = useState('');
  const [sol1, setSol1] = useState('');
  const [sol2, setSol2] = useState('');
  const [noSolInp, setNoSolInp] = useState(false);
  const [fb, setFb] = useState('');
  const [bad, setBad] = useState({});      // improve2: which box was wrong (only that one turns red)
  const [keep, setKeep] = useState({});    // improve2: last step, each solution in / out of the domain

  function reset(l) {
    const lv=l||level; const e=makeQuadEq(lv);
    setEq(e); setRound(r=>r+1); setPhase(0); setLcmInp('');
    setAParenInp(''); setBParenInp(''); setCParenInp('');
    setArranged(null);
    setAInp(''); setBInp(''); setCInp('');
    setSol1(''); setSol2(''); setNoSolInp(false); setFb(''); setBad({}); setKeep({});
  }
  const boxCls = (k) => 'math-input'+(bad[k]===true?' wrong':bad[k]===false?' correct':'');
  const edit = (k, set) => (e) => { set(e.target.value); if(k in bad) setBad(b=>{const n={...b}; delete n[k]; return n;}); };

  function checkLCD() {
    const lv=eq.level;
    let ok=false;
    if(lv===1) ok=/^\(?x\)?$/.test(lcmInp.replace(/\s/g,'').toLowerCase());
    else if(lv===2) ok=checkLCDStr(lcmInp,eq.display.p);   // improve2: by value ("2+x" counts too)
    else {
      ok=checkLCDQuad(lcmInp,eq.p3,eq.q3);
    }
    if(ok){setPhase(lv===3?1:3);setFb('');}
    else setFb(lv===3?'✗ לא נכון. לשני המכנים אין גורם משותף, אז המכנה המשותף הוא המכפלה שלהם, למשל (x-2)(x+3)':lv===1?'✗ לא נכון: מהו המכנה של השבר?':'✗ לא נכון. יש כאן מכנה אחד עם x, והוא המכנה המשותף. כתבו אותו, למשל x+3');
  }

  function checkParen() {
    const {a,b,c}=eq.display;
    const av=numOf(aParenInp), bv=numOf(bParenInp), cv=numOf(cParenInp);
    if(av===a&&bv===b&&cv===c){setPhase(3);setFb('');setBad({});return;}
    // improve2: mark only the wrong box, and say why (it said "one of the values is wrong")
    setBad({pa:av!==a,pb:bv!==b,pc:cv!==c});
    if(av===b&&bv===a&&a!==b) setFb('✗ הפוך: כל מונה נכפל בסוגריים שאין במכנה שלו. השבר הראשון מאבד את המכנה שלו ונשאר עם הסוגריים של השבר השני.');
    else if((av!==a&&av===-a)||(bv!==b&&bv===-b)) setFb('✗ שימו לב לסימן: אם לפני השבר יש מינוס, המקדם שלו שלילי.');
    else if(cv!==c&&av===a&&bv===b) setFb('✗ אגף ימין: המספר כפול כל המכנה המשותף, אז הוא נשאר כמו שהוא.');
    else setFb('✗ הערך המסומן לא נכון. המונה של כל שבר נשאר, והוא נכפל בסוגריים שאין במכנה שלו.');
  }

  // EqBox reached ax²+bx+c = 0
  function onArranged(r) {
    if(r.kind!=='zero') return;
    setArranged(r); setPhase(4); setFb('');
  }

  function checkCoeffs() {
    const av=numOf(aInp), bv=numOf(bInp), cv=numOf(cInp);
    // the coefficients of the equation the student arranged in EqBox
    const {a:a2,b:b1,c:c0}=arranged||{a:eq.quadA,b:eq.quadB,c:eq.quadC};
    if(av===a2&&bv===b1&&cv===c0){setPhase(5);setFb('');setBad({});return;}
    setBad({ca:av!==a2,cb:bv!==b1,cc:cv!==c0});
    const flip=(av!==a2&&av===-a2)||(bv!==b1&&bv===-b1)||(cv!==c0&&cv===-c0);
    setFb(flip?'✗ שימו לב לסימן: מעתיקים כל מקדם עם הסימן שלפניו.':(b1===0&&isNaN(bv))||(c0===0&&isNaN(cv))?'✗ איבר שחסר במשוואה, המקדם שלו 0.':'✗ המקדם המסומן לא נכון. העתיקו אותו מהמשוואה שקיבלתם.');
  }

  function checkSols() {
    if(noSolInp){setFb('✗ למשוואה זו יש פתרונות — נסה שוב');return;}
    const v1=numOf(sol1), v2=numOf(sol2);
    if(isNaN(v1)||isNaN(v2)){setFb('✗ הכנס שני מספרים');return;}
    const [s1,s2]=eq.solutions;
    // improve2: the domain is checked in its own last step (a solution that makes a denominator 0 is rejected there)
    if((v1===s1&&v2===s2)||(v1===s2&&v2===s1)){ setPhase(6); setFb(''); setBad({}); }
    else { setBad({s1:v1!==s1&&v1!==s2, s2:(v2!==s1&&v2!==s2)||v1===v2}); setFb(solsFb(v1,v2,eq.solutions)); }
  }
  // improve2: last step, is each solution in the domain?
  function checkKeep() {
    const forb=eq.forbiddenX||[];
    const sols=eq.solutions;
    if(sols.some((v)=>keep[v]===undefined)){ setFb('✗ סמנו לכל פתרון: מתקבל או נפסל.'); return; }
    const wrong=sols.find((v)=>keep[v]===forb.includes(v));
    if(wrong===undefined){ setPhase(99); setFb(''); return; }
    if(forb.includes(wrong)) setFb('✗ הציבו '+iso('x = '+mn(wrong))+' במכנה: מתקבל 0, ואסור לחלק ב-0.');
    else setFb('✗ '+iso('x = '+mn(wrong))+' לא מאפס אף מכנה, ולכן הוא מתקבל.');
  }

  const {display,level:lv}=eq;

  // EqBox (round 2) starts from the fractions (levels 1–2: the student picks "× x" / "× (x+p)" in it), or for
  // level 3 from the bracket form the student just filled in; then arranges to ax²+bx+c = 0.
  const startEq=(()=>{
    const sg=(v)=>(v>0?'+':'')+v, lin=(v)=>v>=0?`x-${v}`:`x+${-v}`;
    if(lv===1) return `x${sg(display.a)}/x=${display.b}`;
    if(lv===2&&display.type==='x2_plus_sx_over_xPlusP_eq_t_over_xPlusP'){const {s,t,p}=display;return `(x²${s?sg(s)+'x':''})/(x${sg(p)})=${t}/(x${sg(p)})`;}
    if(lv===2){const {k,a,p,b}=display;return `${k}x${sg(a)}/(x${sg(p)})=${b}`;}
    const {a,b,p,q,c}=display;
    return `${a}(${lin(q)})${sg(b)}(${lin(p)})=${c}(${lin(p)})(${lin(q)})`;
  })();

  return (
    <div className="section-wrapper">
      <div className="section-title">תת-פרק 5 — משוואה ריבועית עם נעלם במכנה</div>
      <div className="info-box ea-explain" data-mp-nofold="">
        <b>מכנה משותף שהוא ביטוי אלגברי.</b> כשיש x במכנה, גם המכנה המשותף הוא ביטוי עם x. כופלים בו <b>את כל המשוואה</b>, וכל המכנים מצטמצמים. כשלשני המכנים אין גורם משותף, המכנה המשותף הוא המכפלה שלהם.
        <div className="ea-ex ea-ex--lcd" dir="ltr"><LcdArrows by="x(x − 1)" sides={[[<Frac num="2" den="x"/>,'+','1'],[<Frac num="3" den="x − 1"/>]]} result={[['2(x − 1)','+','x(x − 1)'],['3x']]}/></div>
        <div className="ea-dom"><b>תחום ההגדרה:</b> אסור לחלק ב-0. לכן לפני שפותרים, מוצאים כל x שמאפס מכנה. בדוגמה: <bdi dir="ltr">x ≠ 0</bdi> וגם <bdi dir="ltr">x ≠ 1</bdi>. בסוף בודקים כל פתרון: פתרון שמאפס מכנה <b>נפסל</b>.</div>
      </div>
      <div className="difficulty-row">
        {[[1,'מכנה x'],[2,'מכנה עם x ומספר'],[3,'שני שברים']].map(([k,l])=>(
          <button key={k} className={`diff-btn${level===k?' active':''}`} onClick={()=>{setLevel(k);reset(k);}}>{l}</button>))}
        <button className="btn btn-new" style={{marginRight:'auto'}} onClick={()=>reset()}>משוואה חדשה ↺</button>
      </div>

      <div className="eq-card">
        <div className="phase-title">המשוואה:</div>
        <div className="eq-row">{renderQuadEq(display)}</div>
        <div className="ea-domline">תחום הגדרה: {(eq.forbiddenX||[]).map((f,i)=><React.Fragment key={i}>{i?', ':''}<bdi dir="ltr">x ≠ {mn(f)}</bdi></React.Fragment>)}</div>
      </div>

      {/* שלב 1 — מ״מ */}
      <div className="eq-card" style={{opacity:phase>0?0.5:1,pointerEvents:phase>0?'none':'auto'}}>
        <div className="phase-title">שלב 1 — מהו המכנה המשותף?</div>
        {lv===3&&<div className="info-box" style={{fontSize:13,marginBottom:8}}>יש שני מכנים שונים עם x.</div>}
        <div className="input-row">
          <label>מ״מ =</label>
          <input className="math-input" style={{width:lv===3?180:72}} value={lcmInp}
            onChange={e=>setLcmInp(e.target.value)}
            onKeyDown={e=>e.key==='Enter'&&phase===0&&checkLCD()}
            disabled={phase>0}/>
          {phase===0&&<button className="btn btn-primary" onClick={checkLCD}>✓ אשר</button>}
        </div>
        {fb&&phase===0&&<div className="feedback-err" style={{marginTop:6}}>{fb}</div>}
      </div>

      {/* שלב 2 (רמה קשה בלבד) — כתיבה עם סוגריים */}
      {phase>=1&&lv===3&&(
        <div className="eq-card" style={{opacity:phase>1?0.5:1,pointerEvents:phase>1?'none':'auto'}}>
          <div className="phase-title">שלב 2 — כתוב את המשוואה לאחר כפל במ״מ (עם סוגריים):</div>
          <div className="info-box" style={{fontSize:13,marginBottom:12,direction:'rtl'}}>
            כפול כל איבר במ״מ — המכנה יתבטל. מלא את המקדמים החסרים:
          </div>
          {(()=>{
            const {p,q}=display;
            const tQ=q>0?`x − ${q}`:`x + ${Math.abs(q)}`;
            const tP=p>0?`x − ${p}`:`x + ${Math.abs(p)}`;
            // improve2: each "box · (bracket)" stays together, so on a phone the line breaks only between the terms
            return (
              <div className="ea-br" dir="ltr">
                <span className="ea-br-g"><input className={boxCls('pa')+' ea-br-in'} value={aParenInp} onChange={edit('pa',setAParenInp)} disabled={phase>1} placeholder="?" aria-label="המקדם הראשון"/><span>·({tQ})</span></span>
                <span className="ea-br-op">+</span>
                <span className="ea-br-g"><input className={boxCls('pb')+' ea-br-in'} value={bParenInp} onChange={edit('pb',setBParenInp)} disabled={phase>1} placeholder="?" aria-label="המקדם השני"/><span>·({tP})</span></span>
                <span className="ea-br-g"><span className="ea-br-op ea-br-eq">=</span><input className={boxCls('pc')+' ea-br-in'} value={cParenInp} onChange={edit('pc',setCParenInp)} disabled={phase>1} placeholder="?" aria-label="המקדם של אגף ימין"/><span>·({tP})({tQ})</span></span>
              </div>);
          })()}
          {phase===1&&<div style={{textAlign:'center',marginTop:12}}>
            <button className="btn btn-primary" onClick={checkParen}>✓ אשר</button>
          </div>}
          {fb&&phase===1&&<div className="feedback-err" style={{marginTop:8,textAlign:'center'}}>{fb}</div>}
        </div>)}

      {/* שלב 2/3 — EqBox: כפל במ״מ (רמות 1–2), פתיחת סוגריים וארגון לצורה ax²+bx+c=0 */}
      {phase>=3&&(
        <div className="eq-card" style={{opacity:phase>3?0.5:1,pointerEvents:phase>3?'none':'auto'}}>
          <div className="phase-title">{lv===3?'שלב 3':'שלב 2'} — {lv===3?'':'כפל כל איבר במ״מ ו'}ארגן לצורה ax²+bx+c=0</div>
          <EqBox key={'s2-'+round} equation={startEq} goal="zero" chips={['x²','x']} cross={false} domain="page" bare tone="topic" onSolved={onArranged}/>
        </div>)}

      {/* שלב 4/5 — מקדמים a,b,c */}
      {phase>=4&&(
        <div className="eq-card" style={{opacity:phase>4?0.5:1,pointerEvents:phase>4?'none':'auto'}}>
          <div className="phase-title">{lv===3?'שלב 4':'שלב 3'} — זהה את המקדמים מהמשוואה שכתבת ax²+bx+c=0:</div>
          <div className="input-row" style={{justifyContent:'center',direction:'ltr',gap:16,marginTop:10}}>
            <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:4}}>
              <label style={{fontSize:13,color:'#555'}}>a</label>
              <input className={boxCls('ca')} style={{width:72}} value={aInp} onChange={edit('ca',setAInp)} disabled={phase>4}/>
            </div>
            <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:4}}>
              <label style={{fontSize:13,color:'#555'}}>b</label>
              <input className={boxCls('cb')} style={{width:72}} value={bInp} onChange={edit('cb',setBInp)} disabled={phase>4}/>
            </div>
            <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:4}}>
              <label style={{fontSize:13,color:'#555'}}>c</label>
              <input className={boxCls('cc')} style={{width:72}} value={cInp} onChange={edit('cc',setCInp)}
                onKeyDown={e=>e.key==='Enter'&&phase===4&&checkCoeffs()} disabled={phase>4}/>
            </div>
          </div>
          {phase===4&&<div style={{textAlign:'center',marginTop:14}}>
            <button className="btn btn-primary" onClick={checkCoeffs}>✓ אשר</button>
          </div>}
          {fb&&phase===4&&<div className="feedback-err" style={{marginTop:8,textAlign:'center'}}>{fb}</div>}
        </div>)}

      {/* שלב 5/6 — פתרונות */}
      {phase>=5&&(
        <div className="eq-card">
          <div className="phase-title">{lv===3?'שלב 5':'שלב 4'} — מצא את הפתרונות של המשוואה הריבועית:</div>
          <div style={{direction:'rtl',textAlign:'center',marginBottom:10,fontSize:14,color:'#555'}}>
            אם אין פתרון — סמן את התיבה. אחרת הכנס את שני הפתרונות.
          </div>
          <label style={{display:'flex',alignItems:'center',gap:8,justifyContent:'center',direction:'rtl',
            cursor:'pointer',marginBottom:12,fontSize:15}}>
            <input type="checkbox" checked={noSolInp} onChange={e=>setNoSolInp(e.target.checked)}
              disabled={phase>5} style={{width:18,height:18,cursor:'pointer'}}/>
            אין פתרון
          </label>
          {!noSolInp&&(
            <div className="input-row" style={{justifyContent:'center'}}>
              <label>x₁ =</label>
              <input className={boxCls('s1')} value={sol1} onChange={edit('s1',setSol1)}
                disabled={phase>5}/>
              <label>x₂ =</label>
              <input className={boxCls('s2')} value={sol2} onChange={edit('s2',setSol2)}
                onKeyDown={e=>e.key==='Enter'&&phase===5&&checkSols()} disabled={phase>5}/>
            </div>)}
          {phase===5&&<div style={{textAlign:'center',marginTop:12}}>
            <button className="btn btn-success" onClick={checkSols}>✓ בדוק</button>
          </div>}
          {fb&&phase===5&&<div className="feedback-err" style={{marginTop:6,textAlign:'center'}}>{fb}</div>}
        </div>)}

      {/* improve2: שלב אחרון — בדיקה בתחום ההגדרה */}
      {phase>=6&&(
        <div className="eq-card" style={{opacity:phase>6?0.5:1,pointerEvents:phase>6?'none':'auto'}}>
          <div className="phase-title">{lv===3?'שלב 6':'שלב 5'} — בדיקה: האם כל פתרון בתחום ההגדרה?</div>
          <div className="ea-hintline">תחום הגדרה: {(eq.forbiddenX||[]).map((f,i)=><React.Fragment key={i}>{i?', ':''}<bdi dir="ltr">x ≠ {mn(f)}</bdi></React.Fragment>)}</div>
          <div className="ea-keep">
            {eq.solutions.map((v)=>(
              <div className="ea-keep-row" key={v}>
                <bdi dir="ltr" className="ea-keep-x">x = {mn(v)}</bdi>
                <div className="ea-keep-btns" role="group">
                  <button type="button" className={`ea-keep-b${keep[v]===true?' on':''}`} aria-pressed={keep[v]===true} onClick={()=>{setKeep(k=>({...k,[v]:true}));setFb('');}}>מתקבל</button>
                  <button type="button" className={`ea-keep-b is-out${keep[v]===false?' on':''}`} aria-pressed={keep[v]===false} onClick={()=>{setKeep(k=>({...k,[v]:false}));setFb('');}}>נפסל</button>
                </div>
              </div>))}
          </div>
          {phase===6&&<div style={{textAlign:'center',marginTop:12}}>
            <button className="btn btn-success" onClick={checkKeep}>✓ בדוק</button>
          </div>}
          {fb&&phase===6&&<div className="feedback-err" style={{marginTop:6,textAlign:'center'}}>{fb}</div>}
        </div>)}

      {phase===99&&(
        <><div className="success-banner">{(()=>{
          const forb=eq.forbiddenX||[], ok=eq.solutions.filter((v)=>!forb.includes(v)), out=eq.solutions.filter((v)=>forb.includes(v));
          if(!out.length) return <>✅ נכון! <bdi dir="ltr">x₁ = {mn(eq.solutions[0])}, x₂ = {mn(eq.solutions[1])}</bdi></>;
          return <>✅ נכון! <bdi dir="ltr">x = {mn(out[0])}</bdi> מאפס את המכנה ולכן נפסל. הפתרון: <bdi dir="ltr">x = {mn(ok[0])}</bdi></>;
        })()}</div>
          <div style={{textAlign:'center',marginTop:14}}>
            <button className="btn btn-new" onClick={()=>reset()}>משוואה חדשה ↺</button>
          </div>
        </>)}
    </div>);
}

// ═══════════════════════════════════════════════
//  SECTION 3 — כפל מקוצר
// ═══════════════════════════════════════════════

// Formulas reference panel
// Board #167: tap a formula to see its proof (opening the brackets, with the distributive arrows of ch. 1).
const FORMULA_PROOFS = [
  { f:'(a+b)² = a² + 2ab + b²', sq:'(a + b)² = (a + b)(a + b)', open:'(a + b)(a + b) = a^2 + ab + ba + b^2', join:'ab + ba = 2ab', res:'a² + 2ab + b²' },
  { f:'(a-b)² = a² - 2ab + b²', sq:'(a − b)² = (a − b)(a − b)', open:'(a - b)(a - b) = a^2 - ab - ba + b^2', join:'−ab − ba = −2ab', res:'a² − 2ab + b²' },
  { f:'(a+b)(a-b) = a² - b²', sq:null, open:'(a + b)(a - b) = a^2 - ab + ba - b^2', join:'−ab + ba = 0', res:'a² − b²' },
];
function FormulasRef() {
  const [open, setOpen] = useState(-1);
  const p = FORMULA_PROOFS[open];
  return (
    <div className="formulas-ref">
      <div className="formulas-ref-title">נוסחאות כפל מקוצר — לעיון תמיד:</div>
      <div className="formulas-ref-row">
        {FORMULA_PROOFS.map((x,i)=>(
          <button key={i} type="button" className={`fr-chip${open===i?' on':''}`} aria-expanded={open===i} onClick={()=>setOpen(open===i?-1:i)}>
            <span dir="ltr">{x.f.replace(/-/g,'−')}</span><span className="fr-why">{open===i?'סגירה':'למה?'}</span>
          </button>))}
      </div>
      {p&&<div className="fr-proof" key={open}>
        <div className="fr-proof-t">הוכחה: פותחים את הסוגריים</div>
        {p.sq&&<div className="fr-line"><span className="fr-n">1</span><span>ריבוע הוא כפל של הביטוי בעצמו:</span><bdi dir="ltr" className="fr-m">{p.sq}</bdi></div>}
        <div className="fr-line"><span className="fr-n">{p.sq?2:1}</span><span>כל איבר בסוגריים הראשונים כפול כל איבר בסוגריים השניים:</span></div>
        <div className="fr-da"><DistributeArrows expr={p.open}/></div>
        <div className="fr-line"><span className="fr-n">{p.sq?3:2}</span><span>מכנסים איברים דומים:</span><bdi dir="ltr" className="fr-m">{p.join}</bdi></div>
        <div className="fr-res"><bdi dir="ltr">{p.f.split(' = ')[0].replace(/-/g,'−')} = {p.res}</bdi> ✓</div>
      </div>}
    </div>);
}

// Formula choice buttons
function FormulaButtons({ onPick, disabled, chosen, wrongPick }) {
  const opts = [
    { k:'sq_plus',  label:'(a+b)²' },
    { k:'sq_minus', label:'(a−b)²' },
    { k:'diff_sq',  label:'(a+b)(a−b)' }
  ];
  return (
    <div style={{display:'flex',gap:10,flexWrap:'wrap',direction:'ltr',margin:'8px 0'}}>
      {opts.map(o=>(
        <button key={o.k}
          className={`btn-formula${chosen===o.k?' selected':''}${wrongPick===o.k?' wrong-pick':''}`}
          onClick={()=>!disabled&&onPick(o.k)}
          style={{opacity:disabled&&chosen!==o.k?0.45:1}}>
          {o.label}
        </button>))}
    </div>);
}

const FORMULA_NAMES = { sq_plus:'(a+b)²', sq_minus:'(a−b)²', diff_sq:'(a+b)(a−b)' };

// ── Generator א — factoring ──────────────────
function makeFactoring(level) {
  const types = ['sq_plus','sq_minus','diff_sq'];
  const type = pick(types);
  const n = level>=3 ? pick([2,3]) : level>=2 ? pick([1,1,2]) : 1;
  let b;
  // with a coefficient on x, keep n and b coprime: 4x²+16x+16 would really be 4(x+2)², a common-factor question
  do { b = level>=3 ? pick([3,4,5,6,7,8,9]) : pick([2,3,4,5,6,7,8,9]); } while (gcd(n,b)!==1);
  let expr;
  if(type==='sq_plus')  expr={x2:n*n, x1:2*n*b,  x0:b*b};
  else if(type==='sq_minus') expr={x2:n*n, x1:-2*n*b, x0:b*b};
  else                  expr={x2:n*n, x1:0,       x0:-b*b};
  return { type, n, b, expr };
}

// ── Generator ב — expansion ──────────────────
function makeExpansion(level) { return makeFactoring(level); } // same data, reversed direction

// ── Generator ג — linear SM equation ─────────
// Form: (x+a)² − (x+b)² = c  → linear after expansion
function makeLinearSM(level) {
  let a,b,x,c; let tries=0;
  do {
    tries++; if(tries>300) break;
    a=randNonZero(-5,5); b=randNonZero(-5,5);   // never (x + 0)²
    if(a===b) continue;
    x=rand(-8,8);
    c=2*(a-b)*x+(a*a-b*b);
    if(Math.abs(c)>50||c===0) continue;
    break;
  } while(true);
  const xCoeff=2*(a-b), constant=a*a-b*b;
  return { a, b, c, x, xCoeff, constant };
}

// ── Generator ד — quadratic SM equation ──────
// Form: (x+a)² = b²  i.e. (x+a)² − b² = 0
function makeQuadSM(level) {
  let a,b;
  do {
    a = level>=2 ? rand(-5,5) : rand(-3,3);
    b = level>=3 ? pick([4,5,6,7]) : pick([2,3,4]);
  } while(a===0||-a+b===-a-b||Math.abs(-a+b)>12||Math.abs(-a-b)>12);
  const B=2*a, C=a*a-b*b;
  const D=4*b*b, sqrtD=2*b;
  const x1=-a+b, x2=-a-b;
  return { a, b, B, C, D, sqrtD, x1:[x1,x2].sort((u,v)=>u-v)[1], x2:[x1,x2].sort((u,v)=>u-v)[0] };
}

// ── Generator ד CommonFactor ──────────────────
function makeCommonFactor(level) {
  let gcf, r2;
  if(level===1){
    gcf=1; r2=randNonZero(-5,5);
  } else if(level===2){
    gcf=pick([2,3,4,5,6]); r2=randNonZero(-6,6);
  } else {
    // gcf is product of two factors → larger, less obvious (e.g. 6,8,9,10,12,15)
    const p=pick([2,3,4,5]), q=pick([2,3,4]);
    gcf=p*q; r2=randNonZero(-6,6);
  }
  // Equation: gcf·x² − gcf·r2·x = 0
  // True GCF of coefficients = gcf → factor out gcf·x → (x − r2)
  const A=gcf, B=-gcf*r2;
  return { A, B, gcf, qA:1, qB:-r2, sol1:0, sol2:r2 };
}

// Validate factored form: e.g. "3x(x-4)" or "x(x+2)"
function checkFactoredCF(inp, gcf, qA, qB) {
  let s=(inp||'').replace(/\s/g,'').replace(/−/g,'-').replace(/=\s*0$/,'');
  const gcfStr=gcf===1?'x':`${gcf}x`;
  if(!s.startsWith(gcfStr+'(')||!s.endsWith(')')) return false;
  const inner=s.slice(gcfStr.length+1,-1);
  const p=parseExpr(inner);
  if(!p) return false;
  return p.xC===qA&&p.kC===qB;
}

// ── Render helpers ─────────────────────────────
function renderFactoredForm(type, n, b) {
  const aStr = n===1 ? 'x' : `${n}x`;
  if(type==='sq_plus')  return `(${aStr} + ${b})²`;
  if(type==='sq_minus') return `(${aStr} − ${b})²`;
  return `(${aStr} + ${b})(${aStr} − ${b})`;
}

// improve2 2026-12-11: by value. Two linear brackets (or one bracket squared) whose product is the expression,
// so (x − 5)(x − 5), (5 + x)² and a real "−" count too (they were refused).
function checkFactoredText(raw, type, n, b) {
  const s = raw.replace(/\s/g,'').toLowerCase().replace(/[−–]/g,'-').replace(/[·*]/g,'').replace(/\^2/g,'²').replace(/=0$/,'');
  const lin = (t) => /^[-+]?(\d*x|\d+)([-+](\d*x|\d+))?$/.test(t) ? parseExpr(t) : null;
  let f1=null, f2=null, m;
  if((m=s.match(/^\(([^()]+)\)²$/))) f1=f2=lin(m[1]);
  else if((m=s.match(/^\(([^()]+)\)\(([^()]+)\)$/))) { f1=lin(m[1]); f2=lin(m[2]); }
  if(!f1||!f2||!f1.xC||!f2.xC) return false;
  const w = type==='sq_plus' ? [n*n,2*n*b,b*b] : type==='sq_minus' ? [n*n,-2*n*b,b*b] : [n*n,0,-b*b];
  return f1.xC*f2.xC===w[0] && f1.xC*f2.kC+f1.kC*f2.xC===w[1] && f1.kC*f2.kC===w[2];
}
// improve2: why a formula pick is wrong ('fact' = factoring an expression, 'exp' = expanding brackets)
function pickWhy(right, picked, dir) {
  if(dir==='fact'){
    if(picked==='diff_sq') return '✗ לביטוי יש שלושה איברים, ו־'+iso('a² − b²')+' הוא שני איברים בלבד.';
    if(right==='diff_sq') return '✗ לביטוי יש רק שני איברים: אין לו איבר אמצעי.';
    return right==='sq_minus' ? '✗ שימו לב: האיבר האמצעי כאן עם מינוס.' : '✗ שימו לב: האיבר האמצעי כאן עם פלוס.';
  }
  if(picked==='diff_sq') return '✗ כאן סוגריים אחד בריבוע, לא שני סוגריים שונים.';
  if(right==='diff_sq') return '✗ כאן שני סוגריים: באחד פלוס ובשני מינוס.';
  return right==='sq_minus' ? '✗ שימו לב: בתוך הסוגריים יש מינוס.' : '✗ שימו לב: בתוך הסוגריים יש פלוס.';
}
// improve2: the classic mistakes when expanding; got = parseExpr2 of the answer, want = {x2, x1, x0}
function expandWhy(got, want) {
  const {x2C:g2, xC:g1, kC:g0} = got;
  if(g2===want.x2&&g0===want.x0&&g1===0&&want.x1!==0) return '✗ חסר האיבר האמצעי 2ab.';
  if(g2===want.x2&&g0===want.x0&&g1!==0&&2*g1===want.x1) return '✗ האיבר האמצעי הוא 2ab: שכחתם את ה־2.';
  if(want.x1===0&&g1!==0) return '✗ ב־'+iso('(a + b)(a − b)')+' האיברים עם x מבטלים זה את זה, ונשאר '+iso('a² − b²')+'.';
  if(want.x2>1&&g2>0&&g2*g2===want.x2) return '✗ גם המספר שלפני x עולה בריבוע: '+iso('('+g2+'x)² = '+want.x2+'x²')+'.';
  if(g2===want.x2&&g1===want.x1&&g0===-want.x0) return want.x0>0 ? '✗ '+iso('b²')+' תמיד חיובי, גם כשבסוגריים יש מינוס.' : '✗ ב־'+iso('a² − b²')+' האיבר האחרון עם מינוס.';
  if(g2===want.x2&&g0===want.x0&&g1===-want.x1) return '✗ בדקו את הסימן של האיבר האמצעי: הוא כמו הסימן שבתוך הסוגריים.';
  return '';
}

// ══ Worked examples: expansion and factoring, step by step ═
// Fixes board #76: each example shows only inside its own sub-chapter (kind 'bet' = expansion, 'alef' = factoring)
// Board #168: the expansion examples and the common mistake moved here from ch. 1 (no repeats between chapters)
function SMExamples({ kind }) {
  return (
    <div className="sm-examples" style={kind==='bet'?undefined:{gridTemplateColumns:'minmax(0,1fr)'}}>
      {kind==='bet'&&<div className="sm-ex">
        <div className="sm-ex-t">דוגמה לפיתוח</div>
        <div className="sm-ex-q" dir="ltr">(x + 3)²</div>
        <ol>
          <li>זיהוי הנוסחה: <span className="ltr-m">(a + b)² = a² + 2ab + b²</span></li>
          <li>זיהוי a ו-b: <span className="ltr-m">a = x , b = 3</span></li>
          <li>הצבה בנוסחה: <span className="ltr-m">x² + 2·x·3 + 3² = <b>x² + 6x + 9</b></span></li>
        </ol>
      </div>}
      {kind==='bet'&&<div className="sm-ex">
        <div className="sm-ex-t">דוגמה: סכום כפול הפרש</div>
        <div className="sm-ex-q" dir="ltr">(3x + 2)(3x − 2)</div>
        <ol>
          <li>זיהוי הנוסחה: <span className="ltr-m">(a + b)(a − b) = a² − b²</span></li>
          <li>זיהוי a ו-b: <span className="ltr-m">a = 3x , b = 2</span></li>
          <li>הצבה בנוסחה: <span className="ltr-m">(3x)² − 2² = <b>9x² − 4</b></span></li>
        </ol>
      </div>}
      {kind==='bet'&&<div className="sm-note">
        <b>טעות נפוצה:</b> <span className="ltr-m">(x + 3)²</span> אינו שווה ל־<span className="ltr-m">x² + 9</span>. חסר האיבר האמצעי: <span className="ltr-m">(x + 3)² = x² + 6x + 9</span>. אפשר תמיד לבדוק: <span className="ltr-m">(x + 3)² = (x + 3)(x + 3)</span>, ולפתוח לפי חוק הפילוג המורחב.
      </div>}
      {kind==='alef'&&<div className="sm-ex">
        <div className="sm-ex-t">דוגמה לפירוק</div>
        <div className="sm-ex-q" dir="ltr">x² − 10x + 25</div>
        <ol>
          <li>זיהוי הנוסחה: שני ריבועים ואיבר אמצעי עם מינוס, כלומר <span className="ltr-m">a² − 2ab + b²</span></li>
          <li>זיהוי a ו-b: <span className="ltr-m">a = x</span> כי <span className="ltr-m">a² = x²</span>, ו־<span className="ltr-m">b = 5</span> כי <span className="ltr-m">b² = 25</span>.</li>
          <li>בדיקת האיבר האמצעי: <span className="ltr-m">2·x·5 = 10x ✓</span></li>
          <li>פירוק: <span className="ltr-m"><b>(x − 5)²</b></span></li>
        </ol>
      </div>}
    </div>);
}

// ══ Sub-section א ─ פירוק לגורמים ═
// Steps: 1. which formula  2. what are a and b  3. factor
function normA(v) { return (v||'').replace(/\s/g,'').replace(/·|\*/g,'').toLowerCase(); }
function SubSection3A({ level, onNext }) {
  const lvPick = ()=>level||pick([1,2]);
  const [ex, setEx] = useState(()=>makeFactoring(lvPick()));
  const [phase, setPhase] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [wrongPick, setWrongPick] = useState(null);
  const [formInp, setFormInp] = useState('');
  const [aInp, setAInp] = useState('');
  const [bInp, setBInp] = useState('');
  const [abOk, setAbOk] = useState(false);
  const [fb, setFb] = useState('');

  function reset() { if(onNext) return onNext(); setEx(makeFactoring(lvPick())); setPhase(0); setChosen(null); setWrongPick(null); setFormInp(''); setAInp(''); setBInp(''); setAbOk(false); setFb(''); }
  function checkAB() {
    const aOk = normA(aInp)===(ex.n===1?'x':`${ex.n}x`);
    const bv = numOf(bInp), bOk = bv===ex.b;
    if(aOk&&bOk){ setAbOk(true); setFb(''); return; }
    // improve2: say what a² and b² are here; and a "−5" for (x − 5)²: the minus is already in the formula
    const a2 = ex.n===1?'x²':`${ex.n*ex.n}x²`;
    if(!aOk) setFb('✗ a לא נכון: כאן '+iso('a² = '+a2)+'. מה בריבוע נותן '+iso(a2)+'?');
    else if(bv===-ex.b) setFb(ex.type==='sq_plus'?'✗ כאן b חיובי.':'✗ המינוס כבר כתוב בנוסחה ('+iso(ex.type==='diff_sq'?'a² − b²':'a² − 2ab + b²')+'), אז b הוא מספר חיובי.');
    else setFb('✗ b לא נכון: כאן '+iso('b² = '+ex.b*ex.b)+'. מה בריבוע נותן '+ex.b*ex.b+'?');
  }

  function pickOption(t) {
    if(t===ex.type){
      setChosen(t); setWrongPick(null); setPhase(1); setFb('');
    } else {
      setWrongPick(t); setFb(pickWhy(ex.type,t,'fact'));
    }
  }

  function checkForm() {
    if(checkFactoredText(formInp, ex.type, ex.n, ex.b)){ setPhase(2); setFb(''); }
    else setFb('✗ לא נכון. כתבו למשל (x+3)² או (x+3)(x−3)');
  }

  const expStr = expandedStr(ex.expr.x2, ex.expr.x1, ex.expr.x0);
  const opts = [
    { k:'sq_plus',  label:'a² + 2ab + b²' },
    { k:'sq_minus', label:'a² − 2ab + b²' },
    { k:'diff_sq',  label:'a² − b²' },
  ];

  return (
    <div>
      <div className="eq-card">
        <div className="phase-title">פרק לגורמים:</div>
        <div className="eq-row" style={{fontSize:24}}>{expStr}</div>
      </div>

      <div className="eq-card" style={{opacity:phase>0?0.5:1,pointerEvents:phase>0?'none':'auto'}}>
        <div className="phase-title">שלב 1 — למה הביטוי דומה?</div>
        <div style={{display:'flex',gap:10,flexWrap:'wrap',direction:'ltr',margin:'12px 0'}}>
          {opts.map(o=>(
            <button key={o.k}
              className={`btn-formula${chosen===o.k?' selected':''}${wrongPick===o.k?' wrong-pick':''}`}
              onClick={()=>!phase&&pickOption(o.k)}
              style={{opacity:phase&&chosen!==o.k?0.45:1,fontSize:17}}>
              {o.label}
            </button>))}
        </div>
        {fb&&phase===0&&<div className="feedback-err" style={{marginTop:6}}>{fb}</div>}
      </div>

      {phase>=1&&(
        <div className="eq-card" style={{opacity:abOk?0.5:1,pointerEvents:abOk?'none':'auto'}}>
          <div className="phase-title">שלב 2 — מה a ומה b?</div>
          <div className="ab-row" dir="ltr">
            <label>a =<input className="math-input" style={{width:80}} value={aInp} onChange={e=>setAInp(e.target.value)} disabled={abOk}/></label>
            <label>b =<input className="math-input" style={{width:80}} value={bInp} onChange={e=>setBInp(e.target.value)} onKeyDown={e=>e.key==='Enter'&&!abOk&&checkAB()} disabled={abOk}/></label>
            {!abOk&&<button className="btn btn-primary" onClick={checkAB}>✓ אשר</button>}
          </div>
          {fb&&phase===1&&!abOk&&<div className="feedback-err" style={{marginTop:8,textAlign:'center'}}>{fb}</div>}
        </div>)}

      {phase>=1&&abOk&&(
        <div className="eq-card" style={{opacity:phase>1?0.5:1,pointerEvents:phase>1?'none':'auto'}}>
          <div className="phase-title">שלב 3 — פרק לגורמים:</div>
          <div style={{display:'flex',alignItems:'center',gap:10,justifyContent:'center',direction:'ltr',marginTop:10}}>
            <input style={{width:240,padding:'10px 14px',border:'2.5px solid #9fa8da',borderRadius:10,
              fontSize:18,fontWeight:'bold',textAlign:'center',outline:'none',direction:'ltr',
              background:phase>1?'#f5f5f5':'#fff'}}
              value={formInp} onChange={e=>setFormInp(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&phase===1&&checkForm()}
              disabled={phase>1}/>
            {phase===1&&<button className="btn btn-success" onClick={checkForm}>✓ בדוק</button>}
          </div>
          {fb&&phase===1&&abOk&&<div className="feedback-err" style={{marginTop:8,textAlign:'center'}}>{fb}</div>}
        </div>)}

      {phase===2&&(<><div className="success-banner">✅ מצוין! {renderFactoredForm(ex.type,ex.n,ex.b)}</div>
        <div style={{textAlign:'center',marginTop:14}}><button className="btn btn-new" onClick={reset}>תרגיל חדש ↺</button></div></>)}
    </div>);
}

// ══ Sub-section ב ─ פיתוח ════════
function SubSection3B({ level, onNext, type }) {
  const lvPick = ()=>level||pick([1,2]);
  const gen = ()=>type?makeExpansionOf(lvPick(),type):makeExpansion(lvPick());   // board #176: one formula per part in ch. 1
  const [ex, setEx] = useState(()=>gen());
  const [phase, setPhase] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [wrongPick, setWrongPick] = useState(null);
  const [exprInp, setExprInp] = useState('');
  const [fb, setFb] = useState('');

  function reset() { if(onNext) return onNext(); setEx(gen()); setPhase(0); setChosen(null); setWrongPick(null); setExprInp(''); setFb(''); }

  function pickFormula(f) {
    if(f===ex.type){ setChosen(f); setWrongPick(null); setPhase(1); setFb('✓ נכון!'); setTimeout(()=>setFb(''),900); }
    else { setWrongPick(f); setFb(pickWhy(ex.type,f,'exp')); }
  }

  function checkExpr() {
    const p = parseExpr2(exprInp);
    if(!p){ setFb('✗ ביטוי לא תקין — נסה שוב'); return; }
    const {x2C, xC, kC} = p;
    if(x2C===ex.expr.x2 && xC===ex.expr.x1 && kC===ex.expr.x0){ setPhase(2); setFb(''); }
    else setFb(expandWhy(p, ex.expr)||'✗ לא נכון — בדוק את הפיתוח שוב');
  }

  const factoredStr = renderFactoredForm(ex.type, ex.n, ex.b);
  const expStr = expandedStr(ex.expr.x2, ex.expr.x1, ex.expr.x0);
  return (
    <div>
      <div className="eq-card">
        <div className="phase-title">פתח את הביטוי:</div>
        <div className="eq-row" style={{fontSize:24}}>{factoredStr}</div>
      </div>
      <div className="eq-card" style={{opacity:phase>0&&chosen?0.5:1}}>
        <div className="phase-title">שלב 1 — לאיזו נוסחה שייך הביטוי?</div>
        <FormulaButtons onPick={pickFormula} disabled={phase>0} chosen={chosen} wrongPick={wrongPick}/>
        {fb&&phase===0&&<div className={fb.startsWith('✓')?'feedback-ok':'feedback-err'} style={{marginTop:6}}>{fb}</div>}
      </div>
      {phase>=1&&(
        <div className="eq-card" style={{opacity:phase>1?0.5:1,pointerEvents:phase>1?'none':'auto'}}>
          <div className="phase-title">שלב 2 — כתוב את כל הביטוי המפותח:</div>
          <div style={{fontSize:12,color:'#888',textAlign:'center',marginBottom:8,direction:'rtl'}}>
            ניתן להשתמש ב-x² או x^2
          </div>
          <div style={{display:'flex',alignItems:'center',gap:10,justifyContent:'center',direction:'ltr',marginTop:6}}>
            <input style={{width:240,padding:'10px 14px',border:'2.5px solid #9fa8da',borderRadius:10,
              fontSize:18,fontWeight:'bold',textAlign:'center',outline:'none',direction:'ltr',
              background:phase>1?'#f5f5f5':'#fff'}}
              value={exprInp} onChange={e=>setExprInp(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&phase===1&&checkExpr()}
              disabled={phase>1}/>
            {phase===1&&<button className="btn btn-success" onClick={checkExpr}>✓ בדוק</button>}
          </div>
          {fb&&phase===1&&<div className="feedback-err" style={{marginTop:8,textAlign:'center'}}>{fb}</div>}
        </div>)}
      {phase===2&&(<><div className="success-banner">✅ נכון! {expStr}</div>
        <div style={{textAlign:'center',marginTop:14}}><button className="btn btn-new" onClick={reset}>תרגיל חדש ↺</button></div></>)}
    </div>);
}

// ── helpers for ג/ד validation ────────────────
function parseTwoFactors(s) {
  s = s.replace(/\s/g,'').replace(/−/g,'-');
  const m = s.match(/^\(([^)]+)\)·?\(([^)]+)\)$/);
  if(m) return [parseExpr(m[1]), parseExpr(m[2])];
  const m2 = s.match(/^\(([^)]+)\)·?(-?\d+)$/);
  if(m2) return [parseExpr(m2[1]), {xC:0,kC:parseInt(m2[2])}];
  const m3 = s.match(/^(-?\d+)·?\(([^)]+)\)$/);
  if(m3) return [{xC:0,kC:parseInt(m3[1])}, parseExpr(m3[2])];
  return null;
}
// ג linear: (x+a)²-(x+b)² → (2x+a+b)·(a-b)
function checkGLinear(inp, a, b) {
  const f = parseTwoFactors(inp.replace(/=.*$/,''));
  if(!f) return false;
  const [f1,f2]=f; if(!f1||!f2) return false;
  const K=a+b, D=a-b;
  return (f1.xC===2&&f1.kC===K&&f2.xC===0&&f2.kC===D)||
         (f2.xC===2&&f2.kC===K&&f1.xC===0&&f1.kC===D);
}
// ג quad: (x+a)²-b²=0 → (x+a+b)(x+a-b)=0
function checkGQuad(inp, a, b) {
  const f = parseTwoFactors(inp.replace(/=.*$/,''));
  if(!f) return false;
  const [f1,f2]=f; if(!f1||!f2) return false;
  const p1=a+b, p2=a-b;
  return (f1.xC===1&&f1.kC===p1&&f2.xC===1&&f2.kC===p2)||
         (f1.xC===1&&f1.kC===p2&&f2.xC===1&&f2.kC===p1);
}
// ד linear: expanded (x+a)²-(x+b)² → xCoeff·x + const = c
function checkELinear(inp, a, b) {
  const p = parseExpr(inp.replace(/=.*$/,'').replace(/−/g,'-'));
  if(!p) return false;
  return p.xC===2*(a-b) && p.kC===a*a-b*b;
}
// ד quad: expanded (x+a)²-b²=0 → x²+2ax+(a²-b²)=0
function checkEQuad(inp, a, b) {
  const p = parseExpr2(inp.replace(/=.*$/,'').replace(/−/g,'-'));
  if(!p) return false;
  return p.x2C===1 && p.xC===2*a && p.kC===a*a-b*b;
}

// ── Simplify Step: student writes expanded equation (constant still on left) ──
function SimplifyStep({ xCoeff, constant, rhs, onDone, minusOf }) {
  const [inp, setInp] = useState('');
  const [fb, setFb] = useState('');
  const [done, setDone] = useState(false);

  function xLabel(c) {
    if(c===1) return 'x'; if(c===-1) return '-x'; return `${c}x`;
  }

  function check() {
    const s = inp.replace(/\s/g,'').replace(/−/g,'-');
    const eqIdx = s.indexOf('=');
    if(eqIdx < 0){ setFb('✗ כתוב משוואה עם סימן שווה'); return; }
    const p = parseExpr(s.slice(0, eqIdx));
    const rightVal = parseFloat(s.slice(eqIdx+1));
    if(!p || isNaN(rightVal)){ setFb('✗ ביטוי לא תקין — נסה שוב'); return; }
    // Accept: xCoeff·x + constant = rhs  (constant still on left)
    // Also accept if constant=0: xCoeff·x = rhs
    const ok = p.xC === xCoeff && p.kC === constant && rightVal === rhs;
    if(ok){ setDone(true); setFb(''); onDone(); return; }
    // (x+a)² − (x+b)²: the minus before the second bracket was not applied to every term
    const [ma,mb]=minusOf||[];
    if(minusOf && (p.xC===2*(ma+mb) || p.kC===ma*ma+mb*mb)) setFb('✗ שים לב למינוס שלפני הסוגריים השניים: הוא הופך את הסימן של כל איבר בתוכם');
    else setFb('✗ לא נכון — פתח את הסוגריים ואסוף איברים');
  }

  if(constant === 0) {
    return (
      <div style={{textAlign:'center',padding:'6px 0'}}>
        <div style={{fontSize:13,color:'#888',marginBottom:12,direction:'rtl'}}>אין איבר חופשי — כתוב את המשוואה המפושטת:</div>
        <div style={{display:'flex',alignItems:'center',gap:10,justifyContent:'center',direction:'ltr'}}>
          <input style={{width:200,padding:'10px 14px',border:'2.5px solid #9fa8da',borderRadius:10,
            fontSize:18,fontWeight:'bold',textAlign:'center',outline:'none',direction:'ltr',
            background:done?'#f5f5f5':'#fff'}}
            value={inp} onChange={e=>setInp(e.target.value)}
            onKeyDown={e=>e.key==='Enter'&&!done&&check()}
            disabled={done}/>
          {!done && <button className="btn btn-primary" onClick={check}>✓ אשר</button>}
        </div>
        {fb && <div className="feedback-err" style={{marginTop:8,textAlign:'center'}}>{fb}</div>}
      </div>);
  }

  return (
    <div>
      <div style={{fontSize:13,color:'#888',textAlign:'center',marginBottom:10,direction:'rtl'}}>
        פתח את הסוגריים ואסוף איברים — כתוב את המשוואה (עם האיבר החופשי עדיין בשמאל):
      </div>
      <div style={{display:'flex',alignItems:'center',gap:10,justifyContent:'center',direction:'ltr',marginTop:6}}>
        <input
          style={{width:240,padding:'10px 14px',border:'2.5px solid #9fa8da',borderRadius:10,
            fontSize:18,fontWeight:'bold',textAlign:'center',outline:'none',direction:'ltr',
            background:done?'#f5f5f5':'#fff'}}
          value={inp} onChange={e=>setInp(e.target.value)}
          onKeyDown={e=>e.key==='Enter'&&!done&&check()}
          disabled={done}
        />
        {!done && <button className="btn btn-primary" onClick={check}>✓ אשר</button>}
      </div>
      {fb && <div className="feedback-err" style={{marginTop:8,textAlign:'center'}}>{fb}</div>}
    </div>);
}

// the expanded linear equation "xCoeff·x + constant = c" (after SimplifyStep), solved in EqBox
function linSMEq(ex) {
  return `${ex.xCoeff}x${ex.constant?(ex.constant>0?'+':'')+ex.constant:''}=${ex.c}`;
}

// ══ ג — פתרון עם פירוק, קל (לינארי) ══════════
// Equation: (x+a)²−(x+b)²=c  →  formula: a²−b²  →  factor: (2x+a+b)(a-b)=c
function SubSection3G_Linear() {
  const [ex, setEx] = useState(()=>makeLinearSM());
  const [phase, setPhase] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [wrongPick, setWrongPick] = useState(null);
  const [abA, setAbA] = useState('');   // step 2: a = x + a, b = x + b (improve 2026-12-11: it was the same line typed twice)
  const [abB, setAbB] = useState('');
  const [factInp2, setFactInp2] = useState('');
  const [fb, setFb] = useState('');

  function reset() { setEx(makeLinearSM()); setPhase(0); setChosen(null); setWrongPick(null); setAbA(''); setAbB(''); setFactInp2(''); setFb(''); }

  const smOpts=[{k:'sq_plus',label:'a² + 2ab + b²'},{k:'sq_minus',label:'a² − 2ab + b²'},{k:'diff_sq',label:'a² − b²'}];

  function pickFormula(f) {
    if(f==='diff_sq'){setChosen(f);setWrongPick(null);setPhase(1);setFb('');}
    else{setWrongPick(f);setFb('✗ שימו לב: יש כאן ריבוע פחות ריבוע, בלי איבר אמצעי.');}
  }
  // Step 2: a and b of a² − b² are the two bracket expressions, in order
  function checkAB() {
    const is=(v,k)=>{const q=parseExpr(String(v).replace(/[()]/g,'').replace(/[−–]/g,'-'));return !!q&&q.xC===1&&q.kC===k;};
    const okA=is(abA,ex.a), okB=is(abB,ex.b);
    if(okA&&okB){setPhase(2);setFb('');}
    else if(is(abA,ex.b)&&is(abB,ex.a)) setFb('✗ הפוך: a הוא מה שבריבוע הראשון, b מה שבריבוע שאחרי המינוס');
    else setFb(!okA?'✗ a לא נכון: מה נמצא בתוך הריבוע הראשון?':'✗ b לא נכון: מה נמצא בתוך הריבוע השני?');
  }
  // Step 3: accept clean simplified factored form e.g. (2x+1)(9)=45
  function checkFactored2() {
    if(checkGLinear(factInp2,ex.a,ex.b)){setPhase(3);setFb('');}
    else setFb('✗ לא נכון — פשט את הביטויים בתוך הסוגריים');
  }

  const e1Str=ex.a>=0?`(x + ${ex.a})²`:`(x − ${Math.abs(ex.a)})²`;
  const e2Str=ex.b>=0?`(x + ${ex.b})²`:`(x − ${Math.abs(ex.b)})²`;
  const e1In=e1Str.slice(0,-1), e2In=e2Str.slice(0,-1);   // (x + 3) without the square
  return (
    <div>
      <div className="eq-card">
        <div className="phase-title">פתור את המשוואה:</div>
        <div className="eq-row" style={{fontSize:20,direction:'ltr'}}>
          <span>{e1Str}</span><span style={{color:'#555',margin:'0 6px'}}>−</span><span>{e2Str}</span>
          <span style={{color:'#c62828',margin:'0 6px'}}>=</span><span>{mn(ex.c)}</span>
        </div>
      </div>
      <div className="eq-card" style={{opacity:phase>0?0.5:1,pointerEvents:phase>0?'none':'auto'}}>
        <div className="phase-title">שלב 1 — למה הצד השמאל דומה?</div>
        <div style={{display:'flex',gap:10,flexWrap:'wrap',direction:'ltr',margin:'12px 0'}}>
          {smOpts.map(o=><button key={o.k} className={`btn-formula${chosen===o.k?' selected':''}${wrongPick===o.k?' wrong-pick':''}`}
            onClick={()=>!phase&&pickFormula(o.k)} style={{opacity:phase&&chosen!==o.k?0.45:1,fontSize:16}}>{o.label}</button>)}
        </div>
        {fb&&phase===0&&<div className="feedback-err" style={{marginTop:6}}>{fb}</div>}
      </div>
      {phase>=1&&(
        <div className="eq-card" style={{opacity:phase>1?0.5:1,pointerEvents:phase>1?'none':'auto'}}>
          <div className="phase-title">שלב 2 — מה a ומה b?</div>
          <div className="ea-hintline">בנוסחה <bdi dir="ltr">a² − b² = (a + b)(a − b)</bdi>, כל ריבוע הוא ביטוי שלם בתוך סוגריים.</div>
          <div className="ab-row" dir="ltr">
            <label>a =<input className="math-input" style={{width:96}} value={abA} onChange={e=>setAbA(e.target.value)} disabled={phase>1}/></label>
            <label>b =<input className="math-input" style={{width:96}} value={abB} onChange={e=>setAbB(e.target.value)} onKeyDown={e=>e.key==='Enter'&&phase===1&&checkAB()} disabled={phase>1}/></label>
            {phase===1&&<button className="btn btn-primary" onClick={checkAB}>✓ אשר</button>}
          </div>
          {fb&&phase===1&&<div className="feedback-err" style={{marginTop:8,textAlign:'center'}}>{fb}</div>}
          {phase>1&&<div className="ea-subst" dir="ltr">
            <span>[{e1In} + {e2In}]</span><span>·</span><span>[{e1In} − {e2In}]</span><span className="ea-eqs">=</span><span>{mn(ex.c)}</span>
          </div>}
        </div>)}
      {phase>=2&&(
        <div className="eq-card" style={{opacity:phase>2?0.5:1,pointerEvents:phase>2?'none':'auto'}}>
          <div className="phase-title">שלב 3 — פשט את הגורמים וכתוב את המשוואה בצורה מסודרת:</div>
          <div style={{fontSize:12,color:'#888',textAlign:'center',marginBottom:6,direction:'rtl'}}>
            אסוף איברים דומים בתוך כל סוגריים
          </div>
          <div style={{display:'flex',alignItems:'center',gap:10,justifyContent:'center',direction:'ltr',marginTop:6}}>
            <input style={{width:260,padding:'10px 14px',border:'2.5px solid #9fa8da',borderRadius:10,
              fontSize:17,fontWeight:'bold',textAlign:'center',outline:'none',direction:'ltr',
              background:phase>2?'#f5f5f5':'#fff'}}
              value={factInp2} onChange={e=>setFactInp2(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&phase===2&&checkFactored2()}
              disabled={phase>2}/>
            {phase===2&&<button className="btn btn-primary" onClick={checkFactored2}>✓ אשר</button>}
          </div>
          {fb&&phase===2&&<div className="feedback-err" style={{marginTop:8,textAlign:'center'}}>{fb}</div>}
        </div>)}
      {phase>=3&&(
        <div className="eq-card" style={{opacity:phase>3?0.5:1,pointerEvents:phase>3?'none':'auto'}}>
          <div className="phase-title">שלב 4 — פתח סוגריים וכתוב את המשוואה המלאה:</div>
          <SimplifyStep xCoeff={ex.xCoeff} constant={ex.constant} rhs={ex.c} onDone={()=>setPhase(4)}/>
        </div>)}
      {phase>=4&&(
        <div className="eq-card">
          <div className="phase-title">שלב 5 — פתור ל-x:</div>
          <EqBox equation={linSMEq(ex)} bare tone="topic" onSolved={r=>{if(r.kind==='value'){setPhase(6);setFb('');}}}/>
        </div>)}
      {phase===6&&(<><div className="success-banner">✅ נכון! <bdi dir="ltr">x = {mn(ex.x)}</bdi></div>
        <div style={{textAlign:'center',marginTop:14}}><button className="btn btn-new" onClick={reset}>תרגיל חדש ↺</button></div></>)}
    </div>);
}

// ══ ג — פתרון עם פירוק, קשה (ריבועי) ═════════
// Equation: (x+a)²−b²=0  →  formula: a²−b²  →  factor: (x+a+b)(x+a-b)=0
function SubSection3G_Quad() {
  const [ex, setEx] = useState(()=>makeQuadSM(1));
  const [phase, setPhase] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [wrongPick, setWrongPick] = useState(null);
  const [factInp, setFactInp] = useState('');
  const [s1, setS1] = useState(''); const [s2, setS2] = useState('');
  const [fb, setFb] = useState('');

  function reset() { setEx(makeQuadSM(1)); setPhase(0); setChosen(null); setWrongPick(null); setFactInp(''); setS1(''); setS2(''); setFb(''); }

  const smOpts=[{k:'sq_plus',label:'a² + 2ab + b²'},{k:'sq_minus',label:'a² − 2ab + b²'},{k:'diff_sq',label:'a² − b²'}];

  function pickFormula(f) {
    if(f==='diff_sq'){setChosen(f);setWrongPick(null);setPhase(1);setFb('');}
    else{setWrongPick(f);setFb('✗ שימו לב: יש כאן ריבוע פחות ריבוע, בלי איבר אמצעי.');}
  }
  function checkFactored() {
    if(checkGQuad(factInp,ex.a,ex.b)){setPhase(2);setFb('');}
    else setFb('✗ לא נכון. כאן '+iso('a = '+(ex.a>=0?`(x + ${ex.a})`:`(x − ${Math.abs(ex.a)})`))+' ו־'+iso('b = '+ex.b)+', ולפי הנוסחה: '+iso('(a + b)(a − b) = 0')+'.');
  }
  function checkSols() {
    const v1=numOf(s1),v2=numOf(s2);
    if(isNaN(v1)||isNaN(v2)){setFb('✗ הכנס שני מספרים');return;}
    if((v1===ex.x1&&v2===ex.x2)||(v1===ex.x2&&v2===ex.x1)){setPhase(3);setFb('');}
    else setFb(solsFb(v1,v2,[ex.x2,ex.x1]));
  }

  const eqDisp=ex.a>=0?`(x + ${ex.a})² − ${ex.b}² = 0`:`(x − ${Math.abs(ex.a)})² − ${ex.b}² = 0`;
  return (
    <div>
      <div className="eq-card">
        <div className="phase-title">פתור את המשוואה:</div>
        <div className="eq-row" style={{fontSize:22,direction:'ltr'}}>{eqDisp}</div>
      </div>
      <div className="eq-card" style={{opacity:phase>0?0.5:1,pointerEvents:phase>0?'none':'auto'}}>
        <div className="phase-title">שלב 1 — למה הצד השמאל דומה?</div>
        <div style={{display:'flex',gap:10,flexWrap:'wrap',direction:'ltr',margin:'12px 0'}}>
          {smOpts.map(o=><button key={o.k} className={`btn-formula${chosen===o.k?' selected':''}${wrongPick===o.k?' wrong-pick':''}`}
            onClick={()=>!phase&&pickFormula(o.k)} style={{opacity:phase&&chosen!==o.k?0.45:1,fontSize:16}}>{o.label}</button>)}
        </div>
        {fb&&phase===0&&<div className="feedback-err" style={{marginTop:6}}>{fb}</div>}
      </div>
      {phase>=1&&(
        <div className="eq-card" style={{opacity:phase>1?0.5:1,pointerEvents:phase>1?'none':'auto'}}>
          <div className="phase-title">שלב 2 — פרק לגורמים וכתוב את המשוואה:</div>
          <div className="ea-hintline">לפי <bdi dir="ltr">a² − b² = (a + b)(a − b)</bdi>: מה כאן a ומה b?</div>
          <div style={{display:'flex',alignItems:'center',gap:10,justifyContent:'center',direction:'ltr',marginTop:10}}>
            <input style={{width:260,padding:'10px 14px',border:'2.5px solid #9fa8da',borderRadius:10,
              fontSize:17,fontWeight:'bold',textAlign:'center',outline:'none',direction:'ltr',
              background:phase>1?'#f5f5f5':'#fff'}}
              value={factInp} onChange={e=>setFactInp(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&phase===1&&checkFactored()}
              disabled={phase>1}/>
            {phase===1&&<button className="btn btn-primary" onClick={checkFactored}>✓ אשר</button>}
          </div>
          {fb&&phase===1&&<div className="feedback-err" style={{marginTop:8,textAlign:'center'}}>{fb}</div>}
        </div>)}
      {phase>=2&&(
        <div className="eq-card">
          <div className="phase-title">שלב 3 — מצא את שני הפתרונות:</div>
          <div className="ea-hintline">מכפלה שווה 0 כשאחד הגורמים שווה 0: כל סוגריים שווים 0.</div>
          <div className="input-row" style={{justifyContent:'center',direction:'ltr'}}>
            <label>x₁ =</label>
            <input className="math-input" value={s1} onChange={e=>setS1(e.target.value)} disabled={phase>2}/>
            <label>x₂ =</label>
            <input className="math-input" value={s2} onChange={e=>setS2(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&checkSols()} disabled={phase>2}/>
            {phase===2&&<button className="btn btn-success" onClick={checkSols}>✓ בדוק</button>}
          </div>
          {fb&&phase===2&&<div className="feedback-err" style={{marginTop:6,textAlign:'center'}}>{fb}</div>}
        </div>)}
      {phase===3&&(<><div className="success-banner">✅ נכון! <bdi dir="ltr">x₁ = {mn(ex.x1)}, x₂ = {mn(ex.x2)}</bdi></div>
        <div style={{textAlign:'center',marginTop:14}}><button className="btn btn-new" onClick={reset}>תרגיל חדש ↺</button></div></>)}
    </div>);
}

function SubSection3G({ level }) {
  if(level===1) return React.createElement(SubSection3G_Linear, {key:'g-lin'});
  return React.createElement(SubSection3G_Quad, {key:'g-quad'});
}

// ══ ד — פתרון עם פיתוח, קל (לינארי) ══════════
// Equation: (x+a)²−(x+b)²=c  →  expand each  →  write full simplified equation  →  solve
function SubSection3E_Linear() {
  const [ex, setEx] = useState(()=>makeLinearSM());
  const [phase, setPhase] = useState(0);
  const [ch1, setCh1] = useState(null); const [wp1, setWp1] = useState(null);
  const [ch2, setCh2] = useState(null); const [wp2, setWp2] = useState(null);
  const [sq1, setSq1] = useState('');   // step 3: each square expanded on its own (improve 2026-12-11)
  const [sq2, setSq2] = useState('');
  const [fb, setFb] = useState('');

  function reset() {
    setEx(makeLinearSM()); setPhase(0);
    setCh1(null); setWp1(null); setCh2(null); setWp2(null);
    setSq1(''); setSq2(''); setFb('');
  }
  const et1=ex.a>=0?'sq_plus':'sq_minus', et2=ex.b>=0?'sq_plus':'sq_minus';
  function pickF1(f){ if(f===et1){setCh1(f);setWp1(null);setPhase(1);setFb('');}else{setWp1(f);setFb('✗ לא נכון');} }
  function pickF2(f){ if(f===et2){setCh2(f);setWp2(null);setPhase(2);setFb('');}else{setWp2(f);setFb('✗ לא נכון');} }
  function checkSquares() {
    const ok=(v,k)=>{const q=parseExpr2(v);return !!q&&q.x2C===1&&q.xC===2*k&&q.kC===k*k;};
    const o1=ok(sq1,ex.a), o2=ok(sq2,ex.b);
    if(o1&&o2){setPhase(3);setFb('');return;}
    const iso=(t)=>'\u2066'+t+'\u2069';   // keeps the math left-to-right inside the Hebrew message
    const bad=!o1?{v:sq1,k:ex.a,s:iso(e1Str)}:{v:sq2,k:ex.b,s:iso(e2Str)};
    const q=parseExpr2(bad.v);
    setFb(q&&q.x2C===1&&q.xC===0&&q.kC===bad.k*bad.k
      ?`✗ ${bad.s} לא נכון: חסר האיבר האמצעי 2ab`
      :`✗ הפיתוח של ${bad.s} לא נכון — בדוק לפי הנוסחה`);
  }

  const e1Str=ex.a>=0?`(x + ${ex.a})²`:`(x − ${Math.abs(ex.a)})²`;
  const e2Str=ex.b>=0?`(x + ${ex.b})²`:`(x − ${Math.abs(ex.b)})²`;
  const smOpts=[{k:'sq_plus',label:'a² + 2ab + b²'},{k:'sq_minus',label:'a² − 2ab + b²'},{k:'diff_sq',label:'a² − b²'}];
  const tri=(k)=>`x² ${k>0?'+':'−'} ${2*Math.abs(k)}x + ${k*k}`;   // (x + k)² expanded

  return (
    <div>
      <div className="eq-card">
        <div className="phase-title">פתור את המשוואה:</div>
        <div className="eq-row" style={{fontSize:20,direction:'ltr'}}>
          <span>{e1Str}</span><span style={{color:'#555',margin:'0 6px'}}>−</span><span>{e2Str}</span>
          <span style={{color:'#c62828',margin:'0 6px'}}>=</span><span>{mn(ex.c)}</span>
        </div>
      </div>
      <div className="eq-card" style={{opacity:phase>0?0.5:1,pointerEvents:phase>0?'none':'auto'}}>
        <div className="phase-title">שלב 1 — <bdi dir="ltr">{e1Str}</bdi> דומה ל...?</div>
        <div style={{display:'flex',gap:10,flexWrap:'wrap',direction:'ltr',margin:'12px 0'}}>
          {smOpts.map(o=><button key={o.k} className={`btn-formula${ch1===o.k?' selected':''}${wp1===o.k?' wrong-pick':''}`}
            onClick={()=>!phase&&pickF1(o.k)} style={{opacity:phase&&ch1!==o.k?0.45:1,fontSize:16}}>{o.label}</button>)}
        </div>
        {fb&&phase===0&&<div className="feedback-err" style={{marginTop:6}}>{fb}</div>}
      </div>
      {phase>=1&&(
        <div className="eq-card" style={{opacity:phase>1?0.5:1,pointerEvents:phase>1?'none':'auto'}}>
          <div className="phase-title">שלב 2 — <bdi dir="ltr">{e2Str}</bdi> דומה ל...?</div>
          <div style={{display:'flex',gap:10,flexWrap:'wrap',direction:'ltr',margin:'12px 0'}}>
            {smOpts.map(o=><button key={o.k} className={`btn-formula${ch2===o.k?' selected':''}${wp2===o.k?' wrong-pick':''}`}
              onClick={()=>phase===1&&pickF2(o.k)} style={{opacity:phase>1&&ch2!==o.k?0.45:1,fontSize:16}}>{o.label}</button>)}
          </div>
          {fb&&phase===1&&<div className="feedback-err" style={{marginTop:6}}>{fb}</div>}
        </div>)}
      {phase>=2&&(
        <div className="eq-card" style={{opacity:phase>2?0.5:1,pointerEvents:phase>2?'none':'auto'}}>
          <div className="phase-title">שלב 3 — פתח כל ריבוע לפי הנוסחה:</div>
          <div className="ea-sqrows" dir="ltr">
            <label><span>{e1Str} =</span><input className="math-input" value={sq1} onChange={e=>setSq1(e.target.value)} disabled={phase>2}/></label>
            <label><span>{e2Str} =</span><input className="math-input" value={sq2} onChange={e=>setSq2(e.target.value)} onKeyDown={e=>e.key==='Enter'&&phase===2&&checkSquares()} disabled={phase>2}/></label>
          </div>
          {phase===2&&<div style={{textAlign:'center',marginTop:12}}><button className="btn btn-primary" onClick={checkSquares}>✓ אשר</button></div>}
          {fb&&phase===2&&<div className="feedback-err" style={{marginTop:8,textAlign:'center'}}>{fb}</div>}
        </div>)}
      {phase>=3&&(
        <div className="eq-card" style={{opacity:phase>3?0.5:1,pointerEvents:phase>3?'none':'auto'}}>
          <div className="phase-title">שלב 4 — פתח סוגריים וכתוב את המשוואה המלאה:</div>
          <div className="ea-subst" dir="ltr"><span>({tri(ex.a)})</span><span>−</span><span>({tri(ex.b)})</span><span className="ea-eqs">=</span><span>{mn(ex.c)}</span></div>
          <SimplifyStep xCoeff={ex.xCoeff} constant={ex.constant} rhs={ex.c} minusOf={[ex.a,ex.b]} onDone={()=>setPhase(4)}/>
        </div>)}
      {phase>=4&&(
        <div className="eq-card">
          <div className="phase-title">שלב 5 — פתור ל-x:</div>
          <EqBox equation={linSMEq(ex)} bare tone="topic" onSolved={r=>{if(r.kind==='value'){setPhase(6);setFb('');}}}/>
        </div>)}
      {phase===6&&(<><div className="success-banner">✅ נכון! <bdi dir="ltr">x = {mn(ex.x)}</bdi></div>
        <div style={{textAlign:'center',marginTop:14}}><button className="btn btn-new" onClick={reset}>תרגיל חדש ↺</button></div></>)}
    </div>);
}

// ══ ד — פתרון עם פיתוח, קשה (ריבועי) ═════════
// Equation: (x+a)²−b²=0  →  identify formula  →  write expanded quadratic  →  solve
function SubSection3E_Quad() {
  const [ex, setEx] = useState(()=>makeQuadSM(1));
  const [phase, setPhase] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [wrongPick, setWrongPick] = useState(null);
  const [exprInp, setExprInp] = useState('');
  const [s1, setS1] = useState(''); const [s2, setS2] = useState('');
  const [fb, setFb] = useState('');

  function reset() {
    setEx(makeQuadSM(1)); setPhase(0); setChosen(null); setWrongPick(null);
    setExprInp(''); setS1(''); setS2(''); setFb('');
  }
  const expType = ex.a>=0?'sq_plus':'sq_minus';
  const smOpts=[{k:'sq_plus',label:'a² + 2ab + b²'},{k:'sq_minus',label:'a² − 2ab + b²'},{k:'diff_sq',label:'a² − b²'}];
  function pickFormula(f) {
    if(f===expType){setChosen(f);setWrongPick(null);setPhase(1);setFb('');}
    else{setWrongPick(f);setFb('✗ לא נכון — שים לב לסימן בתוך הסוגריים');}
  }
  function checkExpr() {
    if(checkEQuad(exprInp,ex.a,ex.b)){setPhase(2);setFb('');}
    else setFb('✗ לא נכון — בדוק את הפיתוח. ניתן להשתמש ב-x^2 או x²');
  }
  function checkSols() {
    const v1=numOf(s1),v2=numOf(s2);
    if(isNaN(v1)||isNaN(v2)){setFb('✗ הכנס שני מספרים');return;}
    if((v1===ex.x1&&v2===ex.x2)||(v1===ex.x2&&v2===ex.x1)){setPhase(3);setFb('');}
    else setFb(solsFb(v1,v2,[ex.x2,ex.x1]));
  }

  const eqDisp=ex.a>=0?`(x + ${ex.a})² − ${ex.b}² = 0`:`(x − ${Math.abs(ex.a)})² − ${ex.b}² = 0`;
  const sqStr=ex.a>=0?`(x + ${ex.a})²`:`(x − ${Math.abs(ex.a)})²`;
  return (
    <div>
      <div className="eq-card">
        <div className="phase-title">פתור את המשוואה:</div>
        <div className="eq-row" style={{fontSize:22,direction:'ltr'}}>{eqDisp}</div>
      </div>
      <div className="eq-card" style={{opacity:phase>0?0.5:1,pointerEvents:phase>0?'none':'auto'}}>
        <div className="phase-title">שלב 1 — <bdi dir="ltr">{sqStr}</bdi> דומה ל...?</div>
        <div style={{display:'flex',gap:10,flexWrap:'wrap',direction:'ltr',margin:'12px 0'}}>
          {smOpts.map(o=><button key={o.k} className={`btn-formula${chosen===o.k?' selected':''}${wrongPick===o.k?' wrong-pick':''}`}
            onClick={()=>!phase&&pickFormula(o.k)} style={{opacity:phase&&chosen!==o.k?0.45:1,fontSize:16}}>{o.label}</button>)}
        </div>
        {fb&&phase===0&&<div className="feedback-err" style={{marginTop:6}}>{fb}</div>}
      </div>
      {phase>=1&&(
        <div className="eq-card" style={{opacity:phase>1?0.5:1,pointerEvents:phase>1?'none':'auto'}}>
          <div className="phase-title">שלב 2 — כתוב את כל המשוואה לאחר פיתוח (צד שמאל):</div>
          <div style={{fontSize:12,color:'#888',textAlign:'center',marginBottom:8}}>ניתן להשתמש ב-x² או x^2</div>
          <div style={{display:'flex',alignItems:'center',gap:10,justifyContent:'center',direction:'ltr',marginTop:6}}>
            <input style={{width:260,padding:'10px 14px',border:'2.5px solid #9fa8da',borderRadius:10,
              fontSize:17,fontWeight:'bold',textAlign:'center',outline:'none',direction:'ltr',
              background:phase>1?'#f5f5f5':'#fff'}}
              value={exprInp} onChange={e=>setExprInp(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&phase===1&&checkExpr()}
              disabled={phase>1}/>
            <span style={{fontWeight:'bold',fontSize:18,color:'#c62828'}}> = 0</span>
            {phase===1&&<button className="btn btn-primary" onClick={checkExpr}>✓ אשר</button>}
          </div>
          {fb&&phase===1&&<div className="feedback-err" style={{marginTop:8,textAlign:'center'}}>{fb}</div>}
        </div>)}
      {phase>=2&&(
        <div className="eq-card">
          <div className="phase-title">שלב 3 — מצא את שני הפתרונות:</div>
          <div className="input-row" style={{justifyContent:'center',direction:'ltr'}}>
            <label>x₁ =</label>
            <input className="math-input" value={s1} onChange={e=>setS1(e.target.value)} disabled={phase>2}/>
            <label>x₂ =</label>
            <input className="math-input" value={s2} onChange={e=>setS2(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&checkSols()} disabled={phase>2}/>
            {phase===2&&<button className="btn btn-success" onClick={checkSols}>✓ בדוק</button>}
          </div>
          {fb&&phase===2&&<div className="feedback-err" style={{marginTop:6,textAlign:'center'}}>{fb}</div>}
        </div>)}
      {phase===3&&(<><div className="success-banner">✅ נכון! <bdi dir="ltr">x₁ = {mn(ex.x1)}, x₂ = {mn(ex.x2)}</bdi></div>
        <div style={{textAlign:'center',marginTop:14}}><button className="btn btn-new" onClick={reset}>תרגיל חדש ↺</button></div></>)}
    </div>);
}

function SubSection3E({ level }) {
  if(level===1) return React.createElement(SubSection3E_Linear, {key:'e-lin'});
  return React.createElement(SubSection3E_Quad, {key:'e-quad'});
}

// ══ Section 3 wrapper: removed (board #176). The old chapter "6 — כפל מקוצר" was split: expansion → ch. 1
//    "מקרים מיוחדים", factoring + mixed → ch. 2, solving → ch. 6 "הכל יחד" (wrappers after END ORIGINAL) ══

// ═══════════════════════════════════════════════
//  SECTION 4 — גורם משותף
// ═══════════════════════════════════════════════

function Section4() {
  const [level, setLevel] = useState(2);
  const [ex, setEx] = useState(()=>makeCommonFactor(2));
  const [phase, setPhase] = useState(0);
  const [gcfInp, setGcfInp] = useState('');
  const [factInp, setFactInp] = useState('');
  const [s1, setS1] = useState('');
  const [s2, setS2] = useState('');
  const [fb, setFb] = useState('');
  const [fbType, setFbType] = useState('err'); // 'err' | 'warn'

  function reset(l) {
    const lv=l||level; const e=makeCommonFactor(lv);
    setEx(e); setPhase(0); setGcfInp(''); setFactInp(''); setS1(''); setS2(''); setFb(''); setFbType('err');
  }

  function checkGCF() {
    const s=gcfInp.replace(/\s/g,'');
    const expected=ex.gcf===1?'x':`${ex.gcf}x`;
    if(s===expected){setPhase(1);setFb('');setFbType('err');}
    else {
      const m=s.match(/^(\d+)x$/);
      const n=m?parseInt(m[1]):(s==='x'?1:null);
      if(n&&n>0&&n<ex.gcf&&ex.gcf%n===0){
        setFbType('warn');
        setFb('✓ נכון, אבל קיים גורם משותף גדול יותר — נסה שוב');
      } else {
        setFbType('err');
        setFb('✗ לא נכון — נסה שוב');
      }
    }
  }

  function checkFactored() {
    if(checkFactoredCF(factInp,ex.gcf,ex.qA,ex.qB)){setPhase(2);setFb('');}
    else setFb('✗ לא נכון — בדוק את הגורם ואת הסוגריים');
  }

  function checkSols() {
    const v1=numOf(s1), v2=numOf(s2);
    if(isNaN(v1)||isNaN(v2)){setFb('✗ הכנס שני מספרים');return;}
    if((v1===0&&v2===ex.sol2)||(v1===ex.sol2&&v2===0)){setPhase(3);setFb('');}
    else setFb(solsFb(v1,v2,[Math.min(0,ex.sol2),Math.max(0,ex.sol2)]));
  }

  const {A, B, gcf} = ex;
  const aStr = A===1?'x²':`${A}x²`;
  const bStr = B>=0?`+ ${B}x`:`− ${Math.abs(B)}x`;
  const eqStr = `${aStr} ${bStr} = 0`;

  return (
    <div className="section-wrapper">
      <div className="section-title">תת-פרק 4 — גורם משותף</div>
      <div className="difficulty-row">
        <button className="btn btn-new" style={{marginRight:'auto'}} onClick={()=>reset()}>משוואה חדשה ↺</button>
      </div>

      <div className="eq-card">
        <div className="phase-title">המשוואה:</div>
        <div className="eq-row" style={{fontSize:26,direction:'ltr',fontWeight:'bold'}}>{eqStr}</div>
      </div>

      {/* שלב 1 — גורם משותף */}
      <div className="eq-card" style={{opacity:phase>0?0.5:1,pointerEvents:phase>0?'none':'auto'}}>
        <div className="phase-title">שלב 1 — מהו הגורם המשותף?</div>
        <div className="input-row" style={{justifyContent:'center'}}>
          <label>גורם משותף =</label>
          <input className="math-input" style={{width:90}} value={gcfInp}
            onChange={e=>setGcfInp(e.target.value)}
            onKeyDown={e=>e.key==='Enter'&&phase===0&&checkGCF()}
            disabled={phase>0}/>
          {phase===0&&<button className="btn btn-primary" onClick={checkGCF}>✓ אשר</button>}
        </div>
        {fb&&phase===0&&<div className={fbType==='warn'?'feedback-warn':'feedback-err'} style={{marginTop:6,textAlign:'center'}}>{fb}</div>}
      </div>

      {/* שלב 2 — ביטוי מפורק */}
      {phase>=1&&(
        <div className="eq-card" style={{opacity:phase>1?0.5:1,pointerEvents:phase>1?'none':'auto'}}>
          <div className="phase-title">שלב 2 — כתוב את המשוואה בצורה מפורקת:</div>
          <div style={{display:'flex',alignItems:'center',gap:10,justifyContent:'center',flexWrap:'wrap',direction:'ltr'}}>
            <input style={{width:200,padding:'10px 14px',border:'2.5px solid #9fa8da',borderRadius:10,
              fontSize:18,fontWeight:'bold',textAlign:'center',outline:'none',direction:'ltr',
              background:phase>1?'#f5f5f5':'#fff'}}
              value={factInp} onChange={e=>setFactInp(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&phase===1&&checkFactored()}
              disabled={phase>1}/>
            <span style={{fontSize:20,fontWeight:'bold',color:'#555'}}>=</span>
            <span style={{fontSize:20,fontWeight:'bold'}}>0</span>
            {phase===1&&<button className="btn btn-primary" onClick={checkFactored}>✓ אשר</button>}
          </div>
          {fb&&phase===1&&<div className="feedback-err" style={{marginTop:8,textAlign:'center'}}>{fb}</div>}
        </div>)}

      {/* שלב 3 — פתרונות */}
      {phase>=2&&(
        <div className="eq-card">
          <div className="phase-title">שלב 3 — מצא את הפתרונות:</div>
          <div className="input-row" style={{justifyContent:'center',direction:'ltr',marginTop:10}}>
            <label>x₁ =</label>
            <input className="math-input" value={s1} onChange={e=>setS1(e.target.value)}
              disabled={phase>2}/>
            <label>x₂ =</label>
            <input className="math-input" value={s2} onChange={e=>setS2(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&phase===2&&checkSols()}
              disabled={phase>2}/>
            {phase===2&&<button className="btn btn-success" onClick={checkSols}>✓ בדוק</button>}
          </div>
          {fb&&phase===2&&<div className="feedback-err" style={{marginTop:6,textAlign:'center'}}>{fb}</div>}
        </div>)}

      {phase===3&&(
        <><div className="success-banner">✅ נכון! <bdi dir="ltr">x₁ = 0, x₂ = {mn(ex.sol2)}</bdi></div>
          <div style={{textAlign:'center',marginTop:14}}>
            <button className="btn btn-new" onClick={()=>reset()}>משוואה חדשה ↺</button>
          </div>
        </>)}
    </div>);
}

// ═══════════════════════════════════════════════
//  SECTION 5 — הכל יחד
// ═══════════════════════════════════════════════

/*
  3 templates, one per level:
  A (level 1): (x+a)²/d  − c  =  (x²−a²)/d          → linear
  B (level 2): (x+a)²/d  − c  =  (x²−b²)/d  (b≠a)   → linear
  C (level 3): (x+a)²/d  + k·x = c                   → quadratic w/ gcf
*/
function makeCombinedEq(level) {
  if (level === 1) {
    // (x+a)²/d - c = (x²-a²)/d
    // After ×d: (x+a)² - cd = x²-a²  →  2ax = cd-2a²  →  x=(cd-2a²)/(2a)
    let a,d,c,x, tries=0;
    do {
      tries++; if(tries>400)break;
      a=randNonZero(-4,4); d=pick([2,3,4]); x=rand(-6,6);
      const cd=2*a*(x+a); if(cd%d!==0)continue;
      c=cd/d; if(c===0||Math.abs(c)>18)continue;
      break;
    } while(true);
    return { template:'A', a, d, c, solution:x, lhsFormula:a>=0?'sq_plus':'sq_minus',
      xCoeff:2*a, rhsVal:c*d-2*a*a };
  }
  if (level === 2) {
    // Algebraic denominator: x
    // Type D: (x+a)²/x = c   → after ×x: x²+(2a-c)x+a²=0
    // Type E: (x+a)(x-a)/x=c → after ×x: x²-cx-a²=0
    // improve 2026-12-11: generated (it was 11 fixed equations). Same two shapes, two different whole roots, x ≠ 0.
    // D: (x+a)²/x = c → x² + (2a−c)x + a² = 0 → the roots multiply to a², add to c − 2a
    // E: (x+a)(x−a)/x = c → x² − cx − a² = 0 → the roots multiply to −a², add to c
    const D = Math.random()<0.5;
    for(let t=0;t<500;t++){
      const a = D ? randNonZero(-6,6) : rand(2,6);
      if(D&&Math.abs(a)<2) continue;
      const P = D ? a*a : -a*a;
      const r1 = randNonZero(-18,18); if(P%r1!==0) continue;
      const r2 = P/r1; if(r1===r2||Math.abs(r2)>18) continue;
      const c = D ? r1+r2+2*a : r1+r2;
      if(c===0||Math.abs(c)>30) continue;
      const sols=[r1,r2].sort((u,v)=>u-v);
      return D ? {template:'D',a,c,solutions:sols,qA:1,qB:2*a-c,qC:a*a}
               : {template:'E',a,c,solutions:sols,qA:1,qB:-c,qC:-(a*a)};
    }
    return {template:'D',a:2,c:9,solutions:[1,4],qA:1,qB:-5,qC:4};
  }
  // level 3 — (x+a)²/d + k·x = c  where c=a²/d (ensures quadratic has root 0)
  // After ×d: (x+a)²+k·d·x = a²  →  x²+(2a+kd)x=0  →  x(x+(2a+kd))=0
  let a,k,d,c,r2, tries=0;
  do {
    tries++; if(tries>400)break;
    a=randNonZero(-4,4); d=pick([2,3,4]);
    if((a*a)%d!==0)continue;
    c=(a*a)/d;
    k=randNonZero(-4,4);
    r2=-(2*a+k*d);
    if(r2===0||Math.abs(r2)>14||Math.abs(c)>14)continue;
    break;
  } while(true);
  return { template:'C', a, k, d, c, solutions:[0,r2].sort((u,v)=>u-v),
    lhsFormula:a>=0?'sq_plus':'sq_minus', qXCoeff:2*a+k*d };
}

// ─── Section 5 component ─────────────────────────────────────────────────────
//  Level 1: numeric LCD, 4-step structured flow
//  Level 2: algebraic LCD (x), 5-step structured flow
//  Level 3: open-ended
// ─────────────────────────────────────────────────────────────────────────────
function Section5() {
  const [level, setLevel]     = useState(2);
  const [ex, setEx]           = useState(()=>makeCombinedEq(2));
  const [phase, setPhase]     = useState(0);
  const [lcmInp, setLcmInp]   = useState('');      // level 1 step 1
  const [steps, setSteps]     = useState([]);       // history of accepted steps
  const [stepInp, setStepInp] = useState('');       // shared free-text input
  const [fb, setFb]           = useState('');
  const [arranged, setArranged] = useState(null);  // level 2: EqBox's ax²+bx+c = 0 (as the student arranged it)
  const [cA, setCA] = useState('');  // level 2 step 4: coefficient a
  const [cB, setCB] = useState('');  // level 2 step 4: coefficient b
  const [cC, setCC] = useState('');  // level 2 step 4: coefficient c
  const [gcfInp,   setGcfInp]   = useState('');
  const [brackInp, setBrackInp] = useState('');
  const [s1, setS1] = useState('');
  const [s2, setS2] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [showInput, setShowInput] = useState(false);
  const [round, setRound] = useState(0);   // a new EqBox for each new equation (even the same one again)
  const [smSub, setSmSub] = useState('combo');   // board #176: the solving parts of the old ch. 6 are tabs here

  const isLinear = ex.template === 'A';
  const {a, d, c, template} = ex;
  const aSign   = a>=0 ? `+${a}` : `\u2212${Math.abs(a)}`;
  const sqLabel = `(x${aSign})\u00b2`;

  // ─── Math helpers ─────────────────────────────────────────────────────────

  function evalAt(expr, xv) {
    let s = String(expr||'').replace(/\s/g,'').replace(/\u2212/g,'-').replace(/\^2/g,'\u00b2');
    for(let i=0; i<8; i++) {
      const m = s.match(/\(([^()]+)\)\u00b2/);
      if(!m) break;
      const iv = evalAt(m[1], xv);
      if(isNaN(iv)) return NaN;
      s = s.slice(0,m.index) + `(${iv*iv})` + s.slice(m.index+m[0].length);
    }
    if(s.includes('NaN')) return NaN;
    // x in brackets first (so −x and x(x + 1) work for negative x too), then the hidden "·"
    s = s.replace(/x\u00b2/g, `(${xv*xv})`);
    s = s.replace(/x/g, `(${xv})`);
    s = s.replace(/\)\s*\(/g,')*(');  // (a)(b) → (a)*(b)
    s = s.replace(/(\d)\(/g,'$1*(');   // 4( → 4*(
    s = s.replace(/\)(\d)/g,')*$1');   // )4 → )*4
    try { return +new Function(`return (${s})`)(); } catch(e) { return NaN; }
  }

  // improve 2026-12-11: exact check at five points. The old one compared two points with 2% slack, so it took
  // x² + 16 = −25x for x² − 8x + 16 = −25x, and an identity like x² − 1 = x² − 1 (0 = 0 everywhere).
  // The typed line (left − right) must be the expected expression times one number k ≠ 0.
  function checkEquivNumerical(inp) {
    const s = inp.replace(/\s/g,'').replace(/\u2212/g,'-');
    const ei = s.indexOf('=');
    if(ei<0||s.indexOf('=',ei+1)>=0) return false;
    const L=s.slice(0,ei), R=s.slice(ei+1);
    const want = isLinear ? (t)=>ex.xCoeff*t-ex.rhsVal
      : (template==='D'||template==='E') ? (t)=>t*t+ex.qB*t+ex.qC
      : (t)=>t*t+ex.qXCoeff*t;
    const pts=[1,2,3,4,5,-1,-2,-3,6,-4,7,-5].filter(t=>Math.abs(want(t))>1e-9).slice(0,5);
    let k=null;
    for(const t of pts){
      const d=evalAt(L,t)-evalAt(R,t);
      if(!Number.isFinite(d)) return false;
      if(k===null){ k=d/want(t); if(Math.abs(k)<1e-9) return false; continue; }
      if(Math.abs(d-k*want(t))>1e-6*(1+Math.abs(d))) return false;
    }
    return true;
  }

  // improve2: the line is right except that (x + a)² was opened as x² + a² (the middle term 2ax is missing)
  function missingMiddle(inp) {
    if(template==='E') return false;
    const s = inp.replace(/\s/g,'').replace(/\u2212/g,'-');
    const ei = s.indexOf('=');
    if(ei<0||s.indexOf('=',ei+1)>=0) return false;
    const L=s.slice(0,ei), R=s.slice(ei+1);
    const base = isLinear ? (t)=>ex.xCoeff*t-ex.rhsVal
      : template==='D' ? (t)=>t*t+ex.qB*t+ex.qC
      : (t)=>t*t+ex.qXCoeff*t;
    const want=(t)=>base(t)-2*a*t;
    const pts=[1,2,3,4,5,-1,-2,-3,6,-4,7,-5].filter(t=>Math.abs(want(t))>1e-9).slice(0,5);
    let k=null;
    for(const t of pts){
      const dv=evalAt(L,t)-evalAt(R,t);
      if(!Number.isFinite(dv)) return false;
      if(k===null){ k=dv/want(t); if(Math.abs(k)<1e-9) return false; continue; }
      if(Math.abs(dv-k*want(t))>1e-6*(1+Math.abs(dv))) return false;
    }
    return true;
  }

  function checkEquivClean(inp) {
    const s=inp.replace(/\s/g,'').replace(/\u2212/g,'-');
    const ei=s.indexOf('=');
    if(ei<0) return false;
    if(isLinear) {
      const lp=parseExpr(s.slice(0,ei)), rp=parseExpr(s.slice(ei+1));
      if(!lp||!rp) return false;
      const netXC=lp.xC-rp.xC, netKC=rp.kC-lp.kC;
      if(netXC===0) return false;
      return netXC*ex.rhsVal === netKC*ex.xCoeff;
    }
    if(template==='D'||template==='E') {
      // check equivalent to qA·x²+qB·x+qC=0 (rhs=0 required for clean)
      const lp=parseExpr2(s.slice(0,ei)), rp=parseExpr2(s.slice(ei+1));
      if(!lp||!rp) return false;
      const nx2=lp.x2C-rp.x2C, nx=lp.xC-rp.xC, nk=lp.kC-rp.kC;
      if(nx2===0) return false;
      return nx===ex.qB*nx2 && nk===ex.qC*nx2;
    }
    // template C
    const lp=parseExpr2(s.slice(0,ei)), rp=parseExpr2(s.slice(ei+1));
    if(!lp||!rp) return false;
    const nx2=lp.x2C-rp.x2C, nx=lp.xC-rp.xC, nk=lp.kC-rp.kC;
    if(nx2===0) return false;
    return nk===0 && nx===ex.qXCoeff*nx2;
  }

  function isCleanStep(inp) {
    return !/[()²/^]/.test(inp.replace(/\s/g,''));   // "x^2" goes to the exact value check too
  }

  // ─── Reset ───────────────────────────────────────────────────────────────
  function reset(l) {
    const lv=l||level; setEx(makeCombinedEq(lv));
    setPhase(0); setLcmInp(''); setSteps([]); setStepInp(''); setFb(''); setRound(r=>r+1);
    setArranged(null); setGcfInp(''); setBrackInp('');
    setS1(''); setS2(''); setShowHint(false); setShowInput(false);
    setCA(''); setCB(''); setCC('');
  }

  // ─── Handlers ────────────────────────────────────────────────────────────
  function chkLCD() {
    if(numOf(lcmInp)===ex.d){ setPhase(1); setFb(''); }
    else setFb('✗ לא נכון — מה המכנה של השברים?');
  }

  function handleIdentify() { setPhase(1); setFb(''); }

  function submitStep(isPhase1) {
    const inp = stepInp.trim();
    if(!inp)               { setFb('✗ כתוב משוואה'); return; }
    if(!inp.includes('=')) { setFb('✗ חסר סימן שווה'); return; }
    const clean = isCleanStep(inp);
    const equiv = clean ? checkEquivClean(inp) : checkEquivNumerical(inp);
    if(!equiv) { setFb(!clean&&missingMiddle(inp)?'✗ בפיתוח של '+iso(sqLabel)+' חסר האיבר האמצעי 2ab.':'✗ לא נכון — בדוק את החישוב ונסה שוב'); return; }
    // Levels 1 and 3, step 2: always proceed to the EqBox step (phase 2) — never skip it
    if(isPhase1 && (level===1||level===3)) {
      setSteps(prev=>[...prev,{text:inp,clean:clean}]);
      setStepInp(''); setFb(''); setShowInput(false);
      setPhase(2);
      return;
    }
    if(clean) {
      setSteps(prev=>[...prev,{text:inp,clean:true}]);
      setStepInp(''); setFb('');
      setPhase(3);
    } else {
      setSteps(prev=>[...prev,{text:inp,clean:false}]);
      setStepInp('');
      setShowInput(false);
      setFb('');
      if(isPhase1) setPhase(2);
    }
  }

  function chkGCF() {
    if(gcfInp.replace(/\s/g,'').toLowerCase()==='x'){setPhase(4);setFb('');}
    else setFb('✗ הגורם המשותף הוא x');
  }
  function chkBrack() {
    if(numOf(brackInp)===ex.qXCoeff){setPhase(5);setFb('');}
    else setFb('✗ לא נכון — מה נשאר בסוגריים?');
  }
  function chkQuadSols() {
    const v1=numOf(s1), v2=numOf(s2);
    if(isNaN(v1)||isNaN(v2)){setFb('✗ הכנס שני מספרים');return;}
    const [q1,q2]=ex.solutions;
    if((v1===q1&&v2===q2)||(v1===q2&&v2===q1)){setPhase(99);setFb('');}
    else setFb(solsFb(v1,v2,ex.solutions));
  }
  // level 2: EqBox reached ax²+bx+c = 0 → it joins the steps list
  function onArranged(r) {
    if(r.kind!=='zero') return;
    setArranged(r);
    if(level===2) setSteps(prev=>[...prev,{text:r.text,clean:true}]);
    setFb(''); setPhase(3);
  }
  const sgn = (v)=>(v<0?'-':'+')+Math.abs(v);   // "+5" / "-5" for EqBox strings
  // level 2, step 1 (round 2): EqBox's "× x" cleared the denominator → it joins the steps list (like the typed step did)
  function onCleared(r) {
    if(r.kind!=='clear') return;
    setSteps(prev=>[...prev,{text:r.text,clean:false}]);
    setStepInp(''); setFb(''); setShowInput(false);
    setPhase(1);
  }
  // level 1: EqBox reached x = number
  function onLinearSolved(r) {
    if(r.kind==='value'){ setPhase(99); setFb(''); }
  }

  // ─── Display helpers ─────────────────────────────────────────────────────
  function EqDisplay() {
    if(template==='A') return (<>
      <Frac num={sqLabel} den={String(d)} big/>
      <span style={{color:'#555',margin:'0 6px'}}>{c<0?'+':'\u2212'}</span><span>{Math.abs(c)}</span>
      <span style={{color:'#c62828',margin:'0 8px'}}>=</span>
      <Frac num={`x\u00b2 \u2212 ${a*a}`} den={String(d)} big/>
    </>);
    if(template==='D') {
      // (x+a)²/x = c
      return (<>
        <Frac num={sqLabel} den="x" big/>
        <span style={{color:'#c62828',margin:'0 8px'}}>=</span>
        <span>{mn(ex.c)}</span>
      </>);
    }
    if(template==='E') {
      // (x+a)(x-a)/x = c
      const absA = Math.abs(ex.a);
      const plus  = `(x+${absA})`;
      const minus = `(x\u2212${absA})`;
      return (<>
        <Frac num={<span style={{direction:'ltr'}}>{plus}{minus}</span>} den="x" big/>
        <span style={{color:'#c62828',margin:'0 8px'}}>=</span>
        <span>{mn(ex.c)}</span>
      </>);
    }
    const kSign=ex.k>=0?'+':'\u2212';
    return (<>
      <Frac num={sqLabel} den={String(d)} big/>
      <span style={{color:'#555',margin:'0 6px'}}>{kSign}</span>
      <span>{Math.abs(ex.k)}x</span>
      <span style={{color:'#c62828',margin:'0 8px'}}>=</span>
      <span>{c}</span>
    </>);
  }

  function afterMultHint() {
    if(template==='A') return `(x${aSign})\u00b2 ${c<0?'+':'\u2212'} ${Math.abs(c*d)} = x\u00b2 \u2212 ${a*a}`;
    if(template==='D') return `(x${aSign})\u00b2 = ${ex.c}x`;
    if(template==='E') {
      const absA=Math.abs(ex.a);
      return `(x+${absA})(x\u2212${absA}) = ${ex.c}x`;
    }
    const kd=ex.k*d;
    return `(x${aSign})\u00b2 ${kd>=0?'+ '+kd:'\u2212 '+Math.abs(kd)}x = ${c*d}`;
  }

  // For level 2: after expand step hint
  function afterExpandHint() {
    if(template==='D') {
      const b2 = ex.qB, b3 = ex.qC;
      return `x\u00b2 ${b2>=0?'+ '+b2:'\u2212 '+Math.abs(b2)}x ${b3>=0?'+ '+b3:'\u2212 '+Math.abs(b3)} = 0`;
    }
    if(template==='E') {
      const b2 = ex.qB, b3 = ex.qC;
      return `x\u00b2 ${b2>=0?'+ '+b2:'\u2212 '+Math.abs(b2)}x ${b3>=0?'+ '+b3:'\u2212 '+Math.abs(b3)} = 0`;
    }
    return '';
  }

  // Level 2 step handlers
  function submitLv2Step(stepNum) {
    const inp = stepInp.trim();
    if(!inp) { setFb('✗ כתוב משוואה'); return; }
    if(!inp.includes('=')) { setFb('✗ חסר סימן שווה'); return; }
    const clean = isCleanStep(inp);
    const equiv = clean ? checkEquivClean(inp) : checkEquivNumerical(inp);
    if(!equiv) { setFb(!clean&&missingMiddle(inp)?'✗ בפיתוח של '+iso(sqLabel)+' חסר האיבר האמצעי 2ab.':'✗ לא נכון — בדוק את החישוב ונסה שוב'); return; }
    setSteps(prev=>[...prev,{text:inp,clean}]);
    setStepInp(''); setFb(''); setShowInput(false);
    setPhase(stepNum+1);
  }

  function chkLv2Coeffs() {
    const a2=parseInt(cA), b2=parseInt(cB), c2=parseInt(cC);
    if(isNaN(a2)||isNaN(b2)||isNaN(c2)) { setFb('✗ הכנס מספרים בכל השדות'); return; }
    // the expected coefficients, or those of the equation the student arranged in EqBox (e.g. −x² + 5x − 4 = 0)
    const own = arranged && a2===arranged.a && b2===arranged.b && c2===arranged.c;
    if((a2===ex.qA && b2===ex.qB && c2===ex.qC) || own) { setPhase(4); setFb(''); }
    else setFb('✗ לא נכון — בדוק את המקדמים');
  }

  function chkLv2Sols() {
    const v1=numOf(s1), v2=numOf(s2);
    if(isNaN(v1)||isNaN(v2)) { setFb('✗ הכנס שני מספרים'); return; }
    const [q1,q2]=ex.solutions;
    if((v1===q1&&v2===q2)||(v1===q2&&v2===q1)) { setPhase(99); setFb(''); }
    else setFb(solsFb(v1,v2,ex.solutions));
  }

  // improve 2026-12-11: one hint per level and step (the old ones said "גרור", "ב-undefined", and called
  // (x + a)(x − a) a square). Math pieces stay left-to-right inside the Hebrew line.
  const L = (t)=><bdi dir="ltr" className="ea-m">{t}</bdi>;
  const sqName = a>=0?'(a + b)² = a² + 2ab + b²':'(a − b)² = a² − 2ab + b²';
  const lcdHint = <>מסתכלים על המכנים של כל השברים: מהו המספר הקטן ביותר שמתחלק בכולם? בו כופלים את שני האגפים.</>;
  const sqHint = <>פותחים את {L(sqLabel)} לפי הנוסחה {L(sqName)}, ואת שאר האיברים מעתיקים כמו שהם.</>;
  const hints = {
    1: [lcdHint, sqHint,
        <>האיבר {L('x²')} נמצא בשני האגפים: מחסירים אותו משני האגפים, ואז מבודדים את {L('x')}.</>],
    2: [<>המכנה הוא {L('x')}: בכלי בוחרים את {L('x')} שליד ״כפל במכנה״ ולוחצים אישור.</>,
        template==='E'
          ? <>{L(`(x + ${Math.abs(a)})(x − ${Math.abs(a)})`)} הוא סכום כפול הפרש: {L('(a + b)(a − b) = a² − b²')}.</>
          : sqHint,
        <>מעבירים את כל האיברים לאגף אחד, כך שבאגף השני נשאר {L('0')}.</>,
        <>{L('a')} הוא המקדם של {L('x²')}, {L('b')} המקדם של {L('x')}, ו-{L('c')} המספר החופשי. הסימן שייך למקדם.</>,
        <>פותרים בנוסחת השורשים, או בפירוק לטרינום.</>],
    3: [lcdHint, sqHint,
        <>מעבירים את כל האיברים לאגף אחד. המספרים מתבטלים, ונשארת משוואה בלי מספר חופשי.</>,
        <>בשני האיברים יש {L('x')}: מוציאים אותו מחוץ לסוגריים.</>,
        <>בשני האיברים יש {L('x')}: מוציאים אותו מחוץ לסוגריים.</>,
        <>מכפלה שווה 0 כשאחד הגורמים שווה 0: {L('x = 0')}, או שמה שבסוגריים שווה 0.</>],
  };
  const curHint = hints[level][Math.min(phase, hints[level].length-1)];

  // Shared text input box — handler can be a boolean (for level 1 submitStep) or a function
  const inputBox = (handler) => {
    const onSubmit = typeof handler === 'function' ? handler : ()=>submitStep(handler);
    return (
    <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap',
      direction:'ltr',justifyContent:'center',marginTop:8}}>
      <input style={{width:300,padding:'9px 13px',border:'2px solid #9fa8da',
        borderRadius:9,fontSize:16,direction:'ltr',outline:'none',fontFamily:'monospace'}}
        value={stepInp} onChange={e=>setStepInp(e.target.value)}
        onKeyDown={e=>e.key==='Enter'&&onSubmit()}
        placeholder="כתוב משוואה..."/>
      <button className="btn btn-primary" onClick={onSubmit}>✓ אשר</button>
    </div>);
  };

  // Steps history box
  const stepsHistory = steps.length>0&&(
    <div className="steps-box">
      <div style={{fontSize:12,color:'#888',direction:'rtl',marginBottom:6}}>שלבי הפתרון שכתבת:</div>
      {steps.map((st,i)=>(
        <div key={i} style={{display:'flex',alignItems:'center',gap:10,padding:'5px 0',
          borderBottom:i<steps.length-1?'1px solid #e8eaf6':'none'}}>
          <span style={{fontSize:12,color:'#aaa',minWidth:22,textAlign:'right'}}>{i+1}.</span>
          <span style={{fontWeight:'bold',fontSize:16,direction:'ltr',fontFamily:'monospace',
            color:st.clean?'#2e7d32':'#1a237e'}}>{st.text.replace(/\^2/g,'²')}</span>
          {st.clean&&<span style={{fontSize:11,color:'#43a047',background:'#e8f5e9',
            padding:'2px 8px',borderRadius:6,marginRight:'auto',direction:'rtl'}}>נקי ✓</span>}
        </div>))}
    </div>);

  // Shared: GCF → brackets → two solutions (quadratic)
  const gcfPath = !isLinear&&(<>
    {phase>=3&&(
      <div className="eq-card" style={{opacity:phase>4?0.5:1}}>
        <div className="phase-title">שלב 4 — הוצא גורם משותף</div>
        {arranged&&arranged.a!==1&&<div style={{fontSize:13,color:'#555',direction:'rtl',marginBottom:6}}>
          מחלקים את שני האגפים ב-<bdi dir="ltr">{arranged.a}</bdi>:</div>}
        <div className="info-box" style={{marginBottom:8,direction:'ltr',textAlign:'center'}}>
          {`x² ${ex.qXCoeff<0?'−':'+'} ${Math.abs(ex.qXCoeff)}x = 0`}
        </div>
        <div className="input-row" style={{justifyContent:'center'}}>
          <label>גורם משותף =</label>
          <input className="math-input" value={gcfInp} onChange={e=>setGcfInp(e.target.value)}
            disabled={phase>3} onKeyDown={e=>e.key==='Enter'&&phase===3&&chkGCF()} placeholder="?"/>
          {phase===3&&<button className="btn btn-primary" onClick={chkGCF}>✓</button>}
        </div>
        {phase>=4&&(
          <div className="input-row" style={{marginTop:10,justifyContent:'center',alignItems:'center',direction:'ltr'}}>
            <label style={{fontWeight:'bold',direction:'ltr',whiteSpace:'nowrap'}}>x · ( x +</label>
            <input className="math-input" value={brackInp}
              onChange={e=>setBrackInp(e.target.value)} disabled={phase>4} placeholder="?"/>
            <span style={{fontWeight:'bold',fontSize:16}}>) = 0</span>
            {phase===4&&<button className="btn btn-primary" onClick={chkBrack}>✓</button>}
          </div>)}
        {fb&&(phase===3||phase===4)&&(
          <div className="feedback-err" style={{textAlign:'center',marginTop:6}}>{fb}</div>)}
      </div>)}
    {phase>=5&&(
      <div className="eq-card">
        <div className="phase-title">שלב 5 — מהם שני הפתרונות?</div>
        <div className="info-box" style={{marginBottom:8}}>
          <bdi dir="ltr">{`x · (x ${ex.qXCoeff<0?'−':'+'} ${Math.abs(ex.qXCoeff)}) = 0`}</bdi> &nbsp;&larr;&nbsp; כל גורם בנפרד שווה לאפס
        </div>
        <div className="input-row" style={{justifyContent:'center'}}>
          <label>x&#8321; =</label>
          <input className="math-input" value={s1} onChange={e=>setS1(e.target.value)} disabled={phase>5}/>
          <label>x&#8322; =</label>
          <input className="math-input" value={s2} onChange={e=>setS2(e.target.value)} disabled={phase>5}
            onKeyDown={e=>e.key==='Enter'&&phase===5&&chkQuadSols()}/>
          {phase===5&&<button className="btn btn-success" onClick={chkQuadSols}>✓ בדוק</button>}
        </div>
        {fb&&phase===5&&<div className="feedback-err" style={{textAlign:'center',marginTop:6}}>{fb}</div>}
      </div>)}
  </>);

  // ─── Render ──────────────────────────────────────────────────────────────
  if(smSub!=='combo') return (
    <div className="section-wrapper">
      <div className="section-title">תת-פרק 6 — הכל יחד</div>
      <FormulasRef/>
      <SolveTabs sub={smSub} onPick={setSmSub}/>
      <SolveSM key={smSub} kind={smSub}/>
    </div>);
  return (
    <div className="section-wrapper">
      <div className="section-title">תת-פרק 6 — הכל יחד</div>
      <div className="section-sub">שילוב: נעלם במכנה · נוסחאות כפל מקוצר · גורם משותף</div>
      <FormulasRef/>
      <SolveTabs sub={smSub} onPick={setSmSub}/>

      {/* Level + new equation (improve 2026-12-11: levels 1 and 3 had no way in) */}
      <div className="difficulty-row">
        {[[1,'מכנה מספרי'],[2,'מכנה x'],[3,'גורם משותף']].map(([k,l])=>(
          <button key={k} className={`diff-btn${level===k?' active':''}`} onClick={()=>{setLevel(k);reset(k);}}>{l}</button>))}
        <button className="btn btn-new" style={{marginRight:'auto'}} onClick={()=>reset()}>משוואה חדשה ↺</button>
      </div>

      {/* Equation display */}
      <div className="eq-card">
        <div style={{fontSize:13,fontWeight:'bold',color:'#3949ab',direction:'rtl',marginBottom:6}}>
          המשוואה לפתרון:
        </div>
        <div className="eq-row" style={{fontSize:21,direction:'ltr'}}><EqDisplay/></div>
      </div>

      {/* Hint */}
      <div style={{marginBottom:12,display:'flex',gap:10,alignItems:'flex-start',flexWrap:'wrap'}}>
        <button className="btn btn-hint" onClick={()=>setShowHint(h=>!h)}>
          {showHint?'הסתר רמז':'💡 רמז'}
        </button>
        {showHint&&(
          <div className="warn-box" style={{flex:1,marginTop:0,padding:'8px 14px',fontSize:13}}>
            {curHint}
          </div>)}
      </div>

      {/* ══════════════════════════════════════════════════
          LEVEL 1 — Structured 4-step flow
          ══════════════════════════════════════════════════ */}
      {(level===1||level===3)&&(<>

        {/* ── Step 1: Find LCD ── */}
        <div className="eq-card" style={{opacity:phase>0?0.5:1,pointerEvents:phase>0?'none':'auto'}}>
          <div className="phase-title">שלב 1 — מצא את המכנה המשותף וכפול בו</div>
          <div style={{fontSize:13,color:'#555',direction:'rtl',marginBottom:10}}>
            מה המכנה המשותף של כל השברים במשוואה? כפול בו את שני הצדדים.
          </div>
          <div className="input-row" style={{justifyContent:'center'}}>
            <label>מ״מ =</label>
            <input className="math-input" value={lcmInp}
              onChange={e=>setLcmInp(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&phase===0&&chkLCD()}
              disabled={phase>0}/>
            {phase===0&&<button className="btn btn-primary" onClick={chkLCD}>✓ אשר</button>}
          </div>
          {fb&&phase===0&&<div className="feedback-err" style={{textAlign:'center',marginTop:6}}>{fb}</div>}
          {phase>0&&(
            <div className="info-box" style={{marginTop:10,direction:'ltr',textAlign:'center',fontSize:15}}>
              <strong>{afterMultHint()}</strong>
            </div>)}
        </div>

        {/* ── Step 2: Apply formulas ── */}
        {phase>=1&&(
          <div className="eq-card" style={{opacity:phase>1?0.5:1,pointerEvents:phase>1?'none':'auto'}}>
            <div className="phase-title">שלב 2 — פתח סוגריים לפי נוסחאות כפל מקוצר</div>
            <div className="info-box" style={{marginBottom:10}}>
              <span style={{direction:'rtl',display:'block',marginBottom:4,fontSize:13}}>
                פתח כל ביטוי לפי הנוסחה המתאימה וכתוב את המשוואה (אין חובה לפשט):
              </span>
            </div>
            {phase===1&&(<>
              {inputBox(true)}
              {fb&&<div className={fb.startsWith('✗')?'feedback-err':'feedback-ok'}
                style={{marginTop:8,textAlign:'center'}}>{fb}</div>}
            </>)}
          </div>)}

        {/* ── Steps history ── */}
        {stepsHistory}

        {/* ── Step 3: arrange (and, level 1, solve) in EqBox ── */}
        {level===1&&phase>=2&&steps.length>0&&(
          <div className="eq-card">
            <div className="phase-title">שלב 3 — סדר ופתור את המשוואה</div>
            <EqBox key={'s5a-'+round} equation={eqbStart(steps[steps.length-1].text, `${ex.xCoeff}x=${ex.rhsVal}`)}
              bare tone="topic" onSolved={onLinearSolved}/>
          </div>)}
        {level===3&&phase>=2&&steps.length>0&&(
          <div className="eq-card" style={{opacity:phase>2?0.5:1,pointerEvents:phase>2?'none':'auto'}}>
            <div className="phase-title">שלב 3 — סדר את המשוואה</div>
            <EqBox key={'s5c-'+round} equation={eqbStart(steps[steps.length-1].text, `x²${sgn(ex.qXCoeff)}x=0`)}
              goal="zero" chips={['x²','x']} bare tone="topic" onSolved={onArranged}/>
          </div>)}

        {/* Level 3, steps 4–5: common factor → two solutions */}
        {level===3&&gcfPath}

      </>)}

      {/* ══════════════════════════════════════════════════
          LEVEL 2 — Algebraic denominator (x), 5-step flow
          ══════════════════════════════════════════════════ */}
      {level===2&&(<>

        {/* Step 1: Multiply by x */}
        <div className="eq-card" style={{opacity:phase>0?0.5:1,pointerEvents:phase>0?'none':'auto'}}>
          <div className="phase-title">שלב 1 — הכפל במכנה המשותף</div>
          <div style={{fontSize:13,color:'#555',direction:'rtl',marginBottom:10}}>
            המכנה הוא <strong>x</strong>. כפול את שני אגפי המשוואה ב-x:
          </div>
          {/* EqBox (round 2): "× x" clears the denominator; its solved line stays as the step's result */}
          <EqBox key={'s5x-'+round} equation={template==='D'?`(x${a>=0?'+':''}${a})²/x=${ex.c}`:`(x+${Math.abs(a)})(x-${Math.abs(a)})/x=${ex.c}`}
            goal="clear" cross={false} hint={false} bare tone="topic" onSolved={onCleared}/>
        </div>

        {/* Step 2: Expand using formulas */}
        {phase>=1&&(
          <div className="eq-card" style={{opacity:phase>1?0.5:1,pointerEvents:phase>1?'none':'auto'}}>
            <div className="phase-title">שלב 2 — פתח סוגריים לפי נוסחאות כפל מקוצר</div>
            <div style={{fontSize:13,color:'#555',direction:'rtl',marginBottom:10}}>
              פתח את הסוגריים בעזרת נוסחאות הכפל המקוצר:
            </div>
            {phase===1&&(<>
              {inputBox(()=>submitLv2Step(1))}
              {fb&&<div className="feedback-err" style={{marginTop:8,textAlign:'center'}}>{fb}</div>}
            </>)}
          </div>)}

        {/* Step 3: Rearrange to ax²+bx+c=0 in EqBox (starts from the expanded equation of step 2) */}
        {phase>=2&&steps[1]&&(
          <div className="eq-card" style={{opacity:phase>2?0.5:1,pointerEvents:phase>2?'none':'auto'}}>
            <div className="phase-title">שלב 3 — סדר את המשוואה</div>
            <EqBox equation={eqbStart(steps[1].text, template==='D'?`x²${sgn(2*a)}x+${a*a}=${ex.c}x`:`x²-${a*a}=${ex.c}x`)}
              goal="zero" chips={['x²','x']} bare tone="topic" onSolved={onArranged}/>
          </div>)}

        {/* Steps history */}
        {stepsHistory}

        {/* Step 4: Identify coefficients */}
        {phase>=3&&(
          <div className="eq-card" style={{opacity:phase>3?0.5:1,pointerEvents:phase>3?'none':'auto'}}>
            <div className="phase-title">שלב 4 — זהה את המקדמים</div>
            <div style={{fontSize:13,color:'#555',direction:'rtl',marginBottom:12}}>
              המשוואה הריבועית היא מסוג ax² + bx + c = 0. מה הם המקדמים?
            </div>
            <div style={{display:'flex',gap:16,alignItems:'center',justifyContent:'center',flexWrap:'wrap',direction:'ltr'}}>
              <label style={{fontWeight:'bold'}}>a =</label>
              <input className="math-input" value={cA} onChange={e=>setCA(e.target.value)} disabled={phase>3} style={{width:60}}/>
              <label style={{fontWeight:'bold'}}>b =</label>
              <input className="math-input" value={cB} onChange={e=>setCB(e.target.value)} disabled={phase>3} style={{width:60}}/>
              <label style={{fontWeight:'bold'}}>c =</label>
              <input className="math-input" value={cC} onChange={e=>setCC(e.target.value)} disabled={phase>3} style={{width:60}}
                onKeyDown={e=>e.key==='Enter'&&phase===3&&chkLv2Coeffs()}/>
              {phase===3&&<button className="btn btn-primary" onClick={chkLv2Coeffs}>✓ אשר</button>}
            </div>
            {fb&&phase===3&&<div className="feedback-err" style={{textAlign:'center',marginTop:8}}>{fb}</div>}
          </div>)}

        {/* Step 5: Solve */}
        {phase>=4&&(
          <div className="eq-card">
            <div className="phase-title">שלב 5 — פתור את המשוואה הריבועית</div>
            <div className="info-box" style={{direction:'ltr',textAlign:'center',marginBottom:12,fontSize:15}}>
              <strong>{afterExpandHint()}</strong>
            </div>
            <div className="input-row" style={{justifyContent:'center',direction:'ltr'}}>
              <label>x₁ =</label>
              <input className="math-input" value={s1} onChange={e=>setS1(e.target.value)} disabled={phase>4}/>
              <label>x₂ =</label>
              <input className="math-input" value={s2} onChange={e=>setS2(e.target.value)} disabled={phase>4}
                onKeyDown={e=>e.key==='Enter'&&phase===4&&chkLv2Sols()}/>
              {phase===4&&<button className="btn btn-success" onClick={chkLv2Sols}>✓ בדוק</button>}
            </div>
            {fb&&phase===4&&<div className="feedback-err" style={{textAlign:'center',marginTop:6}}>{fb}</div>}
          </div>)}

      </>)}

      {/* Done */}
      {phase===99&&(
        <>
          <div className="success-banner">
            ✅ <bdi dir="ltr">{isLinear ? `x = ${mn(ex.solution)}` : `x\u2081 = ${mn(ex.solutions[0])}, x\u2082 = ${mn(ex.solutions[1])}`}</bdi>
          </div>
          <div style={{textAlign:'center',marginTop:14}}>
            <button className="btn btn-new" onClick={()=>reset()}>משוואה חדשה ↺</button>
          </div>
        </>)}
    </div>);
}

// ─── App root ─────────────────────────────────
function App() {
  const [tab, setTab] = useState(6);
  const tabs = [
    { k:6, label:'1 — חוק הפילוג המורחב' },   // 6–8: from the "חדש" module (board #84)
    { k:7, label:'2 — פירוק לגורמים' },
    { k:8, label:'3 — שברים אלגבריים' },
    { k:1, label:'4 — לינארית עם מכנה' },
    { k:2, label:'5 — ריבועית עם מכנה' },
    { k:5, label:'6 — הכל יחד' },   // 'common factor' moved to the quadratic equations topic (c = 0); board #176: "6 — כפל מקוצר" was split into ch. 1, 2 and 6
  ];
  return (
    <div>
      <div className="top-nav">
        <h1>📐 משוואות מתקדמות</h1>
        {tabs.map(t=>(
          <button key={t.k} className={`nav-btn${tab===t.k?' active':''}`} onClick={()=>setTab(t.k)}>
            {t.label}
          </button>))}
      </div>
      {tab===1&&<GeoHost Base={Section1} list={MORE4}/>}
      {tab===2&&<GeoHost Base={Section2} list={MORE5}/>}
      {tab===4&&<Section4/>}
      {tab===5&&<Section5/>}
      {tab===6&&<NewChapter ch={shortMult} extra={CH1_EXTRA}/>}
      {tab===7&&<NewChapter ch={factoring} extra={CH2_EXTRA}/>}
      {tab===8&&<NewChapter ch={algFractions} extra={CH3_EXTRA}/>}
    </div>);
}


// ===== END ORIGINAL =====

/* ── Board #176 (Sulaiman, 2026-12-11): the old chapter "6 — כפל מקוצר" is split, its parts moved as they were
   (same generators, same checks, same texts):
   - expansion (its "ב — פיתוח")         → ch. 1, tab "מקרים מיוחדים": one part per formula, the same three levels
   - factoring + mixed ("א", "ג")         → ch. 2, two more sub-chapters
   - solving with factoring / expansion   → ch. 6 "הכל יחד", two more tabs ("ד", "ה"; the chapter had no such equations)
   The pieces (FormulasRef, SMExamples, SubSection3A/B/G/E) are the topic's own code above. */
const SC_PARTS = [{ k:'sq_plus', label:'(a+b)²' }, { k:'sq_minus', label:'(a−b)²' }, { k:'diff_sq', label:'(a+b)(a−b)' }];
const LEVELS3 = [[1,'קל'],[2,'בינוני'],[3,'קשה']];

/** makeExpansion(level) of one formula only: the same numbers, drawn until the formula is the wanted one */
function makeExpansionOf(level, type) {
  for(let i=0;i<500;i++){ const ex=makeExpansion(level); if(ex.type===type) return ex; }
  return makeExpansion(level);
}

function LevelRow({ level, onPick, levels=LEVELS3 }) {
  return (
    <div className="difficulty-row">
      {levels.map(([k,l])=>(
        <button key={k} className={`diff-btn${level===k?' active':''}`} onClick={()=>onPick(k)}>{l}</button>))}
    </div>);
}

// ch. 1 › מקרים מיוחדים: the formulas (with their proofs), the worked examples, then practice per formula
function SpecialCases() {
  const [part, setPart] = useState(0);
  const [level, setLevel] = useState(1);
  const k = SC_PARTS[part].k;
  return (
    <div className="ea-moved">
      <FormulasRef/>
      <SMExamples kind="bet"/>
      <div className="sub-tabs ea-parts" role="group" aria-label="הנוסחה לתרגול">
        {SC_PARTS.map((p,i)=>(
          <button key={p.k} className={`sub-tab${part===i?' active':''}`} onClick={()=>{setPart(i);setLevel(1);}}><bdi dir="ltr">{p.label}</bdi></button>))}
      </div>
      <LevelRow level={level} onPick={setLevel}/>
      <SubSection3B key={`${k}-${level}`} level={level} type={k}/>
    </div>);
}

// ch. 2 › factoring by the formulas, and the mixed practice (board #177: factoring only, the chapter's three kinds)
function FactorSM() {
  const [level, setLevel] = useState(1);
  return (
    <div className="ea-moved">
      <FormulasRef/>
      <SMExamples kind="alef"/>
      <LevelRow level={level} onPick={setLevel}/>
      <SubSection3A key={'a'+level} level={level}/>
    </div>);
}
function MixSM() {
  const [level, setLevel] = useState(1);
  return (
    <div className="ea-moved">
      <FormulasRef/>
      <LevelRow level={level} onPick={setLevel}/>
      <MixFactor key={'m'+level} level={level} makeFormula={makeFactoring}/>
    </div>);
}

const CH1_EXTRA = [{ id:'special', name:'מקרים מיוחדים', render:()=><SpecialCases/> }, { id:'more', name:'תרגול נוסף', render:()=><Ch1More/> }];
const CH2_EXTRA = [
  { id:'factor-sm', name:'פירוק בעזרת כפל מקוצר', before:'factor-which', render:()=><FactorSM/> },   // board #177: before "which method fits"
  { id:'mix-sm', name:'מעורב: פירוק לגורמים', render:()=><MixSM/> },
  { id:'more', name:'תרגול נוסף', render:()=><Ch2More/> },                                         // qtypes: last, so stored indexes stay valid
];
const CH3_EXTRA = [{ id:'more', name:'תרגול נוסף', render:()=><Ch3More/> }];                      // qtypes batch 3 (display patch at ch. 3's NewChapter)

// ch. 6 › the tabs: the chapter's own equations, and solving with factoring / expansion (from the old ch. 6)
const SOLVE_TABS = [{ k:'combo', label:'משוואות עם מכנה' }, { k:'gimel', label:'פתרון עם פירוק' }, { k:'dalet', label:'פתרון עם פיתוח' }, { k:'more', label:'תרגול נוסף' }];   // qtypes batch 4
function SolveTabs({ sub, onPick }) {
  return (
    <div className="sub-tabs">
      {SOLVE_TABS.map((t)=>(
        <button key={t.k} className={`sub-tab${sub===t.k?' active':''}`} onClick={()=>onPick(t.k)}>{t.label}</button>))}
    </div>);
}
// Section5 (inside ORIGINAL) draws <SolveSM kind={smSub}/> for every tab but 'combo': 'more' = the qtypes tab (MORE6 in
// ./more.jsx), the others the levels below. SolveSM has no hooks, so the two kinds never share hook state.
function SolveSM({ kind }) { return kind==='more' ? <Ch6More/> : <SolveLevels kind={kind}/>; }
function SolveLevels({ kind }) {
  const [level, setLevel] = useState(1);
  return (<>
    <LevelRow level={level} onPick={setLevel} levels={[[1,'לינארית'],[2,'ריבועית']]}/>
    {kind==='gimel' ? <SubSection3G key={`g-${level}`} level={level}/> : <SubSection3E key={`e-${level}`} level={level}/>}
  </>);
}

export default App;
