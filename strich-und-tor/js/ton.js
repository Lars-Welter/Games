// Töne werden im Browser erzeugt, es gibt keine Audiodateien.
(function () {
  const SUT = window.SUT;
  let ac = null, master = null, crowd = null, wet = null, on = true, rainy = false;
  function noise(sec) { const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
  function burst(freq, q, vol, dur, type = 'bandpass') {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
    s.buffer = crowd.buf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + dur);
  }
  function tone(f0, f1, vol, dur, type = 'sine', delay = 0) {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  const FX = {
    kick: (p) => { tone(170 + 60 * p, 48, 0.55, 0.14); burst(1400, 0.8, 0.16 + 0.12 * p, 0.05); },
    whistle: () => { for (const d of [0, 0.02]) tone(2500 + d * 3000, 2420, 0.09, 0.4, 'square', d); },
    long: () => { for (const [d, l] of [[0, 0.25], [0.35, 0.25], [0.7, 0.8]]) tone(2500, 2420, 0.09, l, 'square', d); },
    post: () => { tone(1150, 1080, 0.3, 0.5, 'triangle'); tone(1730, 1700, 0.15, 0.35, 'triangle'); },
    save: () => { burst(500, 0.7, 0.45, 0.12, 'lowpass'); FX.ooh(); },
    tackle: () => burst(320, 0.6, 0.3, 0.16, 'lowpass'),
    coin: () => { [988, 1319, 1760].forEach((f, i) => tone(f, f, 0.16, 0.22, 'triangle', i * 0.08)); },
    click: () => tone(620, 480, 0.09, 0.05, 'triangle'),
    goal: () => swell(0.75, 3.6),
    task: () => { [659, 880, 1175, 1568].forEach((f, i) => tone(f, f, 0.15, 0.3, 'triangle', i * 0.09)); },
    replay: () => { tone(300, 900, 0.1, 0.22, 'triangle'); burst(2400, 0.6, 0.14, 0.25); },
    quak: () => { for (const [d, f] of [[0, 430], [0.17, 400], [0.34, 370]]) { tone(f, f * 0.62, 0.2, 0.13, 'sawtooth', d); tone(f * 2.1, f * 1.3, 0.07, 0.11, 'square', d); } },
    feuer: () => { tone(120, 420, 0.2, 0.4, 'sawtooth'); burst(900, 0.5, 0.35, 0.5); },
    ooh: () => swell(0.34, 1.2),
    win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.17, 0.35, 'triangle', i * 0.13)); swell(0.6, 3); },
    lose: () => { [440, 392, 330].forEach((f, i) => tone(f, f * 0.98, 0.13, 0.4, 'triangle', i * 0.2)); },
  };
  let level = 0;
  function swell(v, dur) { const g = crowd.g.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, 0.08); g.setTargetAtTime(level, t + dur * 0.5, dur * 0.35); }
  function boot() {
    if (ac) return;
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); master = ac.createGain(); master.gain.value = on ? 0.8 : 0; master.connect(ac.destination);
    const buf = noise(3), s = ac.createBufferSource(), f = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = 0.6; f2.type = 'lowpass'; f2.frequency.value = 1700; g.gain.value = level;
    s.connect(f).connect(f2).connect(g).connect(master); s.start(); crowd = { buf, g };
    // Regenrauschen, sonst stumm
    const rs = ac.createBufferSource(), rf = ac.createBiquadFilter(); wet = ac.createGain(); rs.buffer = buf; rs.loop = true; rf.type = 'highpass'; rf.frequency.value = 2600; wet.gain.value = rainy ? 0.05 : 0; rs.connect(rf).connect(wet).connect(master); rs.start(0, 1.3);
  }
  SUT.sound = {
    unlock() { try { boot(); if (ac && ac.state !== 'running') ac.resume().catch(() => {}); } catch (e) { ac = null; } },
    // Liegt das Spiel im Hintergrund, ist auch das Stadion still
    sleep(v) { if (ac) (v ? ac.suspend() : ac.resume()).catch(() => {}); },
    set(v) { on = v; if (master) master.gain.value = v ? 0.8 : 0; },
    crowd(v) { level = v; if (crowd) crowd.g.gain.setTargetAtTime(v, ac.currentTime, 0.4); },
    rain(v) { rainy = v; if (wet) wet.gain.setTargetAtTime(v ? 0.05 : 0, ac.currentTime, 0.5); },
    play(n, p = 0.5) { if (ac && on && ac.state === 'running') try { FX[n](p); } catch (e) { /* Ton ist Beiwerk */ } },
  };
})();
