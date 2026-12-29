# Coordinate Alignment Demo, phase 1

The basemap starts with its crosses on the red rings, then moves onto the blue ring positions before the blue sheet lights. The move stands for the difference between the Revised Kertau datum (Everest 1830 ellipsoid) and the ITRF2020 datum (GRS80 ellipsoid). It first overshoots 12 mm west, then drifts back east to show plate tectonic motion (`plateMm` in `js/config.js`, hugely exaggerated). The red sheet slides 40 mm west and turns 4° anticlockwise in one linked move, as the ER1's centre bar makes it do. 8 of the 10 marks line up; marks 5 and 6 do not and are left out.

This is a fully on-screen version of the Revised Kertau to ITRF2020 demo. The red sheet, the blue sheet and the slider are simulated; the basemap and the green line are what the LCD will keep showing in phase 2.

## Run it

- **Online:** https://gnss-apps.github.io/transformation-sim/ (can be installed and then works offline).
- **Quick look:** double-click `index.html`.
- **As an installable app:** double-click `start-demo.cmd`, then use the browser's Install button. After the first visit it also works offline.
- **Unattended screen:** open `http://localhost:8080/?exhibit&autoplay&loop`.

The bar shows only Start (which becomes Pause, Continue or Run again), Reset, Loop and Full screen. Open `index.html?setup` to bring back the step buttons and the Hardware panel.

Keys: Space plays or pauses, R resets, F toggles full screen.

## Change it

- `js/config.js`: timing (`Demo.cues`), captions (`Demo.steps`), slide distance and twist angle.
- `js/geodata.js`: the ring positions in mm on an A3 sheet and the boundary line.

After changing files, reload the page. If you add a file, list it in `sw.js` so it is kept for offline use.

## Phase 2

The Hardware panel (`index.html?setup`) switches each item between "On screen" and "Hardware". An item set to Hardware disappears from the screen and its commands go to `Demo.link.send()` in `js/devices.js`, which does nothing yet. That function is where the M5Stack connection goes. Example commands:

    {"device":"red","cmd":"fade","to":1,"ms":1600}
    {"device":"slider","cmd":"move","to":-40,"ms":8000}
    {"device":"slider","cmd":"stop"}

Lights use brightness 0 to 1. The slider uses millimetres from its start position, negative to the left. There is no twist command: set the ER1's centre bar so the carriage turns 4° anticlockwise over the 40 mm slide. The stage is laid out for a 27-inch 16:9 LCD (picture area about 598 x 336 mm), so that an A3 sheet is true size on it.

## LCD size

The static sheet alone needs 420 x 297 mm, which a 24-inch 16:9 LCD (531 x 299 mm) just covers. The red sheet's slide and twist sweep out 459 x 326 mm, which needs at least 26.1 inches at 16:9. The next standard size up is 27 inches.

## Accuracy

- The ring positions are the two films in `walking-demo-films-A4.pdf` enlarged until the rings fill an A3 sheet inside a 5% buffer on every edge (21 mm left and right, 14.85 mm top and bottom). This is a mockup: the offsets, including the two outliers, are exaggerated. Only the directions follow the 10-point Bursa-Wolf parameters (on the map: about 190 m west, 0.86" anticlockwise, +8.36 ppm).
- The green line joins the 72 points of the 1995 agreement (Revised Kertau), taken from the table on Wikipedia's "Malaysia–Singapore border" page and converted to ITRF2020 with the 10-point Bursa-Wolf 7 parameters in `7_para_trans.png` (Everest 1830 Modified, a = 6377304.063 m, zero ellipsoidal height, to GRS80). The results are in `boundary-itrf2020.csv`. The source points are given to 0.1 second, about 3 m. Check them against the official annex before public use.

## Credits

Basemap: © ESA WorldCover project, contains modified Copernicus Sentinel data (2021), CC BY 4.0. Font: Barlow Semi Condensed, see `assets/FONT-LICENSE.txt`.
