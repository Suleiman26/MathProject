/* The topic's own graph parts for the lazy "תרגול נוסף" types (qtypes batch lf-3): Topic.jsx keeps them module-private
   (LF_KIT: Grid, LineSeg, DotPoint, toSvg …) and puts them here after END ORIGINAL; a type reads lfKit.current when it
   renders (./LineGraph.jsx), so nothing is copied and Topic.jsx is not imported from a lazy file. */
export const lfKit = { current: null };
