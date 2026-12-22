'use client';
/* Screen parts shared by the quadrilaterals "measures" types (qtypes batch Q2). Logic: ./measures.js.
     heb(name, unit, say)  a number row with a Hebrew name over its box (like box() of ./qd-ui.jsx, which is for maths names);
                           name = text with [[maths]]; say = what is read aloud (default: the name without the brackets)
     Tip                   one quiet line above a step's card (the step's intro) */
import React from 'react';
import '@/styles/qt-qd-measures.css';
import { Glued } from './qd-ui';

export function heb(name, unit, say) {
  const el = [<span key="n" className="qdk-nm qdm-nm" dir="rtl"><Glued text={name} /></span>];
  el.toString = () => say || name.replace(/\[\[|\]\]/g, '');
  return { name: el, unit: <span className="qdk-he">{unit}</span> };
}
export const Tip = ({ text }) => <p className="qdm-tip"><Glued text={text} /></p>;
