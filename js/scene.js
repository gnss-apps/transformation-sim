// Draws the stage: basemap, simulated sheets and slider, and the LCD-only overlays.
(function () {
  const C = Demo.config, S = C.solution;
  const k = C.stage.w / C.lcdWidthMm;                       // stage px per mm
  const W = C.sheetMm.w * k, H = C.sheetMm.h * k;
  const X = C.sheetLeft, Y = C.sheetTop;
  const R = { itrf: C.ringMm.itrf / 2, kertau: C.ringMm.kertau / 2 };
  const $ = id => document.getElementById(id);

  function sheetSvg(set, name, labelRight) {
    const rings = Demo.marks.map(m => `<circle class="ring" cx="${m[set][0] * k}" cy="${m[set][1] * k}" r="${R[set] * k}"/>`).join('');
    const edge = `<rect x="3" y="3" width="${W - 6}" height="${H - 6}" rx="6"/>`;
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      <g class="acrylic">${edge}${rings}</g>
      <g class="lit">
        <rect class="fill" width="${W}" height="${H}" rx="6"/>
        <g class="glow3">${edge}${rings}</g><g class="glow2">${edge}${rings}</g><g class="core">${edge}${rings}</g>
        <text x="${labelRight ? W - 120 : 100}" y="${H - 40}" text-anchor="${labelRight ? 'end' : 'start'}">${name}</text>
      </g></svg>`;
  }
  const red = $('sheet-red'), blue = $('sheet-blue');
  blue.innerHTML = sheetSvg('itrf', 'ITRF2020', false);
  red.innerHTML = sheetSvg('kertau', 'Revised Kertau', true);
  for (const el of [red, blue]) Object.assign(el.style, { left: X + 'px', top: Y + 'px', width: W + 'px', height: H + 'px' });
  red.style.left = X + S.startMm * k + 'px';
  red.style.transformOrigin = `${C.pivotMm.x * k}px ${C.pivotMm.y * k}px`;
  document.querySelectorAll('.core').forEach(g => { g.style.strokeWidth = C.ringMm.line * k; });
  const redLit = red.querySelector('.lit'), blueLit = blue.querySelector('.lit');

  const carriage = $('carriage'), arm = $('arm');
  carriage.style.left = arm.style.left = X + (C.pivotMm.x + S.startMm) * k + 'px';
  carriage.style.top = arm.style.top = C.railY + 'px';

  // Where a point on the red sheet sits, in mm on the static sheet, after a slide and a twist
  function moved([x, y], slide, twist) {
    const a = twist * Math.PI / 180, dx = x - C.pivotMm.x, dy = y - C.pivotMm.y;
    return [C.pivotMm.x + S.startMm + slide + dx * Math.cos(a) - dy * Math.sin(a), C.pivotMm.y + dx * Math.sin(a) + dy * Math.cos(a)];
  }
  // Drawn on the LCD: numbered survey marks, match rings, outlier flags and the boundary
  const onStage = p => [X + p[0] * k, Y + p[1] * k];
  $('marks').innerHTML = Demo.marks.map(m => {
    const [x, y] = onStage(m.itrf);
    return `<path d="M${x - 7} ${y}h14M${x} ${y - 7}v14"/>`;
  }).join('');
  // Marks 1-5 are labelled north of the cross, 6-10 south of it so the numbers stay on Singapore.
  // 6 and 10 sit close to the south coast, so theirs are also nudged sideways onto land.
  const nudge = { 6: 21, 10: -20 };
  $('labels').innerHTML = Demo.marks.map(m => {
    const [x, y] = onStage(m.itrf);
    return `<text x="${x + (nudge[m.id] || 0)}" y="${y + (m.id <= 5 ? -24 : 37)}" text-anchor="middle">${m.id}</text>`;
  }).join('');
  const line = Demo.boundary.map(p => p.join(',')).join(' ');
  const r0 = R.itrf * k;
  $('overlay').innerHTML = `
    <g id="match">${Demo.marks.filter(m => !m.outlier).map(m => { const [x, y] = onStage(m.itrf); return `<circle cx="${x}" cy="${y}" r="${r0}"/>`; }).join('')}</g>
    <g id="boundary"><polyline class="b3" points="${line}"/><polyline class="b2" points="${line}"/><polyline class="b1" points="${line}"/></g>
    <g id="outliers">${Demo.marks.filter(m => m.outlier).map(m => {
      const a = onStage(m.itrf), b = onStage(moved(m.kertau, S.slideMm, S.twistDeg));
      const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
      return `<circle cx="${x}" cy="${y}" r="52"/><text x="${x}" y="${y + 84}" text-anchor="middle">Outlier</text>`;
    }).join('')}</g>`;
  const pulses = [...document.querySelectorAll('#match circle')];
  const lines = [...document.querySelectorAll('#boundary polyline')];
  const len = lines[0].getTotalLength();
  // The line grows outwards from the middle: W1 to W25 and E1 to E47 together
  const W1 = 24;                                          // index of W1 in Demo.boundary; E1 is next
  const westLen = Demo.boundary.slice(1, W1 + 1).reduce((sum, p, i) =>
    sum + Math.hypot(p[0] - Demo.boundary[i][0], p[1] - Demo.boundary[i][1]), 0);
  function growBoundary(b) {
    const from = westLen * (1 - b), shown = len * b;
    lines.forEach(l => { l.style.strokeDasharray = shown + ' ' + (len + 50); l.style.strokeDashoffset = -from; });
  }
  const boundary = $('boundary');

  // The basemap with its crosses, numbers and place names moves as one piece, showing the datum difference. It starts
  // where the red sheet starts, and lands on the blue rings by the same slide and twist. On the way it
  // overshoots west by plate (mm, negative), then drifts back east to show plate tectonic motion.
  const grounds = [$('ground'), $('labels')];
  for (const g of grounds) g.style.transformOrigin = `${X + (C.pivotMm.x + S.startMm + S.slideMm) * k}px ${Y + C.pivotMm.y * k}px`;
  // Marks 5 and 6 also drift on their own, which is what makes them outliers.
  const drift = Demo.marks.map(m => {
    const to = moved(m.kertau, S.slideMm, S.twistDeg);
    return m.outlier ? [(to[0] - m.itrf[0]) * k, (to[1] - m.itrf[1]) * k] : null;
  });
  const crosses = [...$('marks').children], numbers = [...$('labels').children];
  function moveGround(q, plate) {
    const back = 1 - q;
    for (const g of grounds) g.style.transform = `translate(${(plate - S.slideMm * back) * k}px,0) rotate(${-S.twistDeg * back}deg)`;
    drift.forEach((d, i) => {
      if (d) for (const el of [crosses[i], numbers[i]]) el.setAttribute('transform', `translate(${d[0] * back} ${d[1] * back})`);
    });
  }

  Demo.scene = {
    render(s, t) {
      const m = Demo.devices.modes, dx = s.slider * k;
      red.style.transform = `translate(${dx}px,0) rotate(${s.twist}deg)`;
      arm.style.transform = carriage.style.transform = `translate(${dx}px,0) rotate(${s.twist}deg)`;
      redLit.style.opacity = s.red; blueLit.style.opacity = s.blue;
      red.hidden = m.red === 'hardware';
      blue.hidden = m.blue === 'hardware';
      $('slider').hidden = m.slider === 'hardware';

      moveGround(s['lcd.map'], s['lcd.plate']);

      const g = s['lcd.match'], expand = g > 0 && g < 1 ? g : 0;   // one outward ring as they meet
      pulses.forEach(c => c.setAttribute('r', r0 + expand * 34));
      $('match').style.opacity = expand ? 1 - expand : 0;
      $('outliers').style.opacity = s['lcd.outliers'];

      // Grow from the middle, then fade out at the end
      const b = s['lcd.boundary'], leaving = t >= Demo.holdAt;
      boundary.style.opacity = leaving ? b : (b > 0 ? 1 : 0);
      growBoundary(leaving ? 1 : b);
      $('boundary-label').style.opacity = leaving ? b : Math.max(0, b * 4 - 3);
    }
  };
})();
