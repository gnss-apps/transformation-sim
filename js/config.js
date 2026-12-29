// Everything you are likely to tune lives here.
window.Demo = window.Demo || {};
Demo.config = {
  stage: { w: 1920, h: 1080 },

  // Physical sizes. The stage is the picture area of a 27-inch 16:9 LCD, the smallest standard
  // size that stays behind both A3 sheets through the whole slide and twist.
  // A different LCD needs a re-scaled basemap too.
  lcdWidthMm: 597.7,
  sheetMm: { w: 420, h: 297 },
  sheetLeft: 472, sheetTop: 37,        // stage px, the static ITRF2020 sheet
  railY: 45,

  // The two unknowns. The ER1's centre bar links them: the carriage turns in proportion to how
  // far it has slid, reaching twistDeg at the end of slideMm. The red sheet starts startMm to the right of the static one (negative = left).
  // Negative slide = west, negative twist = anticlockwise, the directions given by the 10-point
  // Bursa-Wolf parameters from Revised Kertau to ITRF2020. Sizes are exaggerated.
  solution: { startMm: 26.36, slideMm: -40, twistDeg: -4 },
  pivotMm: { x: 330, y: 2.5 },          // on the red sheet: the slider's spindle, which it twists about

  // Ring diameters and engraved line width. Blue is only just larger than red, so a matched
  // pair overlaps and mixes to purple.
  ringMm: { itrf: 8.5, kertau: 8, line: 1.4 }
};

// The choreography. One list drives the on-screen simulation now, and is the same list of
// commands that will go to the M5Stack and the slider in phase 2.
// Times in ms. 'lcd' cues always stay on the screen.
Demo.cues = [
  { at: 800, device: 'red',    cmd: 'fade',  to: 1, ms: 1600 },
  { at: 4500, device: 'lcd.map', cmd: 'move',  to: 1, ms: 4000 },   // basemap: 0 = crosses on the red rings, 1 = on the blue
  { at: 8700, device: 'red',    cmd: 'fade',  to: 0, ms: 1000 },
  { at: 9900, device: 'blue',   cmd: 'fade',  to: 1, ms: 1600 },   // then a 6 s pause for the GNSS survey
  { at: 17500, device: 'red',   cmd: 'fade',  to: 1, ms: 1200 },   // lit again for the move
  { at: 19000, device: 'slider', cmd: 'move',  to: Demo.config.solution.slideMm, ms: 8000 },   // mm from the start; the twist follows
  { at: 27200, device: 'lcd.match',    cmd: 'fade', to: 1, ms: 1000 },
  { at: 31500, device: 'lcd.outliers', cmd: 'fade', to: 1, ms: 800 },
  { at: 36500, device: 'lcd.boundary', cmd: 'fade', to: 1, ms: 2250 },
  // Return to the start
  { at: 45800, device: 'lcd.boundary', cmd: 'fade', to: 0, ms: 1000 },
  { at: 45800, device: 'lcd.outliers', cmd: 'fade', to: 0, ms: 1000 },
  { at: 45800, device: 'lcd.match',    cmd: 'fade', to: 0, ms: 800 },
  { at: 46400, device: 'red',    cmd: 'fade',  to: 0, ms: 1200 },
  { at: 46400, device: 'blue',   cmd: 'fade',  to: 0, ms: 1200 },
  { at: 47800, device: 'slider', cmd: 'move',  to: 0, ms: 4000 },
  { at: 47800, device: 'lcd.map', cmd: 'move',  to: 0, ms: 4000 }
];
Demo.holdAt = 45700;   // a single run stops here with the boundary showing
Demo.endAt = 52300;

// Captions, and the steps on the timeline
Demo.steps = [
  { at: 0, name: 'Start',      title: 'Same survey marks, two datums',
    text: 'Can one translation (slide) and rotation (twist) bring them together?' },
  { at: 800, name: 'Red light',  title: 'Revised Kertau',
    text: 'The 10 marks as surveyed decades ago.' },
  { at: 4500, name: 'Datum difference', title: 'Different datums, different ellipsoids',
    text: 'Revised Kertau datum: Everest 1830 ellipsoid. ITRF2020 datum: GRS80 ellipsoid. The same marks get different coordinates.' },
  { at: 9900, name: 'Blue light', title: 'Modern GNSS Joint Survey for 72 hours',
    text: 'The same 10 marks today, in ITRF2020.' },
  { at: 17500, name: 'Translation, rotation', title: 'Solve for: Translation (slide), Rotation (twist), Scale (not shown)',
    text: 'The red sheet moves west and turns anticlockwise together, until as many marks as possible line up.' },
  { at: 27200, name: '8 match',    title: '8 of 10 marks line up',
    text: 'Red and blue overlap and turn purple. Translation (slide) and rotation (twist) are solved.' },
  { at: 31500, name: '2 do not',   title: 'Two marks do not fit',
    text: 'They are left out of the transformation.' },
  { at: 36500, name: 'Green line', title: 'International boundary, in both datums',
    text: 'The same line between Singapore and Malaysia in modern ITRF2020 coordinates to determine its actual location.' },
  { at: 45800, name: 'Return',     title: 'Returning to the start', text: '' }
];
