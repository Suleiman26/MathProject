'use client';
/* qtype qd-6-4-c "פתרון עם טעות" (chapter "דלתון", measures). Logic: ./wrong-diagonal.js */
import React from 'react';
import { oneDeck } from '../../equations-advanced/more-kit';
import { QdRun, Head } from './qd-ui';
import { heb } from './measures-ui';
import { CM } from './measures';
import { lineSteps } from './w1-ui';
import { TEXT, makeDeck } from './wrong-diagonal';

const deck = oneDeck(makeDeck);
const view = (it, st) => {
  const veil = it.veil(!!st[1]);
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: <Head text={it.text} fig={it.fig} h={it.h0} veil={veil} label={it.figLabel} />,
    steps: lineSteps(it, heb('האלכסון השני', CM), { veil }),
  };
};
export default function WrongDiagonal() { return <QdRun cls="qdw" makeDeck={deck} view={view} />; }
