'use client';
/* Screen parts of the quadratic-function types on the shared graph step (logic: ./graph-kit.js). Styles: src/styles/qt-pp-graph.css (ppg-).
   Xy: the question above "x =", "y =" boxes (the class makes its boxes read left to right). Eq: the equation of the card on its own line. */
import React from 'react';
import '@/styles/qt-pp-graph.css';
import { Glued } from './pp-ui';

export const Q = ({ t }) => <p className="srn-story ppk-q"><Glued text={t} /></p>;
export const Eq = ({ t }) => <p className="ppg-eq"><Glued text={`[[${t}]]`} /></p>;
export const Xy = ({ t }) => <p className="srn-ask ppg-xy"><Glued text={t} /></p>;
export const Ask = ({ t }) => <p className="srn-ask"><Glued text={t} /></p>;
export const Done = ({ t }) => <p className="srn-solved-ln"><Glued text={t} /></p>;
