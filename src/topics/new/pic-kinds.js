/* The kinds of drawn items in the "picture of a population" figure (fig type 'pics', figs-data.jsx) and in
   the mode practice of "מדדים סטטיסטיים" (chapters/data/central.js). Fixes board #105, widened to 20
   kinds by board #110 (Sulaiman 2026-11-28: "20 kinds of pictures, not only shirts").
   Plain JS (no React), so node tests can use it.
     colors: true  → the category is the item's colour (red, blue, green, yellow, violet); every item
                     carries the colour's first letter on a white badge, and the picture has a legend
     cats: {…}     → the categories are different drawings; { name, letter?, fill? }: a category drawn
                     only by colour (ice-cream flavours) has a letter and a fill, and gets a legend too */
import { COL, COLS } from './chapters/data/util.js';

export const PIC_KINDS = {
  // the category is a colour
  shirt: { colors: true },
  cap: { colors: true },
  car: { colors: true },
  balloon: { colors: true },
  umbrella: { colors: true },
  mug: { colors: true },
  book: { colors: true },
  pencil: { colors: true },
  kite: { colors: true },
  gift: { colors: true },
  house: { colors: true },
  fish: { colors: true },
  flower: { colors: true },
  // the category is a kind of thing
  shape: { cats: { circle: { name: 'עיגול' }, square: { name: 'ריבוע' }, triangle: { name: 'משולש' }, star: { name: 'כוכב' } } },
  fruit: { cats: { apple: { name: 'תפוח' }, banana: { name: 'בננה' }, grapes: { name: 'ענבים' }, watermelon: { name: 'אבטיח' } } },
  icecream: { cats: {
    choc: { name: 'שוקולד', letter: 'ש', fill: '#7c4a2d' },
    vanilla: { name: 'וניל', letter: 'ו', fill: '#f3e3ad' },
    straw: { name: 'תות', letter: 'ת', fill: '#f472b6' },
    pist: { name: 'פיסטוק', letter: 'פ', fill: '#84cc16' },
  } },
  weather: { cats: { sunny: { name: 'שמשי' }, cloudy: { name: 'מעונן' }, rainy: { name: 'גשום' }, stormy: { name: 'סוער' } } },
  ball: { cats: { soccer: { name: 'כדור כדורגל' }, basket: { name: 'כדור כדורסל' }, tennis: { name: 'כדור טניס' }, rugby: { name: 'כדור פוטבול' } } },
  face: { cats: { happy: { name: 'שמח' }, sad: { name: 'עצוב' }, wow: { name: 'מופתע' }, angry: { name: 'כועס' } } },
  suit: { cats: { heart: { name: 'לב' }, diamond: { name: 'יהלום' }, club: { name: 'תלתן' }, spade: { name: 'עלה' } } },
};
export const PIC_KIND_IDS = Object.keys(PIC_KINDS);

/** the categories of a kind (palette names for colour kinds) */
export const picCats = (kind) => (PIC_KINDS[kind].colors ? COLS : Object.keys(PIC_KINDS[kind].cats));
/** the Hebrew name of one category ("אדום", "בננה") */
export const picName = (kind, it) => (PIC_KINDS[kind].colors ? COL[it].one : PIC_KINDS[kind].cats[it].name);
/** the letter on the item's badge, or '' (a kind told apart by its shape needs none) */
export const picLetter = (kind, it) => (PIC_KINDS[kind].colors ? COL[it].one[0] : PIC_KINDS[kind].cats[it].letter || '');
export const isPicItem = (kind, it) => !!PIC_KINDS[kind] && picCats(kind).includes(it);
