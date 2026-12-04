/* Proofs v3: extra checking rules, one file per chapter (model/rules/<chapter>.js), so chapter authors never edit
   logic.js. A rule file exports `default { '<reason id>': (claim, known, fig, facts, h) => boolean }`, where `h` holds
   the helpers from logic.js: { isKnown, same, holds, measure, congConditions, corresponds, pairsOf, opposite }.
   A rule must prove the claim from `known` (facts + earlier lines), never from the drawing alone: the drawing is only
   allowed to confirm what the theorem's conditions already guarantee (e.g. which angles are alternate).
   Add one import + one spread line per chapter below. */
import isosceles from './isosceles.js';
import exterior from './exterior.js';
import similarity from './similarity.js';
import kite from './kite.js';
import right30 from './right30.js';
import isosceles9 from './isosceles9.js';
import sidesAngles from './sides-angles.js';
import trapezoid from './trapezoid.js';
import parallelogram from './parallelogram.js';
import rectangle from './rectangle.js';
import rhombus from './rhombus.js';
import square from './square.js';
import medianHyp from './median-hyp.js';

export const RULES = {
  ...isosceles,
  ...exterior,
  ...similarity,
  ...kite,
  ...right30,
  ...isosceles9,
  ...sidesAngles,
  ...trapezoid,
  ...parallelogram,
  ...rectangle,
  ...rhombus,
  ...square,
  ...medianHyp,
};
