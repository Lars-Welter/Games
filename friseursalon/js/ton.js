// Alle Töne entstehen im Browser, es gibt keine Audiodateien.
(function () {
	const FS = globalThis.FS;
	let ac = null, master = null, buf = null, loop = null, loopArt = null, an = true, musik = false, takt = 0, uhr = 0;
	function boot() {
		if (ac) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
		ac = new A(); master = ac.createGain(); master.gain.value = an ? 0.8 : 0; master.connect(ac.destination);
		buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
	}
	function tone(f0, f1, vol, dur, type = 'triangle', delay = 0) {
		const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
		g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.03);
	}
	function burst(freq, q, vol, dur, delay = 0, type = 'bandpass') {
		const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + delay; s.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = q;
		g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + dur + 0.02);
	}
	const seq = (l, vol, dur, gap) => l.forEach((f, i) => tone(f, f, vol, dur, 'triangle', i * gap));
	const FX = {
		schnipp: () => { burst(5200, 3, 0.5, 0.045); burst(3600, 4, 0.45, 0.06, 0.07); tone(2600, 2100, 0.05, 0.05, 'square', 0.07); },
		klick: () => tone(640, 480, 0.09, 0.05), kamm: () => burst(2600, 1.2, 0.1, 0.09), plopp: () => tone(300, 760, 0.18, 0.09, 'sine'), band: () => { tone(220, 420, 0.16, 0.08, 'sine'); burst(1800, 2, 0.12, 0.05); },
		blub: () => tone(380 + Math.random() * 300, 900 + Math.random() * 300, 0.07, 0.08, 'sine'), haken: () => seq([784, 1175], 0.14, 0.2, 0.08), muenze: () => seq([988, 1319, 1760], 0.15, 0.22, 0.08),
		froh: () => seq([523, 659, 784, 1047, 1319], 0.15, 0.32, 0.1), mittel: () => seq([523, 587, 659], 0.13, 0.28, 0.13), schade: () => seq([440, 392, 330], 0.12, 0.36, 0.18),
		glocke: () => { tone(1568, 1560, 0.16, 0.7, 'sine'); tone(2093, 2085, 0.12, 0.9, 'sine', 0.14); }, foto: () => { burst(4000, 0.8, 0.4, 0.05); burst(2200, 0.8, 0.35, 0.08, 0.1); }, schluck: () => { for (const d of [0, 0.45, 0.9]) tone(260, 150, 0.16, 0.14, 'sine', d); }, zurueck: () => tone(700, 330, 0.1, 0.14),
		miau: () => { tone(520, 880, 0.12, 0.16, 'sawtooth'); tone(880, 430, 0.11, 0.34, 'sawtooth', 0.15); }, pfiff: () => { tone(1200, 2300, 0.12, 0.13, 'sine'); tone(2300, 1500, 0.12, 0.2, 'sine', 0.15); tone(1700, 2600, 0.1, 0.12, 'sine', 0.4); }, gaehn: () => { tone(210, 330, 0.16, 0.45, 'sine'); tone(330, 110, 0.16, 0.9, 'sine', 0.42); },
		quiek: () => { tone(1500, 2100, 0.1, 0.08, 'sine'); tone(1700, 2400, 0.1, 0.09, 'sine', 0.13); }, troet: () => { tone(310, 290, 0.14, 0.16, 'sawtooth'); tone(390, 360, 0.14, 0.34, 'sawtooth', 0.19); }, hui: () => { tone(420, 950, 0.1, 0.5, 'sine'); tone(950, 380, 0.1, 0.7, 'sine', 0.48); }, quietsch: () => { tone(620, 1500, 0.16, 0.09, 'triangle'); tone(1450, 560, 0.15, 0.17, 'triangle', 0.1); },
		musik: () => seq([392, 494, 587, 494, 659, 587], 0.11, 0.2, 0.14), klack: () => { burst(1900, 5, 0.5, 0.05); burst(1200, 5, 0.4, 0.07, 0.11); }, spuel: () => { burst(900, 0.6, 0.5, 1.5, 0, 'lowpass'); for (let i = 0; i < 5; i++) tone(300 - i * 30, 180 - i * 20, 0.08, 0.14, 'sine', 0.9 + i * 0.13); }, kuckuck: () => { for (const d of [0, 0.85]) { tone(740, 735, 0.16, 0.24, 'sine', d); tone(588, 583, 0.16, 0.36, 'sine', d + 0.32); } },
		maeh: () => { for (let i = 0; i < 7; i++) tone(i % 2 ? 370 : 420, i % 2 ? 360 : 410, 0.1, 0.1, 'sawtooth', i * 0.075); }, bruell: () => { tone(150, 62, 0.34, 1, 'sawtooth'); burst(420, 0.8, 0.5, 0.95); },
	};
	// Dauertöne, solange ein Werkzeug benutzt wird
	const LOOPS = { dusche: ['highpass', 1500, 0.13], foehn: ['bandpass', 520, 0.42], spray: ['highpass', 4200, 0.12], maschine: [null, 96, 0.075], schaum: ['bandpass', 1700, 0.06], eisen: ['highpass', 5600, 0.05], trank: [null, 240, 0.045] };
	function dauer(art) {
		if (!ac || art === loopArt) return; loopArt = art;
		if (loop) { const l = loop; l.g.gain.setTargetAtTime(0, ac.currentTime, 0.05); l.q.forEach((q) => q.stop(ac.currentTime + 0.4)); loop = null; }
		if (!art || !LOOPS[art]) return;
		const [f, hz, vol] = LOOPS[art], g = ac.createGain(), q = []; g.gain.value = 0; g.gain.setTargetAtTime(vol, ac.currentTime, 0.04); g.connect(master);
		if (f) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = buf; s.loop = true; b.type = f; b.frequency.value = hz; b.Q.value = 0.7; s.connect(b).connect(g); s.start(); q.push(s); if (art === 'foehn') { const o = ac.createOscillator(), h = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = 118; h.gain.value = 0.09; o.connect(h).connect(g); o.start(); q.push(o); } }
		else for (const m of [1, 1.012, 2.01]) { const o = ac.createOscillator(); o.type = art === 'trank' ? 'sine' : 'sawtooth'; o.frequency.value = hz * m; if (art === 'trank') o.frequency.linearRampToValueAtTime(hz * m * 2.4, ac.currentTime + 4); o.connect(g); o.start(); q.push(o); }
		loop = { g, q };
	}
	// Radio: ruhiger Swing in Dauerschleife
	const BASS = [131, 165, 196, 220, 175, 220, 262, 220, 147, 175, 220, 262, 196, 247, 294, 247], MEL = [659, 0, 784, 659, 0, 587, 523, 0, 698, 0, 880, 784, 698, 0, 659, 0, 587, 659, 698, 0, 880, 0, 784, 0, 587, 0, 494, 587, 784, 0, 0, 0];
	function spiele() { if (!musik || !an || !ac || ac.state !== 'running' || document.hidden) return; const i = takt++ % 32; if (i % 2 === 0) tone(BASS[i / 2], BASS[i / 2], 0.05, 0.3, 'triangle'); burst(7500, 1, i % 4 === 2 ? 0.035 : 0.014, 0.04); if (MEL[i]) tone(MEL[i], MEL[i], 0.022, 0.26, 'sine', i % 2 ? 0.06 : 0); }
	FS.ton = {
		wach() { try { boot(); if (ac && ac.state !== 'running') ac.resume().catch(() => {}); } catch { ac = null; } },
		an(v) { an = v; if (master) master.gain.value = v ? 0.8 : 0; },
		musik(v) { musik = v; clearInterval(uhr); if (v) uhr = setInterval(spiele, 215); },
		dauer(a) { try { dauer(a); } catch { /* Ton ist Beiwerk */ } },
		spiel(n) { if (ac && an && ac.state === 'running') try { FX[n](); } catch { /* Ton ist Beiwerk */ } },
	};
})();
