(function () {
  const P = Demo.player, D = Demo.devices, C = Demo.config;
  const $ = id => document.getElementById(id);
  const query = new URLSearchParams(location.search);

  function fit() {
    const v = $('view').getBoundingClientRect();
    const k = Math.min(v.width / C.stage.w, v.height / C.stage.h);
    $('stage').style.transform =
      `translate(${(v.width - C.stage.w * k) / 2}px,${(v.height - C.stage.h * k) / 2}px) scale(${k})`;
  }
  new ResizeObserver(fit).observe($('view')); fit();

  // Timeline
  const track = $('steps');
  const shown = Demo.steps.filter(s => s.at < Demo.holdAt);
  shown.forEach(s => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = s.name;
    b.addEventListener('click', () => { P.seek(s.at); P.play(); });
    track.append(b);
  });
  const stepAt = t => Demo.steps.filter(s => s.at <= t).pop();

  // Buttons
  const toggle = () => P.playing ? P.pause() : P.held ? P.again() : P.play();
  $('play').addEventListener('click', toggle);
  $('reset').addEventListener('click', reset);
  function reset() { P.pause(); P.seek(0); }
  $('loop').addEventListener('change', e => { P.loop = e.target.checked; });
  const panel = $('panel');
  const setPanel = open => { panel.hidden = !open; $('setup').setAttribute('aria-expanded', open); };
  $('setup').addEventListener('click', () => setPanel(panel.hidden));
  $('panel-close').addEventListener('click', () => { setPanel(false); $('setup').focus(); });

  // Exhibit view: full screen, controls hidden until the pointer moves
  let hideTimer;
  const exhibit = on => { document.body.classList.toggle('exhibit', on); wakeControls(); };
  function wakeControls() {
    document.body.classList.remove('idle'); clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      if (panel.hidden) document.body.classList.add('idle');
    }, 3000);
  }
  ['pointermove', 'pointerdown', 'keydown'].forEach(e => addEventListener(e, wakeControls));
  $('full').addEventListener('click', toggleFull);
  async function toggleFull() {
    const on = !document.body.classList.contains('exhibit');
    exhibit(on);
    try {
      if (on) await document.documentElement.requestFullscreen();
      else if (document.fullscreenElement) await document.exitFullscreen();
    } catch {}
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) exhibit(false); });

  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') { setPanel(false); if (!document.fullscreenElement) exhibit(false); return; }
    if (e.key === ' ') { if (e.target.closest('button,input')) return; e.preventDefault(); toggle(); }
    else if (e.key === 'r') reset();
    else if (e.key === 'f') toggleFull();
  });

  // Hardware panel
  for (const k in D.names) {
    const row = document.createElement('label');
    row.className = 'device';
    row.innerHTML = `<span></span><select><option value="screen">On screen</option><option value="hardware">Hardware</option></select>`;
    row.querySelector('span').textContent = D.names[k];
    const sel = row.querySelector('select');
    sel.value = D.modes[k];
    sel.addEventListener('change', () => { D.setMode(k, sel.value); note(); });
    $('devices').append(row);
  }
  function note() {
    const any = Object.values(D.modes).includes('hardware');
    $('hw-note').textContent = !any ? 'All three items are simulated on screen.'
      : Demo.link.connected ? 'Commands are going to the hardware.'
      : 'Hardware items are hidden on screen. No hardware is connected yet, so their commands are only listed below.';
  }
  note();
  D.onCommand((m, hw) => {
    const li = document.createElement('li');
    li.className = hw ? 'hw' : '';
    li.textContent = (P.t / 1000).toFixed(1) + ' s  ' + JSON.stringify(m);
    $('log').prepend(li);
    while ($('log').children.length > 60) $('log').lastChild.remove();
  });

  let lock = null;
  async function keepAwake() {
    try {
      if (P.playing && !lock && document.visibilityState === 'visible') {
        lock = await navigator.wakeLock.request('screen');
        lock.addEventListener('release', () => { lock = null; });
      }
    } catch {}
  }
  document.addEventListener('visibilitychange', keepAwake);

  P.onChange = () => {
    $('play').textContent = P.playing ? 'Pause' : P.held ? 'Run again' : P.t > 0 ? 'Continue' : 'Start';
    keepAwake();
  };

  let current = null;
  function draw() {
    Demo.scene.render(P.stateAt(P.t), P.t);
    const s = stepAt(P.t);
    if (s !== current) {
      current = s;
      $('title').textContent = s.title; $('text').textContent = s.text;
      [...track.children].forEach((b, i) => {
        if (shown[i] === s) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
    }
  }
  let last = performance.now();
  requestAnimationFrame(function frame(now) {
    P.tick(Math.min(100, Math.max(0, now - last))); last = now;
    draw(); requestAnimationFrame(frame);
  });

  // index.html?setup brings back the step buttons and the Hardware panel
  if (query.has('setup')) { track.hidden = false; $('setup').hidden = false; }

  // For an unattended screen: index.html?exhibit&autoplay&loop
  if (query.has('loop')) { P.loop = $('loop').checked = true; }
  if (query.has('exhibit')) exhibit(true);
  if (query.has('autoplay')) P.play();
  P.onChange();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
})();
