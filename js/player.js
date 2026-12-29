// Works out the state of every device at any time from the cue list, and issues each
// cue as a command when playback passes it.
(function () {
  const easeMove = p => p * p * p * (p * (6 * p - 15) + 10);
  const devicesInCues = [...new Set(Demo.cues.map(c => c.device))];

  function valueAt(device, t) {
    let v = 0;
    for (const c of Demo.cues) {
      if (c.device !== device || t < c.at) continue;
      const p = Math.min(1, (t - c.at) / c.ms);
      v += (c.to - v) * (c.cmd === 'fade' ? p : easeMove(p));
    }
    return v;
  }
  function stateAt(t) {
    const s = {};
    for (const d of devicesInCues) s[d] = valueAt(d, t);
    const { slideMm, twistDeg } = Demo.config.solution;
    s.twist = twistDeg * s.slider / slideMm;     // mechanically linked by the centre bar
    return s;
  }

  const P = Demo.player = {
    t: 0, playing: false, loop: false, stateAt,
    onChange: () => {},
    play() {
      if (P.playing) return;
      if (P.t >= Demo.endAt) P.t = 0;
      P.playing = true; resync(); P.onChange();
    },
    pause() {
      if (!P.playing) return;
      P.playing = false;
      for (const d in Demo.devices.names) if (active(d)) Demo.devices.command(d, 'stop');
      P.onChange();
    },
    // From the held end picture, "again" plays the return and then starts over.
    again() { P.rewinding = true; P.t = Math.max(P.t, Demo.holdAt + 1); P.play(); },
    seek(t) {
      P.t = Math.max(0, Math.min(Demo.endAt, t)); P.rewinding = false;
      const s = stateAt(P.t);
      for (const d in Demo.devices.names) Demo.devices.command(d, Demo.cues.find(c => c.device === d).cmd, s[d], 1000);
      if (P.playing) resync();
      P.onChange();
    },
    get held() { return !P.playing && P.t === Demo.holdAt; },
    tick(dt) {
      if (!P.playing) return;
      const from = P.t;
      let to = from + dt;
      const stopHere = !P.loop && !P.rewinding && from < Demo.holdAt && to >= Demo.holdAt;
      if (stopHere) to = Demo.holdAt;
      issue(from, to);
      P.t = to;
      if (stopHere) { P.playing = false; P.onChange(); }
      else if (to >= Demo.endAt) { P.t = 0; P.rewinding = false; }
    }
  };
  function issue(from, to) {
    for (const c of Demo.cues) if (c.at > from && c.at <= to) Demo.devices.command(c.device, c.cmd, c.to, c.ms);
  }
  function active(d) { return Demo.cues.find(c => c.device === d && P.t > c.at && P.t < c.at + c.ms); }
  // Restart a movement or fade that was interrupted part-way
  function resync() {
    for (const d in Demo.devices.names) {
      const c = active(d);
      if (c) Demo.devices.command(d, c.cmd, c.to, c.at + c.ms - P.t);
    }
  }
})();
