'use client';
/* "מכפלות שלמות" (qtypes pr-4-3-f): a chip of tab "תרגול נוסף" in chapter "4. שורשים", group "ג. פעולות עם שורשים"
   (list ./more.jsx; link …&type=pr-4-3-f). Seven root tiles, □ · □: find 4 of the 6 pairs with a whole product.
   Frame: src/topics/statistics/more-run.jsx. Step: src/components/tiles/TileStep.jsx. Logic: ./whole-products.js. */
import React from 'react';
import StepRun from '@/topics/statistics/more-run';
import TileStep from '@/components/tiles/TileStep';
import { makeDeck, rules, stepText, families, lesson, TEXT } from './whole-products.js';

export default function WholeProducts() {
  return (
    <StepRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: null,
        steps: [{ kind: 'own', Comp: TileStep, props: { it, rules, text: stepText(it), foot: families(it) } }],
        lesson: lesson(it),
      })}
    />
  );
}
