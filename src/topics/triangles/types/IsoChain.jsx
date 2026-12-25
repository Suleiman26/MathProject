'use client';
/* qtype tri-3-6-a "שרשרת שווי שוקיים" (chapter 3, "הגדרות ותכונות"): the angles are typed on the drawing (board #241). Logic: ./iso-chain.js */
import React from 'react';
import { ChainRun, ChainText, fillStep } from './a6-kit';
import { TEXT, makeDeck } from './iso-chain';

const view = (it) => ({ title: TEXT.title, lesson: TEXT.lesson, head: <ChainText text={it.text} />, steps: [fillStep(TEXT.label, it)] });
export default function IsoChain() { return <ChainRun makeDeck={makeDeck} view={view} />; }
