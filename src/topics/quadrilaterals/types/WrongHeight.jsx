'use client';
/* qtype qd-4-2-b "מצאו את הטעות" (chapter "מקבילית", measures). Logic: ./wrong-height.js */
import React from 'react';
import { oneDeck } from '../../equations-advanced/more-kit';
import { QdRun, Head } from './qd-ui';
import { heb } from './measures-ui';
import { CM2 } from './measures';
import { lineSteps } from './w1-ui';
import { TEXT, makeDeck } from './wrong-height';

const deck = oneDeck(makeDeck);
const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <Head text={it.text} fig={it.fig} h={it.h0} label={it.figLabel} />,
  steps: lineSteps(it, heb('השטח הנכון', CM2)),
});
export default function WrongHeight() { return <QdRun cls="qdw" makeDeck={deck} view={view} />; }
