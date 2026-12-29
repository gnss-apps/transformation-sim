// The three items that become hardware in phase 2.
// mode 'screen'   : the item is drawn by this page.
// mode 'hardware' : the item is not drawn, and its commands go to Demo.link instead.
(function () {
  const names = { red: 'Red sheet light', blue: 'Blue sheet light', slider: 'Slider' };
  const saved = (() => { try { return JSON.parse(localStorage.getItem('demo.modes')) || {}; } catch { return {}; } })();
  const modes = {};
  for (const k in names) modes[k] = saved[k] === 'hardware' ? 'hardware' : 'screen';

  // PHASE 2: replace send() with the real connection to the M5Stack.
  // It receives { device: 'red'|'blue'|'slider', cmd: 'fade'|'move'|'stop', to, ms }.
  // Lights: to = brightness 0..1. Slider: to = mm from the start position, negative = left. The twist has no
  // command, because the ER1's centre bar turns the carriage as it slides.
  Demo.link = { connected: false, send(message) {} };

  const listeners = [];
  Demo.devices = {
    names, modes,
    setMode(k, mode) {
      if (mode === modes[k]) return;
      modes[k] = mode;
      try { localStorage.setItem('demo.modes', JSON.stringify(modes)); } catch {}
    },
    onCommand(fn) { listeners.push(fn); },
    command(device, cmd, to, ms) {
      if (!(device in names)) return;             // lcd cues never leave the screen
      const message = { device, cmd };
      if (cmd !== 'stop') { message.to = +to.toFixed(3); message.ms = Math.round(ms); }
      const hw = modes[device] === 'hardware';
      if (hw) Demo.link.send(message);
      listeners.forEach(fn => fn(message, hw));
    }
  };
})();
