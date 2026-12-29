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
  // How far west the basemap overshoots for the datum difference, before plate motion carries it
  // back east. Hugely exaggerated: the real motion is centimetres a year.
  plateMm: 12,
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
  { at: 4500, device: 'lcd.plate', cmd: 'move', to: -Demo.config.plateMm, ms: 4000 },   // mm: overshoots west in the same move
  { at: 10300, device: 'lcd.plate', cmd: 'move', to: 0, ms: 2800 },                     // then drifts back east: plate motion
  { at: 13700, device: 'red',    cmd: 'fade',  to: 0, ms: 1000 },
  { at: 14900, device: 'blue',   cmd: 'fade',  to: 1, ms: 1600 },   // then a 6 s pause for the GNSS survey
  { at: 22500, device: 'red',   cmd: 'fade',  to: 1, ms: 1200 },   // lit again for the move
  { at: 24000, device: 'slider', cmd: 'move',  to: Demo.config.solution.slideMm, ms: 8000 },   // mm from the start; the twist follows
  { at: 32200, device: 'lcd.match',    cmd: 'fade', to: 1, ms: 1000 },
  { at: 36500, device: 'lcd.outliers', cmd: 'fade', to: 1, ms: 800 },
  { at: 41500, device: 'lcd.boundary', cmd: 'fade', to: 1, ms: 2250 },
  // Return to the start
  { at: 50800, device: 'lcd.boundary', cmd: 'fade', to: 0, ms: 1000 },
  { at: 50800, device: 'lcd.outliers', cmd: 'fade', to: 0, ms: 1000 },
  { at: 50800, device: 'lcd.match',    cmd: 'fade', to: 0, ms: 800 },
  { at: 51400, device: 'red',    cmd: 'fade',  to: 0, ms: 1200 },
  { at: 51400, device: 'blue',   cmd: 'fade',  to: 0, ms: 1200 },
  { at: 52800, device: 'slider', cmd: 'move',  to: 0, ms: 4000 },
  { at: 52800, device: 'lcd.map', cmd: 'move',  to: 0, ms: 4000 }
];
Demo.holdAt = 50700;   // a single run stops here with the boundary showing
Demo.endAt = 57300;

// Captions, and the steps on the timeline
Demo.steps = [
  { at: 0, name: 'Start',      title: 'Same survey marks, two datums',
    text: 'Can one translation (slide) and rotation (twist) bring them together?' },
  { at: 800, name: 'Red light',  title: 'Revised Kertau',
    text: 'The 10 marks as surveyed decades ago.' },
  { at: 4500, name: 'Datum difference', title: 'Different datums, different ellipsoids',
    text: 'Revised Kertau datum: Everest 1830 ellipsoid. ITRF2020 datum: GRS80 ellipsoid. The same marks get different coordinates.' },
  { at: 9800, name: 'Plate motion', title: 'Different datums, different ellipsoids and plate tectonic motion',
    text: 'The ground itself has also drifted east since the old survey, by a few centimetres a year.' },
  { at: 14900, name: 'Blue light', title: 'Modern GNSS Joint Survey for 72 hours',
    text: 'The same 10 marks today, in ITRF2020.' },
  { at: 22500, name: 'Translation, rotation', title: 'Solve for: Translation (slide), Rotation (twist), Scale (not shown)',
    text: 'The red sheet moves west and turns anticlockwise together, until as many marks as possible line up.' },
  { at: 32200, name: '8 match',    title: '8 of 10 marks line up',
    text: 'Red and blue overlap and turn purple. Translation (slide) and rotation (twist) are solved.' },
  { at: 36500, name: '2 do not',   title: 'Two marks do not fit',
    text: 'They are left out of the transformation.' },
  { at: 41500, name: 'Green line', title: 'International boundary, in both datums',
    text: 'The same line between Singapore and Malaysia in modern ITRF2020 coordinates to determine its actual location.' },
  { at: 50800, name: 'Return',     title: 'Returning to the start', text: '' }
];
