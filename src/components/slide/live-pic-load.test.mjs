// node --test src/components/slide/live-pic-load.test.mjs
// The files of batch L1 load on the page before anything is drawn: no table may be built by drawing at that moment, and a new card is dealt on a tap.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const T = new URL('../../topics/', import.meta.url);
const FILES = ['quadrilaterals/types/fixed-string.js', 'quadrilaterals/types/top-side.js', 'quadrilaterals/types/roof.js', 'quadrilaterals/types/top-base.js', 'quadrilaterals/types/kite-tail.js', 'pythagoras/types/screen-size.js'];
const read = (u) => readFileSync(fileURLToPath(u), 'utf8');

test('no file draws at load: outside a function nothing calls the placer or the scene check', () => {
  for (const f of FILES) {
    const src = read(new URL(f, T)); assert.ok(!/sceneErrors/.test(src), `${f} checks scenes on the page`);
    for (const line of src.split('\n')) if (/^(for|if|while)\b/.test(line) || /^(export )?const \w+ = (?!\(|[\w$]+ =>)/.test(line)) assert.ok(!/\b(issues|layout|figure|tiltFig|rightFig|picOf|fitH|heightClear)\(/.test(line), `${f}: ${line.slice(0, 90)}`);
    assert.ok(!/^for\b/m.test(src) || !/\bissues\(/.test(src.split(/^for\b/m)[1].split(/^}/m)[0]), `${f} runs the placer in a loop at load`);
  }
});
test('load, deck and card are quick (very generous: the slow table took over a second)', async () => {
  await import(new URL('quadrilaterals/types/qd-kit.js', T)); await import('./live-pic.js');
  for (const f of FILES) {
    let t = performance.now(); const { makeDeck } = await import(new URL(f, T)); const load = performance.now() - t;
    t = performance.now(); const deal = makeDeck(); deal(); for (let i = 0; i < 40; i++) deal();
    const card = (performance.now() - t) / 41; assert.ok(load < 400 && card < 100, `${f}: load ${load.toFixed(0)} ms, a card ${card.toFixed(0)} ms`);
  }
});
test('the styles touch only the types of this piece', () => {
  const css = read(new URL('../../styles/qt-live-pic.css', import.meta.url)).replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, sel] of css.matchAll(/(?:^|[{}])\s*([^{}@]+)\{/g)) for (const one of sel.split(/,(?![^(]*\))/)) assert.ok(/qlp-/.test(one), one.trim());
});
